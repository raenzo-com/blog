# Research pele Mermaid rendering in Astro/MDX

Type: research
Status: open

## Question

How can `/root/clone/pele` render Mermaid diagrams in an Astro + MDX blog, and what are the viable integration options?

Investigate primary sources:
- Pele's package API (`/root/clone/pele/src`, README, docs/website): `render`, `renderAsync`, `mount`, diagram registration, output SVG, synchronous vs lazy, TS/ESM exports.
- Build-time rendering (remark/rehype plugin or Astro MDX component pipeline) vs client-side mount: bundle size, SSR/static output compatibility, hydration needs, build-time cost, error handling and fallback.
- Theming with CSS variables: how to map `--pele-*` variables to Catppuccin Latte/Mocha and adapt without re-rendering on theme change; fonts.
- Security/size limits and behavior for untrusted diagram source.
- How the old blog (`/root/clone/astro-v6-blog`) used `beautiful-mermaid` as a contrast (brief).

Capture findings with citations and a concrete recommendation matrix on a throwaway `research/pele-mermaid` branch (no PR). Note file path and branch pointer here.
