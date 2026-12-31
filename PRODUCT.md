# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Chinese-speaking engineers and self-hosters who read long technical write-ups: homelab operators, Kubernetes / GitOps practitioners, people building AI agent infrastructure, and readers who care about Chinese web typography. They arrive from search, RSS, or a shared link, usually to understand or reproduce a specific setup, and they read in Simplified Chinese on desktop and mobile, in light and dark environments.

## Product Purpose

RaeN 0L (Unit 0L, `www.raenzo.com`) is the personal technical blog of Ryan Valor (`ry2d`, Unit 2D). It records system engineering practice, homelab and agent-infrastructure work, Chinese typesetting details, and the reasoning behind rebuilds: "Code says how. This log says why."

Success means:

- Long-form **Posts** that are easy to read and reproduce, and that explain why each decision was made.
- A steady readership that grows through RSS and search.
- The site itself showing craft in Chinese typography, performance, and design.

## Positioning

This is the log unit of a personal four-unit formation, **`1S 0L 2C 2D`** ("One soul to see today" / 「一缕灵魂，见证今日」): `1S` agent swarm, `0L` this blog, `2C` Talos + Flux homelab cluster, `2D` the author. Posts come from systems the author actually runs. The blog's identity is that formation and its NieR:Automata / YoRHa unit-code language, published Chinese-first. A generic tech blog could not claim it.

## Operating Context

- Readers move from search or RSS into a single **Post**, then browse through **Tags**, the **Archive**, site search (Ctrl/⌘ + K), or the homepage's **Latest Posts** and paginated list (10 per page).
- Posts are often long and dense: code blocks, Mermaid diagrams, tables, footnotes, task lists, and a table of contents.
- The reader's **Theme Preference** (system, Latte, Mocha) persists, and the site must read equally well in either **Flavour**.
- Vocabulary is defined in `GLOSSARY.md`. Architecture decisions live in `docs/adr/`.

## Capabilities and Constraints

- Static Astro 7 site with Tailwind v4, deployed as a single Cloudflare Worker with static assets (ADR-0003, ADR-0008).
- Pages are static and ship close to zero JS. React islands stay minimal (ADR-0010). Same-site navigation runs through Astro's ClientRouter so the current page stays on screen until the next one is ready (ADR-0012). Mermaid is compiled to inline SVG at build time (ADR-0006). Search uses a static Pagefind Chinese index (ADR-0007).
- Content model: folder-per-post MDX at `/posts/<slug>/`, lean frontmatter, drafts and future-dated posts filtered from production, and no `/posts/` index. Other routes: `/archives/`, `/tags/`, `/search/`, `/about/`, 404, RSS (excerpts only), sitemap (ADR-0009).
- Chinese-first reading: the Heti rules (`tailwindcss-heti`) apply to the **Article Body** only, with zh-CN justification and self-hosted, subset CJK fonts (ADR-0005).
- Every change lands as a squash-merged PR after the `lint`, `typecheck`, `unit` and `build-e2e` checks pass (ADR-0011).

## Brand Commitments

- Names: blog **RaeN 0L**, author **Ryan Valor** (handle `ry2d`, Unit 2D), domain `www.raenzo.com`. Full record: `docs/brand/brand.md`.
- The `1S 0L 2C 2D` formation and YoRHa `Code + Type` unit codes are binding identity.
- Catppuccin is the binding palette system, with both Latte and Mocha flavours (ADR-0004).
- Voice: restrained engineering deadpan, bilingual slogans. Primary slogan: "Everything that works is designed to be rebuilt." Others in use: "Built to last. Rebuilt anyway." and "Code says how. This log says why."
- Character illustration is limited to avatars. The site as a whole is not anime-styled.

## Evidence on Hand

- Brand assets in `docs/brand/`: favicon, OG image, RV avatar (Mocha and Latte), an illustrated avatar, and unit badges for 1S, 0L and 2C in both flavours.
- Posts in `src/content/posts/`: `hello-raen-0l`, `typography-and-notes`, and `markdown-syntax-test` (a fixture).
- About page: `src/pages/about.mdx`, including the formation dossier.
- There are no testimonials, subscriber counts, traffic figures, or press. Never fabricate them.

## Product Principles

1. **Reading comes first.** The **Article Body** is the product. Chrome, branding, and enhancements never compete with long-form Chinese reading.
2. **Explain why, so readers can reproduce it.** Content and UI favour clarity and accuracy over novelty.
3. **The craft is part of the content.** Typography, performance, and accessibility are evidence of the author's engineering. Regressions there count as content bugs.
4. **The identity is coherent but restrained.** Formation codes and YoRHa language stay legible and consistent, never decorative noise.
5. **Static by default.** Choose the build-time solution before adding a runtime island.

## Accessibility & Inclusion

- WCAG 2.x AA contrast in both Latte and Mocha. Latte colours are AA-calibrated (see `docs/brand/brand.md`).
- Touch targets are at least 44px on coarse pointers, text stays readable at 200% scaling, and `prefers-reduced-motion` alternatives are required.
- The page language is `zh-CN`, and Latin fragments are marked so the typography rules treat them correctly.
