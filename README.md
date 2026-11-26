# Chirag Heart Care

Website for Chirag Heart Care, a cardiology clinic in Raipur. Built with Next.js 16 (App Router), statically generated, deployed on Vercel.

## Commands

```bash
npm install      # install dependencies
npm run dev      # local dev server
npm run build    # production build
npm run start    # serve the production build
npm run lint     # eslint
```

## Structure

| Path                    | What it holds                                                        |
| ----------------------- | -------------------------------------------------------------------- |
| `app/`                  | Routes, layouts, global styles, API routes                           |
| `components/`           | Shared UI (header, footer, buttons, art, cookie banner, analytics)   |
| `lib/`                  | Site facts, content pipeline, SEO/schema builders, generated pages   |
| `resources/content/`    | Page copy — 35 Markdown files with frontmatter                       |
| `resources/docs/seo/`   | Build inputs: `redirects.csv`, `references.json`, `sitemap-urls.txt` |
| `public/`               | Static assets (images, favicons, fonts)                              |

## Notes

- Content pages are statically generated from `resources/content/**/*.md`; every page also serves a `.md` mirror via `/api/md`.
- `lib/site.ts` is the single source for NAP, OPD timings, phone numbers and profiles.
- Structured data is emitted as JSON-LD graphs per page from `lib/seo/schema.ts`.
- Redirects for the old WordPress URLs are seeded from `resources/docs/seo/redirects.csv` in `next.config.ts`.
