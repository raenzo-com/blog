# Research ixiaocai fonts and heti typography

Type: research
Status: open

## Question

Which fonts and typography setup does the reference blog (https://blog.ixiaocai.net/about/#字体) use, and how should `/root/clone/heti` be integrated with Tailwind CSS v4 + custom fonts for Chinese article typography?

Investigate primary sources:
- Fetch the reference page and its CSS/network font declarations to identify font families, weights, sources (self-hosted/CDN/Google/etc.), fallbacks, and licensing/loading strategy for Latin + Chinese.
- Inspect `/root/clone/heti` (CSS, JS addon, package exports, dark-mode behavior, font-family presets, CSS variables/selectors) and determine how it interacts with Tailwind v4 preflight/utilities.
- Determine what heti does for CJK typography (spacing, punctuation, line length, heading/quote/code/lists) and whether the JS `autoSpacing` addon is needed.
- Compatibility constraints with Catppuccin color variables, zed-style headings, and performance (font subsetting/display).

Capture findings with citations on a throwaway `research/typography` branch (no PR). Note file path and branch pointer here.
