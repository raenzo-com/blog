# Research ixiaocai fonts and heti typography

Type: research
Status: resolved

## Question

Which fonts and typography setup does the reference blog (https://blog.ixiaocai.net/about/#字体) use, and how should `/root/clone/heti` be integrated with Tailwind CSS v4 + custom fonts for Chinese article typography?

Investigate primary sources:
- Fetch the reference page and its CSS/network font declarations to identify font families, weights, sources (self-hosted/CDN/Google/etc.), fallbacks, and licensing/loading strategy for Latin + Chinese.
- Inspect `/root/clone/heti` (CSS, JS addon, package exports, dark-mode behavior, font-family presets, CSS variables/selectors) and determine how it interacts with Tailwind v4 preflight/utilities.
- Determine what heti does for CJK typography (spacing, punctuation, line length, heading/quote/code/lists) and whether the JS `autoSpacing` addon is needed.
- Compatibility constraints with Catppuccin color variables, zed-style headings, and performance (font subsetting/display).

Capture findings with citations on a throwaway `research/typography` branch (no PR). Note file path and branch pointer here.

## Answer

Findings: `research/typography.md` on branch `research/typography` (local).

- Reference blog body: system sans, no network font (`SF Pro`/`Segoe UI` Latin + `PingFang SC`/`Noto Sans SC`/`Microsoft YaHei` Chinese).
- Headings: self-hosted `Noto Serif SC` variable; code: `Maple Mono Normal NF CN`; quotes/figure captions: `LXGW WenKai GB`. All network fonts use `font-display: swap`, async CSS loading, and unicode-range sharding via `cn-font-split`.
- Upstream `/root/clone/heti` is v0.9.6 MIT; local Tailwind v4 port exists at `/root/clone/tailwindcss-heti` (v0.1.0). Findings cover heti CSS/JS addon anatomy, dark-mode behavior, Tailwind v4 preflight/layer interactions, and font loading options.
- Compatibility notes include Catppuccin variable integration, zed-style heading tensions, and whether JS `autoSpacing`/punctuation squeezing is needed.
