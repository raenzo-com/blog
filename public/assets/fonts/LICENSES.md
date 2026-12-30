# Self-Hosted Web Fonts & Licenses

All three web font families are licensed under **SIL Open Font License 1.1 (OFL-1.1)** and statically subsetted at build time from full WOFF2 sources in `src/assets/fonts/` to the exact glyphs used across the site:

- **Noto Serif SC (Variable 200–900)** — © Adobe / Google, SIL OFL 1.1 (used for headings & TOC)
- **Maple Mono Normal NF CN (400)** — Maple Mono Project, SIL OFL 1.1 (used for code & metadata)
- **LXGW WenKai GB (400)** — LXGW / Klee Project, SIL OFL 1.1 (used for blockquotes & figcaptions)

Each build emits content-hashed `.woff2` subsets under `/assets/fonts/` (served with `immutable` caching) and inlines `@font-face` declarations + `<link rel="preload">` tags into `<head>`.
