# Research Catppuccin theming with Tailwind v4 and Astro

Type: research
Status: open

## Question

How should Catppuccin Latte (light) and Mocha (dark) be wired into Tailwind CSS v4 and Astro to support system-following theme plus persisted manual toggle with no first-paint flash?

Investigate primary sources:
- `/root/clone/catppuccin-tailwindcss` (packages, Tailwind v4 compatibility, CSS import/flavour handling, demo usage).
- `/root/clone/catppuccin-palette` (canonical palette data / CSS variables).
- `/root/clone/catppuccin-website` (how their Astro site wires palette, theme switching, tokens).
- `/root/clone/astro-v6-blog/src/scripts/theme.ts` and theme CSS (old site's no-flash toggle for reference).
- `/root/clone/zed-design/theme.css`, `tokens.json`, `variables.css` (design token shape that must map onto Catppuccin).

Report the recommended integration mechanism, theme-token mapping approach (zed roles → ctp colors for Latte/Mocha), and pitfalls with Tailwind v4. Capture findings with citations on a throwaway `research/catppuccin-theming` branch (no PR). Note file path and branch pointer here.
