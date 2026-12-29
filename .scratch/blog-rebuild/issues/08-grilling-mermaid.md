# Decide Mermaid rendering approach

Type: grilling
Status: open
Blocked by: 03

## Question

Given the pele research, decide how Mermaid diagrams work in MDX posts:

- Build-time pele render (remark/rehype or MDX component) vs client-side mount vs hybrid.
- Authoring syntax in MDX and error/fallback behavior for bad diagrams.
- Catppuccin Latte/Mocha theming of diagrams, font integration, accessibility (SVG title/desc), and lazy-loading/bundle budget.
- Whether standalone diagram pages or export are needed (likely out of scope unless user asks).
