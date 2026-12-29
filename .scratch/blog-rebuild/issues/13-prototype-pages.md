# Prototype homepage and article page

Type: prototype
Status: open
Blocked by: 05, 07, 09

## Question

Build a throwaway UI prototype of the homepage/post-list and an article page that answers "how should the new blog look and behave?", applying:

- zed.dev/blog page structure, grid, spacing, borders and type scale (from the zed research),
- Catppuccin Latte/Mocha colors (system + manual toggle, no flash),
- the chosen typography system + heti article body styling,
- zed-style top-right header search trigger (the search modal itself can be implemented later),
- validate font loading/preload and CLS, heading scale/weights/tracking, line-height, 42em measure, prose overrides, and autoSpacing behavior,
- sample MDX post content including a pele-rendered Mermaid diagram and code block; reflect the decided article QoL elements (TOC, prev/next, reading time, related posts) and zed-style prose/typography.
- Evaluate whether diagrams need zoom/pan interaction (a lazy Pele `enableZoom` script) or static SVG is sufficient.

Obtain user feedback on layout/visual decisions, record the verdict, commit the prototype to a throwaway branch (no PR), and leave the validated decisions for the spec. Link the prototype branch/path from this ticket.
