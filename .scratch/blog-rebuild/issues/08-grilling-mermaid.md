# Decide Mermaid rendering approach

Type: grilling
Status: resolved
Blocked by: 03

## Question

Given the pele research, decide how Mermaid diagrams work in MDX posts. Note: ticket 07 locked Astro 7's default **Sätteri** processor (no `unified()` / rehype plugins), so the research's recommended rehype-plugin path is off the table; consider the remaining options:

- Build-time via a Sätteri `hastPlugins` entry vs build-time via an Astro/MDX component (`<Mermaid source=...>` or MDX `components.pre` override) vs client-side `mountAsync` with `pele/lazy` vs hybrid (build-time + optional zoom script).
- Authoring syntax in MDX and error/fallback behavior for bad diagrams (fail build vs keep fence + escaped error note).
- Catppuccin Latte/Mocha theming of diagrams, font integration, accessibility (SVG title/desc), and lazy-loading/bundle budget.
- Whether standalone diagram pages or export are needed (likely out of scope unless user asks).

## Answer

- **Rendering route:** build-time Sätteri `hastPlugins` entry (Astro 7 default processor; no `unified()`), intercepting ` ```mermaid ` fences, calling `pele.render()` synchronously, converting SVG to HAST, and replacing the fence with a `<figure>` containing inline SVG. Readers get zero diagram JS. Verify Sätteri plugin API shape in the prototype/implementation; exclude `mermaid` from syntax highlighting so the fence reaches the plugin uncolored.
- **Authoring syntax:** standard ` ```mermaid ` fenced code blocks only; no custom `<Mermaid>` component or per-diagram options. Use Mermaid `accTitle`/`accDescr` for accessible title/description.
- **Scope:** inline diagrams in MDX posts only; no standalone diagram pages, gallery, or export.
- **Errors:** fail the build on invalid Mermaid with file path + source line + Pele error snippet; never inject `error.message` as raw HTML.
- **Palette/theming:** Catppuccin accent blue as primary accent + full 8-color accent series for categorical charts, mapped through `--pele-*` CSS variables driven by ticket 02's `html` `latte|mocha` / system theme mechanism; theme switch only swaps CSS variables (no SVG re-render). Use constant `--pele-fg-on-light` / `--pele-fg-on-dark`, site font vars (`--pele-font`, `--pele-font-mono`), 4px radius, and weights from the research mapping; check Latte contrast.
- **Source fallback:** SVG only visually, plus a hidden collapsible `<details>` with escaped original Mermaid source for copy/debug inside the `<figure>`.
- **Build-time layout:** deterministic unique `idPrefix` per diagram (file + ordinal/hash, sanitized) for accessibility IDs; pass `maxWidth` suited to article measure (~680–720px), `fontFamily`/`fontFamilyMono` matching site, and padding; test CJK/Latin long labels (Node measures with Arial/CJK approximations) and adjust padding/custom measurer if clipping.
- **Accessibility:** `<figure>` wrapper with optional caption/`aria-label`; preserve Pele's `<title>`/`<desc>` and `aria-labelledby`/`aria-describedby` from `accTitle`/`accDescr`.
- **Zoom/pan:** deferred to the UI prototype (ticket 13): static SVG only unless the prototype shows wide diagrams need a lazy `enableZoom` enhancement.
