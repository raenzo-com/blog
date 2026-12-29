# Research zed.dev/blog layout and zed-design tokens

Type: research
Status: resolved

## Question

What exactly should be borrowed from `/root/clone/zed-design` and https://zed.dev/blog for the new blog's page structure and visual system?

Investigate primary sources:
- `/root/clone/zed-design/DESIGN.md`, `tokens.json`, `theme.css`, `variables.css`: layout, spacing, type scale, borders, grids, shadows, radii, color roles.
- Fetch https://zed.dev/blog (and a blog post page): section order, header/nav/footer, post list/card layout, article page width/measure, metadata placement, TOC/heading styles, code block styling, responsive behavior.
- Separate what is light-theme specific and must be adapted for Catppuccin Latte/Mocha.
- Identify which zed typography choices conflict with Chinese/heti typography and ixiaocai font choices.
- Produce a concrete page-structure inventory (home, article, list/tag/archive, about) and token mapping notes usable by a UI prototype.

Capture findings with citations on a throwaway `research/zed-blog` branch (no PR). Note file path and branch pointer here.

## Answer

Findings: `research/zed-blog.md` on branch `research/zed-blog` (local).

- Use live zed.dev/blog, not `zed-design/DESIGN.md` alone, as UI blueprint: DESIGN.md is a marketing-page extraction. Live blog has 1120px max container, 57px sticky header, warm off-white/dark canvas with side rails, 3-card latest row, 1-col categories + 4-col post list, article ~740px content with two-column TOC, 4px cards / 2px badges, hairline borders, blueprint offset shadows.
- Borrow paint-level rules that survive: single blue accent, editorial light serif headings, compact spacing, sharp radii, no gradients.
- Don't copy marketing nav/footer content, CTAs, brand assets, 152-post single list, Latin-only fonts, or raw light-mode hex values.
- Findings include measured page-structure inventory for home/list/article/about, Zed→Catppuccin Latte/Mocha token mapping starting points, typography conflicts with heti/ixiaocai Chinese choices, and open decisions for the prototype.
