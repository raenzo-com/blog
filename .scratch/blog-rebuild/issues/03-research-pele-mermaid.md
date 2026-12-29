# Research pele Mermaid rendering in Astro/MDX

Type: research
Status: resolved

## Question

How can `/root/clone/pele` render Mermaid diagrams in an Astro + MDX blog, and what are the viable integration options?

Investigate primary sources:
- Pele's package API (`/root/clone/pele/src`, README, docs/website): `render`, `renderAsync`, `mount`, diagram registration, output SVG, synchronous vs lazy, TS/ESM exports.
- Build-time rendering (remark/rehype plugin or Astro MDX component pipeline) vs client-side mount: bundle size, SSR/static output compatibility, hydration needs, build-time cost, error handling and fallback.
- Theming with CSS variables: how to map `--pele-*` variables to Catppuccin Latte/Mocha and adapt without re-rendering on theme change; fonts.
- Security/size limits and behavior for untrusted diagram source.
- How the old blog (`/root/clone/astro-v6-blog`) used `beautiful-mermaid` as a contrast (brief).

Capture findings with citations and a concrete recommendation matrix on a throwaway `research/pele-mermaid` branch (no PR). Note file path and branch pointer here.

## Answer

Findings: `research/pele-mermaid.md` on branch `research/pele-mermaid` (local).

- Recommended: build-time rehype plugin in Astro 7's `unified()` Markdown processor. Exclude `mermaid` from Shiki so the fence arrives as `<pre><code class="language-mermaid">`, render synchronously with Pele `render()` (Node, no DOM/browser), parse SVG to HAST and replace the fence with `<figure>` + SVG.
- Ships zero diagram JavaScript and needs no hydration; same architecture as old blog/beautiful-mermaid and Pele's own Astro site.
- Theme single SVG with Catppuccin Latte/Mocha via `--pele-*` CSS variables: theme switch only swaps variables, no re-render/second SVG.
- Client `mount()` with `pele/lazy` is viable fallback when container-width reflow/zoom is required, but costs ~19.6 kB gzip initial + per-diagram chunks (flowchart ~47.4 kB gzip extra).
- Findings include Pele 1.13.0 API/exports, security/size limits, measured bundle/build cost, and a verified Astro 7.5.4 + MDX 8.2.1 + Pele 1.13.0 probe.
