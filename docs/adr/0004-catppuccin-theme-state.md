# Drive Catppuccin Latte/Mocha with a resolved html class state

The theme uses `@catppuccin/tailwindcss@1.0.0` (`mocha.css` import, `@theme inline` mapping Zed/shadcn semantic tokens to `--catppuccin-color-*`, and a two-branch custom `dark` variant). Because upstream bug #37 makes the plugin's built-in `@variant dark { :root }` rule inert once a custom `dark` variant exists, the render-blocking `is:inline` head script always resolves and applies `.latte` or `.mocha` to `<html>` (never "no class = system"), mirroring `data-theme` (`system|latte|mocha`) and `data-flavour`; a `matchMedia` listener updates it live only in system mode, `astro:before-swap` re-applies it for transitions, and a no-JS `@media` fallback covers the scriptless case. `localStorage.theme` stays three-state.

## Considered Options

- Relying on plugin CSS media query with no html class for system mode — looked simpler in research, but verified broken under any custom `dark` variant (upstream issue #37).
- Re-authoring Catppuccin variables in a `data-theme`-driven Sass setup (catppuccin.com style) — would drop the Tailwind plugin and duplicate palette generation.
- A `--background: var(...)` alias layer — freezes variables to `:root` and breaks subtree-scoped flavours.

## Consequences

- One inline head script defines theme resolution; tests must cover system-light, system-dark, forced Latte, forced Mocha, reload persistence, and no-flash.
- `color-scheme`, html/body background, and dynamic `theme-color` must be managed alongside the class, and Mocha surfaces stay unified on `base`/`mantle` (no crust patchwork).
