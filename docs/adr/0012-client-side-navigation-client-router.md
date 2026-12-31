# Navigate between pages on the client with Astro's ClientRouter

Same-site links are handled by `<ClientRouter fallback="swap" />` in `BaseLayout.astro`: the router fetches the target HTML (prefetched on hover/tap by the prefetch the ClientRouter enables for every link, with its default `hover` strategy), swaps head and body, and cross-fades through the View Transitions API where it exists, swapping instantly elsewhere. Every page is still a static document for crawlers, no-JS readers and the router's own fallback. The decision is measured, not aesthetic: Chromium keeps the current page on screen until the next one paints ("paint holding"), but Firefox and WebKit drop it the moment the reader clicks — at a 250 ms RTT that is a 0.45–0.5 s blank on every navigation, even with the HTML already prefetched. With the router both engines show zero blank frames, because the current page stays until the fetched document is ready. The cost is one immutable ~6 KB (gzip) module per page, which supersedes the "homepage ships 0 external JS" consequence of ADR 0010; that ADR's shadcn/minimal-islands decision is unchanged.

## Considered Options

- Staying multi-page with the Speculation-Rules hover prefetch from PR #6 — no JS, but it only shortens the wait in Chromium and cannot stop WebKit/Firefox from blanking. A Speculation-Rules prefetch is also stored for navigations only, so it does not combine with a client router (the router's `fetch()` would go to the network again); it was removed in favour of Astro's prefetch, which falls back to `fetch()` on WebKit where `<link rel=prefetch>` is unsupported.
- Cross-document view transitions (`@view-transition { navigation: auto }`) — zero JS, but measured on Firefox 162 they leave the ~0.5 s blank in place, and WebKit still has no hover prefetch.
- `fallback="animate"` (Astro's default) — in engines without the View Transitions API it fades the old page out before swapping, which is the blank being removed.
- A SPA framework — rejected for the reasons in ADR 0010.

## Consequences

- Back/forward no longer use the browser's back/forward cache: the router re-fetches the entry (an HTTP-cache hit within the 5-minute `max-age` on HTML, otherwise one round trip) and restores the saved scroll position.
- Page scripts run once per swapped page, not once per document: per-page behaviour binds on `astro:page-load`, and global listeners must be released. `enhanceArticleProse` releases the previous Post's table-of-contents controller and Mermaid zoom handles; the search page keeps one `popstate` listener. `tests/e2e/client-navigation.spec.ts` asserts the window-level listener counts stay flat across Post → Post → home.
- The inline head bootstrap re-applies `.latte`/`.mocha` on `astro:before-swap` (ADR 0004), because the router copies the incoming `<html>` attributes over the current ones.
- Links that must load as documents (RSS) carry `data-astro-prefetch="false"`; the router hands non-HTML responses back to the browser.
