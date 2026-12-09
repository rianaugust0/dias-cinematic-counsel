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
- Serve the captured original static site in `public/site.html` through the home route's full-height iframe to isolate its original stylesheet and interaction script from React.
- Apply the client's reference layout site-wide through override `<style>` blocks at the end of `<head>` in `public/site.html`, keeping original copy, widgets, script and WhatsApp destinations — restyling by override keeps the original interactions working.
- Keep the first-fold media controller in `public/hero-video.js`; use uploaded CDN media pointers, original 9:16 proportions, muted playback and explicit reduced-motion opt-in.
- First fold: horizontal header menu, text column left, unmasked 9:16 film panel right with centre play button and bottom time bar over one library backdrop on `.hph` — the client rejected masks, haze, cards and two-column splits.
- One document, many pages: `public/site.html?p=<page>` sets `data-page` on `<html>` and each section lists its pages in `data-on`; every page is a route rendering `SitePage` — one source keeps the original widgets and script working on every page.
- Cross-page links inside the site document use absolute paths with `target="_top"`; `public/site-pages.js` reroutes hash links whose section is on another page — the document lives in an iframe.
- All measurement goes through `trackEvent` in `src/lib/tracking.ts`; account IDs live only in `src/lib/tracking-config.ts` and tags load only for valid IDs with visitor consent — the client adds IDs later without touching the site.
- The site document reports events by `postMessage` to the route; `sanitizeEvent` in `src/lib/tracking-events.ts` whitelists event names and fields — form content must never reach ad platforms.
- Consent comes from `src/lib/consent.ts` (banner asks every visitor, `consentAskEverywhere = true`); never read consent storage keys directly.
