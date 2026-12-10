<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Preserved site
- Every page is real server-rendered markup: `src/site/parts/*.html` (one file per section) composed per page in `src/site/pages.ts` and rendered by `SitePage` — search engines and ad landing-page checks must read the content; never go back to an iframe.
- Site styles live in `src/site/site.css` inside `@layer site`; Tailwind is for React UI only, wrapped in `.ui` (cookie bar, panel, error pages) — the two style systems must not leak into each other.
- Original widgets run from `public/site.js` (each block guarded by the presence of its root element); page links, the short form, reveals and events run from `public/site-pages.js`; the first-fold film from `public/hero-video.js`.
- The site scripts talk to React only through the `dias-site` window event (measurement, cookie settings) — the static markup stays independent of React.
- First fold: text left, the 9:16 film whole and undistorted (`object-fit: contain`) at the right, composed in depth layers — library (`.hph::before`, sized by height so it lines up with the next layer), film light on the shelves (`#heroAmb`, a tiny blurred canvas copy), the film with only its outer edges masked and tinted wine (`.hero-film-scene`, never the face, never blur on the film itself), desk, books and lamp cut from the same library image in front of the film (`.hero-fg`, SVG mask), then text; no frame, shadow box or device look; controls (`.film-ui`) show only on pointer, touch, keyboard focus or pause; the backdrop is labelled illustrative; every screen gets the full-quality file (the lighter one only on data saver or slow connections), and reduced motion or data saver never autoplay.
- Home is built for ad visitors who arrive with a problem: first fold, situations by area (each one a WhatsApp link with the subject filled in), how it works, the lawyer in credentials, gallery, where, questions, contact. The biography, timeline and method live only on `/sobre` — never bring the life story back to the home.
- Area pages share one order (hero, context, subjects, legal notes, way of working, lawyer, questions, contact) but each has its own context composition; legal notes cite their source and never state a deadline as absolute.
- Articles live in `src/site/articles.ts`, empty until the lawyer approves a text; while empty the section is unlinked and `noindex`. Move them to the database if the list grows.
- The site stores no visitor data and has no forms: contact is a direct WhatsApp or phone link — no intake sheet, lead tables, server functions or admin routes.
- All measurement goes through `trackEvent` in `src/lib/tracking.ts`; Google and Meta account IDs live only in `src/lib/tracking-config.ts` and tags load only for valid IDs with visitor consent — the client adds IDs later without touching the site.
- `sanitizeEvent` in `src/lib/tracking-events.ts` whitelists event names and fields — form content must never reach ad platforms.
- Consent comes from `src/lib/consent.ts` (non-blocking bottom bar asks every visitor, `consentAskEverywhere = true`); never read consent storage keys directly.
- Site copy follows OAB Provimento 205/2021: informative and sober, no fees, urgency, promises or self-praise — check new copy against `mem://marketing/trafego-pago.md`.
