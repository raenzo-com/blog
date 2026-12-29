# Research Catppuccin theming with Tailwind v4 and Astro

Type: research
Status: resolved

## Question

How should Catppuccin Latte (light) and Mocha (dark) be wired into Tailwind CSS v4 and Astro to support system-following theme plus persisted manual toggle with no first-paint flash?

Investigate primary sources:
- `/root/clone/catppuccin-tailwindcss` (packages, Tailwind v4 compatibility, CSS import/flavour handling, demo usage).
- `/root/clone/catppuccin-palette` (canonical palette data / CSS variables).
- `/root/clone/catppuccin-website` (how their Astro site wires palette, theme switching, tokens).
- `/root/clone/astro-v6-blog/src/scripts/theme.ts` and theme CSS (old site's no-flash toggle for reference).
- `/root/clone/zed-design/theme.css`, `tokens.json`, `variables.css` (design token shape that must map onto Catppuccin).

Report the recommended integration mechanism, theme-token mapping approach (zed roles → ctp colors for Latte/Mocha), and pitfalls with Tailwind v4. Capture findings with citations on a throwaway `research/catppuccin-theming` branch (no PR). Note file path and branch pointer here.

## Answer

Findings: `research/catppuccin-theming.md` on branch `research/catppuccin-theming` (local).

- Use `@catppuccin/tailwindcss@1.0.0` (Tailwind-v4-native CSS package): after `@import "tailwindcss";`, import `@catppuccin/tailwindcss/mocha.css`; Latte is baked into `:root` and Mocha applies via `prefers-color-scheme` media query; there is no `latte.css`.
- Drive flavour with one class on `<html>`: `latte` | `mocha`; no class = system. Override the `dark` variant with a two-branch custom variant (class OR media) so shadcn `dark:` utilities match both manual and system dark.
- Map zed roles → shadcn semantic tokens → `--catppuccin-color-*` in one `@theme inline` block; note zed's surface ladder is inverted vs Catppuccin and Latte contrast is the trap. Detailed role table and verified pitfalls included.
- No-flash: `is:inline` render-blocking script in `<head>` adds stored flavour class + `color-scheme`/background; re-apply in `astro:before-swap` if ClientRouter is used (it wipes html attributes).
- Mechanics compile-verified against tailwindcss 4.3.5 + @catppuccin/tailwindcss 1.0.0.
