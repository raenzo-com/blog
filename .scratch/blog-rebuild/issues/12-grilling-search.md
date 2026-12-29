# Decide search and discovery behavior

Type: grilling
Status: resolved
Blocked by: 01

## Question

Given the Astro stack research, decide the search/discovery experience remaining after content model ticket (page inventory, tag URL rules, home-only pagination, RSS description-only already fixed):

- Search engine/mechanism (e.g. Pagefind vs static index), indexing scope (Chinese tokenization/searches), UI entry point and keyboard shortcut.
- Tags and archives presentation details: tag index/detail layout, archive grouping/sorting details.
- RSS/sitemap/robots metadata details and discovery links.
- Performance/JS budget and graceful degradation for search.

## Answer

- **Engine:** Pagefind `1.6.0` post-build (`astro build && pagefind --site dist`), extended binary for Chinese/CJK segmentation; `<html lang="zh-CN">`; no external search service.
- **Search UI:** custom UI built on the Pagefind JS API (`import('/pagefind/pagefind.js')`), not Pagefind Component/Default UI. Header trigger is styled after zed.dev's top-right search/command button (search icon + kbd hint `⌘K`/`Ctrl+K`); clicking it or `⌘K`/`Ctrl+K` opens an accessible modal/command-palette overlay; `/search/` page hosts the same custom search inline. Global script is tiny; only loads modal/shortcut logic and defers Pagefind import until first search open/`/search/` visit, so article/home initial load has zero Pagefind JS/WASM. Include loading/empty/error states, debounced queries, safe highlighted excerpts, Esc to close, focus trap/return, arrow/Enter result navigation, ARIA combobox/listbox semantics, and prevent shortcut hijacking while typing in inputs/contenteditable.
- **Dev-mode behavior:** Pagefind index exists only after a build; `/search/`/modal show a clear dev notice (build first) instead of erroring when `/pagefind/pagefind.js` is unavailable.
- **Index scope:** posts only — `data-pagefind-body` on the article body, metadata title/description/date/tags; nav/footer/related-post chrome ignored; list, tag, about, search pages excluded. Safe HTML excerpt from Pagefind.
- **Result metadata:** title, highlighted excerpt, publish date, tags; no tag filter facet in v1.
- **Entry points/shortcut:** header search trigger + `/search/` page + `⌘K`/`Ctrl+K` modal shortcut. Search page is `noindex` and excluded from sitemap.
- **Tag index presentation:** `/tags/` list/grid with tag name + post count, sorted by count descending then name; `/tags/<tag>/` chronological descending. Archives remain grouped by year descending.
- **Discovery metadata:** RSS has site title/description/link/language `zh-CN`/author plus item title/description excerpt/link/pubDate/categories(tags); sitemap includes all public routes except 404 and `/search/`; robots allows crawling and points to sitemap.
- **Visual prototype:** header search trigger styling is included in the prototype ticket; search modal polish can be implemented from these decisions.
