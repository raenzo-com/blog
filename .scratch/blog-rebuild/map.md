# Map: 重建博客仓库（空雨集 / raenzo.com）

## Destination

A build-ready spec + ADRs for a fresh, empty Astro blog repo at `/root/clone/blog`:
Node/npm + latest Astro + MDX, Tailwind CSS v4 + shadcn/ui, Catppuccin Latte/Mocha,
zed.dev/blog page structure, ixiaocai fonts, heti Chinese typography, pele-rendered
Mermaid, deployed to Cloudflare like the old blog. No old content migration;
essentials only (posts, tags, archives, search, RSS/sitemap/robots, theme).

## Notes

- Domain: personal blog 空雨集, `https://www.raenzo.com/`, author Ryan Valor, `zh-CN`, `Asia/Shanghai`.
- Effort mode: **planning only**. Resolve decisions until a build-ready spec + ADRs can be written; do not build the site in this effort.
- Tracker: local markdown (`.scratch/blog-rebuild/`). Claims = `Status: claimed`, resolution = `## Answer` + `Status: resolved`.
- Skills every session should consult: `wayfinder`, `grilling`, `domain-modeling`, and `research` / `prototype` as the ticket type requires.
- Reference repos (read-only inputs):
  - Old site (feature reference only): `/root/clone/astro-v6-blog` — Astro 6.4.2, astro-paper-v6, bun, Cloudflare wrangler + R2.
  - Framework: `/root/clone/astro`; runtime: Node >=22.23.4 + npm (ticket 07 overrode PLAN.md's bun); content: MDX.
  - Mermaid: `/root/clone/pele`; colors: `/root/clone/catppuccin-palette`, `/root/clone/catppuccin-tailwindcss`, `/root/clone/catppuccin-website`.
  - Tailwind: `/root/clone/tailwindcss`; components: `/root/clone/shadcn-ui`; typography: `/root/clone/heti`; design: `/root/clone/zed-design`.
  - Font reference: https://blog.ixiaocai.net/about/#字体
- Locked at charting (round 1 grilling):
  - Destination artifact: build-ready spec + ADRs.
  - Content: fresh empty blog; no old-post migration.
  - Feature scope: essentials only — MDX posts, tags, archives, search, RSS/sitemap/robots, light/dark theme.
  - Design priority: zed.dev/blog structure/grid/spacing → Catppuccin palette (Latte light / Mocha dark) → ixiaocai font choices → heti for Chinese article body typography.
  - Deployment: Cloudflare, similar to old blog (wrangler-based); exact topology to be decided.
  - Identity: reuse 空雨集 / raenzo.com / Ryan Valor / zh-CN.
  - Theme mode: system-following Latte/Mocha + persisted manual toggle, no first-paint flash.

## Decisions so far

<!-- one line per resolved ticket: - [Ticket title](issues/NN-slug.md): gist -->

- [Research latest Astro stack and integrations](issues/01-research-astro-stack.md): Astro 7.5.4 + MDX 8.2.1 + React 7.1.11, Tailwind 4.3.5 via @tailwindcss/vite, shadcn 4.24.1 (React islands, Base UI default), Pagefind 1.6.0 zh-CN segmentation, bun 1.5.0; findings on branch `research/astro-stack`.
- [Research Catppuccin theming with Tailwind v4 and Astro](issues/02-research-catppuccin-theming.md): @catppuccin/tailwindcss@1.0.0 CSS import (mocha.css contains Latte), html class `latte|mocha` with no class = system, two-branch `dark` variant, zed→shadcn→ctp token map, inline no-flash + `astro:before-swap`; compile-verified; findings on branch `research/catppuccin-theming`.
- [Research pele Mermaid rendering in Astro/MDX](issues/03-research-pele-mermaid.md): build-time rehype plugin in `unified()` using Pele `render()` → SVG `<figure>`, zero client JS, Catppuccin via `--pele-*` CSS vars; results on branch `research/pele-mermaid`.
- [Research ixiaocai fonts and heti typography](issues/04-research-typography.md): system sans body, self-hosted Noto Serif SC headings, Maple Mono NF CN code, LXGW WenKai GB quotes, cn-font-split sharding + swap; heti v0.9.6 and Tailwind v4 port at `/root/clone/tailwindcss-heti`; findings on branch `research/typography`.
- [Research zed.dev/blog layout and zed-design tokens](issues/05-research-zed-blog.md): live zed.dev/blog differs from DESIGN.md — use live skeleton (1120px container, 57px header, rails, 3-card latest + 4-col list, 740px article + TOC, 4px/2px radii, blueprint shadows) mapped to Catppuccin; findings on branch `research/zed-blog`.
- [Research Cloudflare deployment and old blog pipeline](issues/06-research-cloudflare-deploy.md): old blog already uses Workers Static Assets (not Pages); R2 split half-wired and unnecessary for fresh blog; comparison of Workers vs Pages, Workers Builds vs Actions, build/Pagefind/_headers; findings on branch `research/cloudflare-deploy`.
- [Lock stack versions and integration setup](issues/07-grilling-stack-integration.md): Node/npm only; Astro 7.5.4 static + MDX 8.2.1 + React 7.1.11 + RSS/Sitemap; default Sätteri processor; Tailwind 4.3.5 via Vite plugin + Catppuccin 1.0.0 wiring; shadcn Base UI with minimal React islands (theme toggle plain Astro script); Prettier+ESLint+astro check, Vitest+Playwright smoke, caret ranges + lockfile.
- [Decide Mermaid rendering approach](issues/08-grilling-mermaid.md): build-time Sätteri `hastPlugins` renders ` ```mermaid ` fences with pele to inline SVG (zero reader JS); standard fences only; fail build on invalid diagrams; Catppuccin blue + accent series via `--pele-*` vars; hidden collapsible source; unique idPrefix + figure accessibility; zoom deferred to prototype.
- [Decide typography system and font loading](issues/09-grilling-typography.md): system sans body/UI + self-hosted Noto Serif SC headings, Maple Mono NF CN code, LXGW WenKai GB quotes (async sharded CSS + swap + critical heading preload); `tailwindcss-heti@^0.1.0` npm plugin with `fonts:false`, article body only, autoSpacing on article pages; zed heading scale, 42em measure, justified zh-CN, `cn` quotes, zed-style prose overrides, drop @tailwindcss/typography.
- [Decide Cloudflare deployment topology and CI](issues/10-grilling-deployment.md): single Workers Static Assets Worker `raenzo-blog` (no R2/Pages/Docker); directory format + trailing slash always + force-trailing-slash; www Custom Domain + apex 301; workers_dev false + preview_urls true for PR Version URL previews; GitHub Actions with Node 26 + npm ci + checks + wrangler deploy; clean build + separate checks; immutable `_headers` + basic security headers, no CSP v1; PUBLIC_COMMIT_ID kept.
- [Decide content model, routes, and page inventory](issues/11-grilling-content-model.md): folder-per-post `src/content/posts/<slug>/index.mdx`; lean frontmatter (title/description/pubDate/updatedDate?/tags/draft/slug?); `/posts/<slug>/`; draft + future-date filtering; Zed home + archives/tags/search/about/404/rss/sitemap/robots (no /posts/ index); home paginated 10/page; tags optional normalized Latin-kebab + CJK; TOC/prev-next/reading time/related posts; RSS description only; About as `src/pages/about.mdx`.
- [Decide search and discovery behavior](issues/12-grilling-search.md): Pagefind 1.6.0 extended post-build, posts-only index; custom JS API UI (header zed-style trigger + ⌘K/Ctrl+K modal + `/search/`), lazy Pagefind load on first open; results title/excerpt/date/tags; dev notice; `/tags/` list with counts; RSS/sitemap/robots standard metadata excluding 404/search.
- [Prototype homepage and article page](issues/13-prototype-pages.md): validated on branch `prototype/pages` (`prototype/`, commit `e75b89b`); symmetrical CSS Grid shell + text-first latest-3 cards + quiet unified footer; critical Catppuccin fix (inline script resolves `.latte`/`.mocha` + `matchMedia` listener to bypass `@catppuccin/tailwindcss` bug #37, pure Mocha `base`/`mantle` surfaces); CLS `0.00005`–`0.00014`; `42em` measure preserved at `1024px` via `xl` TOC rail + collapsible `<details>` below `xl`; `16px/1.72` body, `13.5px` Maple Mono + Shiki `catppuccin-latte`/`mocha`; Sätteri `hastPlugins` Pele verified; Mermaid static SVG default + lazy click-to-load `enableZoom` when shrunk `<90%`.

## Not yet specified

- shadcn/ui component inventory and which parts need client-side islands/hydration (interactive search modal, mobile drawer, etc.).
- Remaining article-page extensions: callouts/custom MDX components (if any beyond standard MDX + code/figure/footnotes validated in prototype).
- About page layout details (`src/pages/about.mdx` reusing article layout).
- Performance/accessibility acceptance criteria and concrete test cases (Vitest + Playwright smoke suite).
- Final spec/ADR outline and handoff packaging (ready to synthesize from resolved tickets 01–13).

## Out of scope

- Migrating old blog posts, assets, or preserving old URLs/redirects (fresh empty blog chosen).
- Giscus comments, page-view counts, share links, PagesCMS edit links, dynamic OG images (dropped from essentials).
- Bilingual/i18n content and UI.
- Reusing astro-paper-v6 architecture or its extras.
- R2 asset split and large-asset optimisation for v1 (deferred until Workers file-count/25 MiB limits require it); no Cloudflare Pages or Docker deploy path.
