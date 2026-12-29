# Render Mermaid at build time with Pele in Sätteri and lazy zoom only when needed

Mermaid fences in MDX are rendered synchronously at build time by a Sätteri `hastPlugins` entry using `pele.render()`, producing inline SVG `<figure>` elements with zero reader JavaScript, deterministic unique `idPrefix`, Catppuccin `--pele-*` CSS-variable theming, and an escaped collapsible source block; invalid diagrams fail the build with file/line/snippet. Standard fenced ` ```mermaid ` is the only authoring syntax. Prototype measurements showed vertical diagrams render crisply while wide horizontal diagrams shrink below 90% of natural width, so static SVG stays default and a zoom button appears only for shrunk diagrams, lazily importing `enableZoom` from `pele/core` (~7.9 KB raw / ~3 KB gzip) on click.

## Considered Options

- Client-side `pele/lazy` `mountAsync()` for all diagrams — adaptive width and built-in zoom, but ships ~19.6 KB gzip initial JS + per-type chunks and risks layout shift.
- Explicit `<Mermaid>` Astro component — zero JS and simple, but breaks plain fenced-code authoring and requires manual imports.
- Static SVG without zoom — simplest and zero JS, but unreadable wide flowcharts on desktop/mobile.

## Consequences

- Mermaid syntax is restricted to standard fences plus `accTitle`/`accDescr`; no standalone diagram pages or export.
- Build-time layout uses Node text metrics (Arial/CJK approximations), so CJK/Latin labels need padding/maxWidth tests; theme switching changes CSS variables only, no SVG re-render.
