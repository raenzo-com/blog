# Use Astro 7 static output with the default Sätteri processor

The blog builds as a fully static Astro 7.5.4 site (no SSR/Cloudflare adapter) and stays on Astro 7's default **Sätteri** Markdown/MDX processor instead of installing `unified()`/`@astrojs/markdown-remark` with remark/rehype plugins. The only custom Markdown transform, Pele Mermaid rendering, is implemented as a Sätteri `hastPlugins` entry; other extensions use standard MDX/Astro components.

## Considered Options

- `unified()` processor with remark/rehype plugins — better-documented plugin ecosystem and matches old astro-paper plugins, but adds a legacy processor path and dependencies.
- MDX-only `unified()` override — inconsistent between Markdown and MDX and unnecessary for a fresh MDX-only blog.

## Consequences

- Old remark/rehype plugins (`remark-toc`, `remark-collapse`, `rehype-unwrap-images`) are not reused; TOC and asset handling are built with Astro/MDX features.
- The Sätteri plugin API is less documented; the prototype on `prototype/pages` verified the Mermaid `hastPlugins` approach with Astro 7.5.4 + MDX 8.2.1.
