import { allPages, modifiedDate } from "@/lib/content";
import { SITE_URL } from "@/lib/seo/url";
import { site } from "@/lib/site";

/**
 * IndexNow submission for Bing, Yandex, Seznam and Naver. Protected by
 * Bearer CRON_SECRET (Vercel cron sends it automatically). Submits URLs
 * whose lastmod falls in the last 48 hours; if more than half of all URLs
 * look changed it submits everything instead. ?all=1 forces a full submit.
 */

const HOURS_48 = 48 * 60 * 60 * 1000;

export async function GET(request: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = request.headers.get("authorization") ?? "";
    if (auth !== `Bearer ${secret}`) {
      return Response.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  const pages = allPages();
  const now = new Date();
  const all = new URL(request.url).searchParams.get("all") === "1";
  const recent = pages.filter(
    (p) => now.getTime() - new Date(`${modifiedDate(p)}T00:00:00Z`).getTime() <= HOURS_48,
  );
  // When a mass change makes more than half the site look new, the full
  // submit is capped to the weekly run (Mondays); other days submit just
  // the recently changed subset.
  const bulkDay = now.getUTCDay() === 1;
  const submit = all || (recent.length > pages.length / 2 && bulkDay) ? pages : recent;

  if (!submit.length) {
    return Response.json({ submitted: 0, reason: "nothing changed in 48h" });
  }

  const host = new URL(SITE_URL).host;
  const body = {
    host,
    key: site.indexNowKey,
    keyLocation: `${SITE_URL}/${site.indexNowKey}.txt`,
    urlList: submit.map((p) => `${SITE_URL}${p.url}`),
  };

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });
  return Response.json({ submitted: submit.length, upstream: res.status });
}
