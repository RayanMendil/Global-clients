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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- The Explorador globe is built on three.js (React Three Fiber) with the `3d-game` skill. Before any change to the globe, its rendering or its performance, small fixes included, read that skill when it is in your skill list. Why: flicker, freezes and lag in a three.js scene have causes that the obvious fix misses.
- The three.js scene is loaded with `React.lazy` behind `<ClientOnly>` (`src/components/globe/`). Why: the app server-renders and WebGL only exists in the browser.
- Shared client state (search, results, favorites, site drafts) lives in `src/state/app-store.tsx`, the session in `src/state/auth.tsx`. Why: one place for every screen to read the same state.
- Business data comes only from a real source through server functions in `src/lib/businesses.functions.ts` (provider code in `src/lib/*.server.ts`, shared type and mapping in `src/data/business.ts`); never generate or seed sample businesses, and never fill a field the source did not return. Why: the product must not present invented companies or contacts as real.
- Every server function that calls a paid data source requires a signed-in user (`requireSupabaseAuth`). Why: an open endpoint would let anyone spend the source quota.
- Only the source's business identifier is stored for favorites; name, address, website and phone are re-fetched, and search results are kept in memory only. Why: the source's terms restrict storing its content, while identifiers may be kept.
