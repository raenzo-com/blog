# Decide typography system and font loading

Type: grilling
Status: resolved
Blocked by: 04

## Question

Given the ixiaocai font research and heti research, decide the typography system:

- Font families for display/headings, body Latin, body Chinese, UI/chrome labels, and code/mono (including fallbacks and weights).
- How zed.dev/blog typography roles map onto the chosen fonts, and where ixiaocai font choices take precedence.
- Self-hosting vs external font delivery, subsetting strategy for Chinese, `font-display`, preload, performance budget.
- Scope of heti: article body only vs whole site; inclusion of JS `autoSpacing`/punctuation squeezing; coexistence with Tailwind v4 preflight and Catppuccin colors.

## Answer

- **Body/UI sans:** system sans stack only (no network sans): `SF Pro`/`Segoe UI` + `PingFang SC`/`Noto Sans SC`/`Microsoft YaHei`; `--font-sans` in `@theme`, Tailwind v4 default font resolves from it.
- **Web fonts:** self-host all three ixiaocai reference families via `cn-font-split` sharded CSS + woff2 under versioned public paths with OFL license/attribution: **Noto Serif SC** (headings, variable 200–900), **Maple Mono Normal NF CN** (code/inline code), **LXGW WenKai GB** (blockquotes/figcaptions); `--font-serif`, `--font-mono`, `--font-lxgw` tokens with reference fallbacks.
- **Font loading:** async non-blocking stylesheet (`media="print"` + `onload` + `<noscript>` fallback), `font-display: swap`, `unicode-range` shards; additionally preload critical heading shards / inline critical `@font-face` for Noto Serif SC to reduce heading CLS; measure CLS/FOUT in prototype.
- **Heti integration:** use the user's published npm package **`tailwindcss-heti@^0.1.0`** as a normal dependency (`@plugin "tailwindcss-heti"`, `tailwindcss-heti/addon`); no vendoring needed (verified npm latest 0.1.0, repo `2017fighting/tailwindcss-heti`). Set plugin `{ fonts: false }` (we supply ixiaocai stacks). Its `@variant dark` follows ticket 07's two-branch custom `dark` variant.
- **Heti scope:** article body container only (headings/paragraphs/lists/code/quotes inside MDX article); site chrome UI uses Tailwind + design tokens.
- **autoSpacing:** enable `autoSpacing()` from `tailwindcss-heti/addon` on article pages only after render and on `astro:page-load`, guarded against double runs; no site-wide addon.
- **Headings:** zed article scale (h1 ~32px, h2 ~25.6px, h3 ~18–20px) + Noto Serif SC weight ~500–600 + CJK tracking 0–0.02em, accent/high-contrast colors, h2 bottom border; override Heti heading rules (do not use Heti fixed sans headings or ultra-light Latin weights).
- **Measure & alignment:** article column owns width at 42em (~672px at 16px body); Heti `max-width: none`; zh-CN paragraphs justified (`text-align: justify`), code/tables/English blocks left; body line-height target ~1.65–1.75 (tune in prototype).
- **Quotes:** simplified Chinese preset `cn` (`“”‘’`, GB/T 15834-2011), not `「」『』`.
- **Prose element overrides:** zed-style overrides on top of Heti CJK base — links with Catppuccin accent underline (hover stronger), blockquotes left border + LXGW WenKai without grey background, inline code blue wash/padding (single spacing choice, not double with Heti margins), Catppuccin semantic tokens replacing Heti hardcoded neutrals (quote/pre bg, borders, mark, sup target).
- **`@tailwindcss/typography`:** drop entirely; no `.prose` + `.heti` double styling. Non-article areas use plain Tailwind/design tokens.
- **Prototype validation:** verify font loading/preload + CLS, heading scale/weights/tracking, line-height, 42em measure, prose overrides, and autoSpacing behavior in ticket 13.
