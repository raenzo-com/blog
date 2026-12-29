# Decide Mermaid rendering approach

Type: grilling
Status: open
Blocked by: 03

## Question

Given the pele research, decide how Mermaid diagrams work in MDX posts. Note: ticket 07 locked Astro 7's default **Sätteri** processor (no `unified()` / rehype plugins), so the research's recommended rehype-plugin path is off the table; consider the remaining options:

- Build-time via a Sätteri `hastPlugins` entry vs build-time via an Astro/MDX component (`<Mermaid source=...>` or MDX `components.pre` override) vs client-side `mountAsync` with `pele/lazy` vs hybrid (build-time + optional zoom script).
- Authoring syntax in MDX and error/fallback behavior for bad diagrams (fail build vs keep fence + escaped error note).
- Catppuccin Latte/Mocha theming of diagrams, font integration, accessibility (SVG title/desc), and lazy-loading/bundle budget.
- Whether standalone diagram pages or export are needed (likely out of scope unless user asks).
