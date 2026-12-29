# Map: 重建博客仓库（空雨集 / raenzo.com）

## Destination

A build-ready spec + ADRs for a fresh, empty Astro blog repo at `/root/clone/blog`:
bun + latest Astro + MDX, Tailwind CSS v4 + shadcn/ui, Catppuccin Latte/Mocha,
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
  - Framework: `/root/clone/astro`; runtime: bun; content: MDX.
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

## Not yet specified

- shadcn/ui component inventory and which parts need client-side islands/hydration (hinges on prototype and interaction needs).
- Article-page extensions: code highlighting theme, TOC, footnotes, image handling, callouts/custom MDX components, Mermaid block authoring syntax (hinges on stack decisions and prototype).
- About page structure and homepage content sections (hinges on prototype).
- Performance/accessibility acceptance criteria and test strategy (hinges on stack + visual system).
- Final spec/ADR outline and handoff packaging (hinges on the decisions above).

## Out of scope

- Migrating old blog posts, assets, or preserving old URLs/redirects (fresh empty blog chosen).
- Giscus comments, page-view counts, share links, PagesCMS edit links, dynamic OG images (dropped from essentials).
- Bilingual/i18n content and UI.
- Reusing astro-paper-v6 architecture or its extras.
