import { bookingWhatsappUrl, validateBooking } from "@/lib/whatsapp";
import type { BookingValues } from "@/lib/whatsapp";

/**
 * No-JS fallback for the two booking forms (book wizard + home card).
 * The posted fields go through the same validation and message builder the
 * page script uses; success redirects (303) to wa.me, errors redirect back
 * to the referring form with field codes the runtime renders inline.
 */
export async function POST(request: Request): Promise<Response> {
  const data = await request.formData();
  const back = request.headers.get("referer") ?? "/book/";
  const backUrl = new URL(back, request.url);
  backUrl.search = "";

  // Honeypot: bots get a plain redirect home, humans never fill this field.
  if (data.get("website")) return Response.redirect(new URL("/", request.url), 303);

  const reason = String(data.get("reason") ?? "");
  const values: BookingValues = {
    name: String(data.get("name") ?? ""),
    age: String(data.get("age") ?? ""),
    city: String(data.get("city") ?? ""),
    place: String(data.get("where") ?? ""),
    day: String(data.get("day") ?? ""),
    reasons: reason ? [reason] : [],
    note: String(data.get("note") ?? ""),
    consent: data.get("consent") === "yes",
    minor: data.get("minor") === "yes",
    guardian: String(data.get("guardian") ?? ""),
    website: String(data.get("website") ?? ""),
  };
  const errors = validateBooking(values);
  if (errors.length) {
    backUrl.searchParams.set(
      "bf",
      errors.map((e) => `${e.field}|${encodeURIComponent(e.message)}`).join(","),
    );
    backUrl.hash = "bform";
    return Response.redirect(backUrl, 303);
  }
  return Response.redirect(bookingWhatsappUrl(values), 303);
}
