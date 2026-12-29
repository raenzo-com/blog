# Lock stack versions and integration setup

Type: grilling
Status: resolved
Blocked by: 01, 02

## Question

Given the Astro stack research and Catppuccin theming research, lock the concrete foundation:

- Exact Astro / MDX / React / Tailwind v4 / shadcn-ui / Pagefind versions and bun scripts.
- Static output mode, tsconfig/astro config shape, Tailwind v4 CSS entry and Catppuccin flavour setup (Latte/Mocha token mapping).
- Whether shadcn/ui is used as Astro+React islands or not, and which base components are adopted now vs deferred.
- Repo tooling and quality gates (formatter/linter/typecheck, tests, commit/CI hooks) for the fresh repo.
- Any explicit non-goals or constraints from the research findings.

## Answer

- **Runtime/package manager:** Node >=22.23.4 + npm only (overrides PLAN.md's bun requirement; no bun). Commit `package-lock.json`, CI uses `npm ci`.
- **Astro:** `astro@7.5.4` static output, `site: https://www.raenzo.com/`, no Cloudflare adapter. Integrations: `@astrojs/mdx@8.2.1`, `@astrojs/react@7.1.11`, `@astrojs/rss@4.0.20`, `@astrojs/sitemap@3.7.8`. React 19 + `@astrojs/react` required by shadcn.
- **Markdown/MDX processor:** stay on Astro 7 default Sätteri; do not install `unified()`/`@astrojs/markdown-remark`, and no remark/rehype plugins from the old blog. Consequence for Mermaid is handled in ticket 08 (Sätteri `hastPlugins`, Astro/MDX component, or client mount).
- **Styles:** `tailwindcss@4.3.5` + `@tailwindcss/vite@4.3.5` via `vite.plugins` (not `@astrojs/tailwind`); Tailwind v4 CSS-first, `src/styles/global.css` imported from base layout. Catppuccin wiring follows ticket 02 research: `@catppuccin/tailwindcss@1.0.0`, import `mocha.css`, `@theme inline` mapping zed/shadcn roles → Catppuccin, two-branch custom `dark` variant, `is:inline` no-flash script + `astro:before-swap` hook, `color-scheme` + html background. **Theme-state correction from prototype ticket 13:** always resolve a `.latte` or `.mocha` class onto `<html>` in the inline script (do not rely on "no class = system"); upstream bug #37 in `@catppuccin/tailwindcss@1.0.0` makes its `@variant dark { :root }` rule inert once a custom `dark` variant exists, so system-dark must be resolved by JS (`matchMedia` listener updating only while preference is system) with a no-JS `@media` fallback; details in ticket 13.
- **shadcn/ui:** use shadcn with **Base UI** primitives (`@base-ui/react`, shadcn default) and React 19; `components.json` configured for Astro/Tailwind v4 (`tailwind.config: ""`, `tailwind.css: "src/styles/global.css"`, `rsc: false`, `@/*` alias). Hydration policy: minimal islands — only truly interactive widgets get `client:*` (e.g. search dialog, mobile nav); static cards/badges/buttons render without hydration; theme toggle uses plain Astro inline script/CSS with no React. Exact component inventory deferred to prototype/fog.
- **Dependencies:** caret ranges pinned to the verified latest versions from research, committed lockfile, CI frozen install. Add `@astrojs/check@0.9.12`, `typescript` ~6.0.3, `pagefind@1.6.0`; shadcn CLI adds its own deps (`cn`, `class-variance-authority`, `lucide-react`, `tw-animate-css`, `shadcn` CSS, `@base-ui/react`).
- **Tooling/quality gates:** Prettier + `prettier-plugin-astro` + `prettier-plugin-tailwindcss`, ESLint + `eslint-plugin-astro` + typescript-eslint, TypeScript strict config, `astro check`; scripts `dev`, `build` (`astro build && pagefind --site dist`), `preview`, `check`, `lint`, `format`.
- **Tests:** Vitest for pure logic/utilities; Playwright smoke against built/preview site for key pages, no-flash theme toggle, search, and Mermaid rendering. CI workflow provider/commands finalized in ticket 10.
- **Node tooling:** project pins Node >=22.23.4 (e.g. `.nvmrc`/engine); Astro/Vite run under Node, not bun.
