# Inline the critical path and keep post-paint work short

Every page ships its stylesheets and the static closure of its module scripts inline (`build.inlineStylesheets: "always"`; the `raen-0l-inline-modules` integration bundles each `<script type="module" src>` with esbuild into a `<script type="module" blocking="render">` and keeps `import()` of the TOC and Mermaid zoom chunks lazy), so the HTML document is the only render-blocking request and the first paint already carries the Heti spacing, heading anchors and code shells. After that paint nothing may force a layout: `syncScrollableTables` reads `scrollWidth` only inside a ResizeObserver callback, and `enhanceArticleProse` initialises the TOC and attaches Mermaid zoom one frame later, measuring every figure before inserting the first control. The decision is measured: a linked stylesheet costs a full round trip before first paint (Lighthouse's simulated slow 4G put the `markdown-syntax-test` Post at FCP 1.56 s, score 0.95, and the ClientRouter's forced first layout only stayed out of Total Blocking Time because the simulated FCP landed after it), whereas inlining it and the scripts brings FCP/LCP to 1.0 and makes the ~60–120 ms (4× CPU) forced layouts after paint the whole remaining TBT — each of which is a layout read after a DOM write that this change removes.

## Considered Options

- `<link rel="modulepreload">` for the page's module graph instead of inlining it — fetches earlier, but the router's `history.replaceState({scrollX, scrollY})` at module evaluation still forces the first full layout in a task that Lantern places after FCP, and an external `blocking="render"` script would put its round trip back on the FCP path.
- Chunking the Heti spacing pass across tasks — unnecessary once the forced layouts are gone: the whole enhancement pass is under 20 ms at 4× CPU.
- `content-visibility: auto` on the Article Body's top-level blocks — cuts the first layout of the long prose from ~216 to ~98 ms simulated and scores a stable 100 locally, but the TOC's computed scroll offset lands ~745 px off (unrendered blocks above the target use estimated heights) and the initial scroll height is ~28% high; it needs a TOC/anchor scrolling design and is left for its own decision.
- Keeping external stylesheets — FCP 0.95 on a slow path, with TBT hidden only while the simulated FCP happens to land after the first layout.

## Consequences

- Page weight moves into the HTML: the `markdown-syntax-test` Post grows from 19 KB to 47 KB brotli (home 13 → 25 KB); only the lazy TOC/Mermaid chunks and the subsetted fonts are still cached across pages. This supersedes ADR 0012's "one immutable ~6 KB module per page" consequence: the ClientRouter is now ~6 KB inlined into every page.
- Browsers without `blocking="render"` on scripts (Firefox) run the inline modules as ordinary deferred scripts, exactly as before.
- The TOC and Mermaid zoom appear one frame after load; tests assert on them with auto-waiting. A repeated `enhanceArticleProse` pass over the same Article Body (initial call plus `astro:page-load`) no longer rebuilds the TOC.
- Lighthouse now reports this Post's first layout honestly as post-FCP work (~100 ms simulated at 4× CPU). A stable 100 on the longest Posts means laying out less of the Article Body up front, which is a reading-experience decision, not a build one.
