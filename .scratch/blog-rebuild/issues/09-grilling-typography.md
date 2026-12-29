# Decide typography system and font loading

Type: grilling
Status: open
Blocked by: 04

## Question

Given the ixiaocai font research and heti research, decide the typography system:

- Font families for display/headings, body Latin, body Chinese, UI/chrome labels, and code/mono (including fallbacks and weights).
- How zed.dev/blog typography roles map onto the chosen fonts, and where ixiaocai font choices take precedence.
- Self-hosting vs external font delivery, subsetting strategy for Chinese, `font-display`, preload, performance budget.
- Scope of heti: article body only vs whole site; inclusion of JS `autoSpacing`/punctuation squeezing; coexistence with Tailwind v4 preflight and Catppuccin colors.
