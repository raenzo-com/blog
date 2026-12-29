# Research zed.dev/blog layout and zed-design tokens

Type: research
Status: open

## Question

What exactly should be borrowed from `/root/clone/zed-design` and https://zed.dev/blog for the new blog's page structure and visual system?

Investigate primary sources:
- `/root/clone/zed-design/DESIGN.md`, `tokens.json`, `theme.css`, `variables.css`: layout, spacing, type scale, borders, grids, shadows, radii, color roles.
- Fetch https://zed.dev/blog (and a blog post page): section order, header/nav/footer, post list/card layout, article page width/measure, metadata placement, TOC/heading styles, code block styling, responsive behavior.
- Separate what is light-theme specific and must be adapted for Catppuccin Latte/Mocha.
- Identify which zed typography choices conflict with Chinese/heti typography and ixiaocai font choices.
- Produce a concrete page-structure inventory (home, article, list/tag/archive, about) and token mapping notes usable by a UI prototype.

Capture findings with citations on a throwaway `research/zed-blog` branch (no PR). Note file path and branch pointer here.
