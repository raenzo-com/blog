# Use Pagefind post-build indexing with a custom search UI

Search is Pagefind `1.6.0` (npm wrapper resolves `pagefind_extended` for Chinese segmentation) run after `astro build` against `dist/`; only post bodies are indexed via `data-pagefind-body` with title/description/date/tags metadata. The UI is a custom component using the Pagefind JS API rather than Pagefind Component/Default UI, matching the zed-style header trigger: `⌘K`/`Ctrl+K` opens an accessible search dialog, `/search/` hosts the same inline search, results show title/highlighted excerpt/date/tags, and Pagefind JS/WASM is imported lazily only on first search open or `/search/` visit. `/search/` is `noindex` and excluded from the sitemap.

## Considered Options

- Pagefind Component UI (web components) — no React and quick to add, but less control over matching the zed/Catppuccin visual language.
- Pagefind Default UI (`@pagefind/default-ui`) — familiar from the old blog, but heavier styling fight and older DOM-injection approach.
- Static JSON + Fuse.js or external search service — full control or stronger search, but index download/Chinese tokenization or backend/account complexity outside essentials.

## Consequences

- `npm run build` must run `pagefind --site dist`; dev server cannot show real results until a build, so search UI shows a clear dev notice.
- `dist/pagefind/` is part of the static deploy; tests run search against built/preview output. If a strict CSP is added later, allow `'wasm-unsafe-eval'` and `worker-src 'self' blob:`.
- Search UI logic and keyboard/focus behavior are implemented and tested in-house rather than inherited from a library.
