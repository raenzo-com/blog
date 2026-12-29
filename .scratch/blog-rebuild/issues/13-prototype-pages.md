# Prototype homepage and article page

Type: prototype
Status: resolved
Blocked by: 05, 07, 09

## Question

Build a throwaway UI prototype of the homepage/post-list and an article page that answers "how should the new blog look and behave?", applying:

- zed.dev/blog page structure, grid, spacing, borders and type scale (from the zed research),
- Catppuccin Latte/Mocha colors (system + manual toggle, no flash),
- the chosen typography system + heti article body styling,
- zed-style top-right header search trigger (the search modal itself can be implemented later),
- validate font loading/preload and CLS, heading scale/weights/tracking, line-height, 42em measure, prose overrides, and autoSpacing behavior,
- sample MDX post content including a pele-rendered Mermaid diagram and code block; reflect the decided article QoL elements (TOC, prev/next, reading time, related posts) and zed-style prose/typography.
- Evaluate whether diagrams need zoom/pan interaction (a lazy Pele `enableZoom` script) or static SVG is sufficient.

Obtain user feedback on layout/visual decisions, record the verdict, commit the prototype to a throwaway branch (no PR), and leave the validated decisions for the spec. Link the prototype branch/path from this ticket.

## Answer

Prototype branch/path: `prototype/` on throwaway branch `prototype/pages` (commit `e75b89b`; evaluation log at `prototype/PROTOTYPE-NOTES.md`). All layout/visual decisions validated in headless Chromium (`1440`/`1024`/`375` px, Latte/Mocha/system-dark) and approved by user.

- **Shell, grid, header & footer:** symmetrical CSS Grid (`minmax(40px, 1fr) minmax(0, 1120px) minmax(40px, 1fr)` on `lg+`, `24px` rails at `md`, single column mobile) aligning 57 px sticky header, outer blueprint rails, 6 px corner diamonds, 14 px section dividers, and footer with zero horizontal overflow at `1440`/`1024`/`375` px. Header includes Zed-style top-right search trigger (`搜索文章` + `⌘K` keycap) and plain-Astro 3-state theme switcher (zero React hydration). Quiet unified footer (no Zed bright-blue marketing footer band).
- **Homepage composition:** compact centered Hero (`空雨集`, 28 px Noto Serif SC `600`), 3 text-first latest post cards (no cover image field; date + reading time + `最新` badge on card 1, serif title, 2-line excerpt, tag chips, 4 px radius, subtle bottom inset highlight), and 5-column browse section (1-col sticky tags sidebar / mobile horizontal scroll + 4-col Zed post rows with blueprint hover shadow + 10/page pagination).
- **Catppuccin Latte/Mocha theming & spec correction (critical finding):**
  - `@catppuccin/tailwindcss@1.0.0` upstream bug #37 breaks its built-in `@variant dark { :root }` whenever a custom `@custom-variant dark` is defined, leaving `--catppuccin-color-*` stuck on Latte in `system` + `prefers-color-scheme: dark`.
  - **Validated fix for spec:** keep `localStorage.theme` strictly 3-state (absent = `system`, `"latte"`, `"mocha"`), and have the render-blocking `is:inline` `<head>` script **always resolve `.latte` or `.mocha` onto `<html>`** before first paint (mirroring `data-theme="system|latte|mocha"` and `data-flavour="latte|mocha"`), plus a `matchMedia("(prefers-color-scheme: dark)")` listener that updates the class live only in `system` mode (never overwriting `localStorage.theme`), plus `astro:before-swap` and a no-JS `@media (prefers-color-scheme: dark)` fallback.
  - **Mocha surface purity:** unify header, rails, main container, dividers, and footer on Mocha `base` (`#1e1e2e`); use `mantle` (`#181825`) rather than near-black `crust` (`#11111b`) for code blocks and Mermaid stages (with `--pele-bg: var(--code-surface)`); use subtle `mantle/base` mix for cards and neutral `surface1`/`crust` for dark-mode rails, borders, inline code, and blueprint shadows so Catppuccin `blue` stays strictly for typography/interactive accents without black-vs-blue surface patchwork.
- **Typography, font loading/CLS, measure & Heti `autoSpacing`:**
  - Self-hosted `cn-font-split` shards (`Noto Serif SC` variable 200–900, `Maple Mono Normal NF CN` 400, `LXGW WenKai GB` 400) loaded async (`media="print" onload` + `<noscript>`) with `<link rel="preload" as="font">` on critical Noto Serif SC heading shards; system sans body. Measured CLS: **`0.000047`** (home) and **`0.000136`** (article).
  - Article measure locked at **`42em` (`672px`)** at both `1440px` and `1024px`: move sticky right TOC (`240px`) breakpoint to **`xl` (`>=1280px`)** and show collapsible `<details>` TOC below `xl` (eliminating Zed's `504px` dip at `1024px`). Exclude GFM `footnote-label` from TOC and localize heading to `脚注`.
  - Validated scales & prose overrides: article H1 `32px`, H2 `25.6px` (bottom hairline + hover `#` anchor), H3 `19px` (Noto Serif SC `600`, `+0.01em` tracking); body `16px / 1.72` (justified desktop/tablet, left-aligned `<=480px`); blockquotes (`LXGW WenKai GB`, 2 px left border, transparent bg); figcaptions (`LXGW WenKai GB`, `13.5px`); inline code (`14px`, single spacing `0.15em` margin + padding); code blocks (`13.5px` Maple Mono, Shiki dual themes `catppuccin-latte` / `catppuccin-mocha` synced to resolved theme, blueprint shadow, copy button); simplified Chinese `<q>` (`“”‘’`); `tailwindcss-heti/addon` `autoSpacing()` guarded for idempotency (`data-heti-spaced`) and skipping `.not-heti` (0 mutations inside code/Mermaid).
  - Article QoL validated: TOC (rail + collapsible), CJK-aware reading time + char/word count, related posts by shared tags, chronological prev/next cards.
- **Sätteri Pele Mermaid & zoom/pan verdict:**
  - Verified build-time Astro 7 **Sätteri `hastPlugins`** (`src/lib/satteri-pele-mermaid.ts`) with `syntaxHighlight.excludeLangs: ['mermaid']` works cleanly without `unified()`, emitting inline SVG + collapsible escaped `<details>` source and live Catppuccin `--pele-*` switching.
  - **Zoom verdict:** standard/vertical diagrams (e.g. `sequenceDiagram` `636×749`) render 1:1 as static SVG, while wide horizontal flowcharts (`flowchart LR` `1307×132`) shrink to `49%` on desktop / `23%` on mobile. Adopt **static SVG by default (0 KB diagram JS) + lazy click-to-load Pele `enableZoom` (`pele/core`, `7.9 KB` raw / ~`3 KB` gzip) shown only when a diagram shrinks below 90% of its natural width**.
- **Client JS budget verified:** homepage ships **0 external JS bundles**; article page ships 1 small module (~`5 KB` gzip for Heti `autoSpacing`, TOC spy, copy buttons, lazy zoom trigger) and **0 KB React**.
