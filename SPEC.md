# RaeN 0L Blog — Build Specification (v1)

Status: build-ready
Date: 2026-12-29
Repo: `/root/clone/blog`
Identity: RaeN 0L (Unit 0L) · `https://www.raenzo.com/` · author Ryan Valor · `zh-CN` · `Asia/Shanghai`

This spec turns the wayfinder decisions in `.scratch/blog-rebuild/` into a buildable plan. Every locked decision is recorded here; rationale and trade-offs live in `docs/adr/`. The validated throwaway UI prototype lives on branch `prototype/pages` at `prototype/` (commit `e75b89b`) and is a reference, not production code to merge.

---

## 1. Goals and scope (v1)

Build a fresh, empty personal blog with:

- MDX posts, tags, archives, search, RSS/sitemap/robots, Latte/Mocha theme.
- Catppuccin Latte (light) / Mocha (dark) with system-following default and persisted manual toggle, no first-paint flash.
- Zed.dev/blog-inspired editorial shell/layout, ixiaocai-derived fonts, Heti Chinese article typography, Pele Mermaid diagrams, Pagefind search.
- Static Astro build deployed to a single Cloudflare Workers Static Assets Worker with GitHub Actions CI.

**Explicit non-goals / out of scope**

- Migrating old posts, assets, or URLs/redirects from `/root/clone/astro-v6-blog`; no `_redirects`.
- Giscus comments, page-view counts, share links, PagesCMS edit links, dynamic OG images.
- Bilingual/i18n content or UI.
- Reusing astro-paper-v6 architecture or extras.
- R2 asset split, Cloudflare Pages, Docker deploy for v1. Revisit R2 only if Workers limits bite (20,000 files or a 25 MiB asset).
- Strict CSP in v1 (Pagefind needs extra directives when added).
- Callout/custom MDX widget library, standalone diagram pages/gallery, related/featured flags, cover images, tag filter facets.

---

## 2. Stack and toolchain

### 2.1 Runtime, package manager, versions

- **Node 26** (target local `v26.14.0`; Astro requires `>=22.23.4`), **npm only**. No bun. Pin via `.nvmrc` (`26`) and `package.json` `engines.node`; CI uses `actions/setup-node` with Node 26 and npm cache.
- Dependency versions use caret ranges pinned to the verified latest versions and a committed `package-lock.json`; CI uses `npm ci`.
- Verified platform versions (2026-12-29): Astro `7.5.4`, `@astrojs/mdx` `8.2.1`, `@astrojs/react` `7.1.11`, React/ReactDOM `19.3.1`, `@astrojs/rss` `4.0.20`, `@astrojs/sitemap` `3.7.8`, `@astrojs/markdown-satteri` `0.5.1`, `satteri` `0.11.7`, `tailwindcss` / `@tailwindcss/vite` `4.3.5`, `@catppuccin/tailwindcss` `1.0.0`, `tailwindcss-heti` `0.1.0`, `pele` `1.13.0`, `hast-util-from-html` `2.1.0`, `pagefind` `1.6.0`, `@astrojs/check` `0.9.12`, `typescript` `~6.0.3`, `wrangler` `^4.177.0`, shadcn CLI `4.24.1`, `lucide-react` latest compatible with React 19.
- Do **not** install `@astrojs/tailwind`, `@tailwindcss/typography`, `@pagefind/default-ui`, `@pagefind/component-ui`, `@astrojs/cloudflare`, or `@astrojs/markdown-remark` for v1.

### 2.2 Dependency manifest

Core `package.json` (shadcn init adds its own deps afterwards):

```json
{
  "name": "raen-0l-blog",
  "private": true,
  "type": "module",
  "engines": { "node": ">=26" },
  "scripts": {
    "dev": "astro dev",
    "build": "astro build && pagefind --site dist",
    "preview": "astro preview",
    "check": "astro check",
    "lint": "eslint .",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "vitest run",
    "test:e2e": "playwright test",
    "deploy:preview": "wrangler versions upload",
    "deploy": "wrangler deploy"
  },
  "dependencies": {
    "@astrojs/markdown-satteri": "^0.5.1",
    "@astrojs/mdx": "^8.2.1",
    "@astrojs/react": "^7.1.11",
    "@astrojs/rss": "^4.0.20",
    "@astrojs/sitemap": "^3.7.8",
    "@catppuccin/tailwindcss": "^1.0.0",
    "@tailwindcss/vite": "^4.3.5",
    "astro": "^7.5.4",
    "hast-util-from-html": "^2.0.3",
    "lucide-react": "^0.511.0",
    "pele": "^1.13.0",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "satteri": "^0.11.7",
    "tailwindcss": "^4.3.5",
    "tailwindcss-heti": "^0.1.0"
  },
  "devDependencies": {
    "@astrojs/check": "^0.9.12",
    "@eslint/js": "^10.0.1",
    "@playwright/test": "^1.66.1",
    "@types/react": "^19.3.4",
    "@types/react-dom": "^19.3.0",
    "eslint": "^10.17.0",
    "eslint-plugin-astro": "^3.2.3",
    "pagefind": "^1.6.0",
    "prettier": "^3.10.3",
    "prettier-plugin-astro": "^1.1.2",
    "prettier-plugin-tailwindcss": "^0.8.1",
    "typescript": "~6.0.3",
    "typescript-eslint": "^8.79.0",
    "vitest": "^5.1.2",
    "wrangler": "^4.177.0"
  }
}
```

- shadcn CLI (`bun`/`npx shadcn@latest init` → use npm: `npx shadcn@4.24.1 init`) adds Base UI deps such as `@base-ui/react`, `cn`, `class-variance-authority`, `tw-animate-css`, and devDependency `shadcn` (for `shadcn/tailwind.css`). Pin what it installs with the lockfile.
- Add `.nvmrc`, `.gitignore` (`node_modules/`, `dist/`, `.astro/`, `test-results/`, `playwright-report/`, `.env*`), `.prettierrc` with `prettier-plugin-astro` + `prettier-plugin-tailwindcss`, and ESLint flat config with `eslint-plugin-astro` + typescript-eslint.

### 2.3 Astro configuration

`astro.config.mjs`:

```js
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { satteri } from "@astrojs/markdown-satteri";
import tailwindcss from "@tailwindcss/vite";
import { createPeleMermaidPlugin } from "./src/lib/satteri-pele-mermaid";

export default defineConfig({
  site: "https://www.raenzo.com/",
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [mdx(), react(), sitemap()],
  vite: { plugins: [tailwindcss()] },
  markdown: {
    syntaxHighlight: { type: "shiki", excludeLangs: ["mermaid"] },
    shikiConfig: {
      themes: { light: "catppuccin-latte", dark: "catppuccin-mocha" },
      defaultColor: false,
      wrap: false,
    },
    processor: satteri({ hastPlugins: [createPeleMermaidPlugin()] }),
  },
});
```

- No Cloudflare adapter (static output), no `@astrojs/tailwind`, no `unified()` processor.
- `tsconfig.json` extends `astro/tsconfigs/strict`, sets `jsx: "react-jsx"`, `jsxImportSource: "react"`, `baseUrl: "."`, and `paths: { "@/*": ["./src/*"] }`.
- shadcn `components.json`: `tailwind.config: ""`, `tailwind.css: "src/styles/global.css"`, `rsc: false`, aliases `components: "@/components"`, `utils: "@/lib/utils"`, `ui: "@/components/ui"`, `lib: "@/lib"`, `hooks: "@/hooks"`, style `new-york`, Base UI primitives.
- `PUBLIC_COMMIT_ID`: inject short git SHA via Vite `define`/`import.meta.env` at build time (`dev` fallback locally). Optional display in footer/meta.

### 2.4 Repo layout

```
.astro/ dist/ node_modules/
.nvmrc .gitignore astro.config.mjs components.json eslint.config.js package.json
prettier.config.mjs tsconfig.json vitest.config.ts playwright.config.ts
wrangler.jsonc SPEC.md GLOSSARY.md
docs/adr/
docs/brand/   # brand record + source SVGs/PNGs (favicon, OG, avatars)
public/
  favicon.svg
  og.png
  avatar.png
  avatar-illustrated.png
  _headers
  assets/fonts/{NOTO,LICENSES.md,...}   # cn-font-split shards + licences
src/
  components/        # Header, Footer, PostCard, PostRow, TableOfContents, ...
  content.config.ts
  content/posts/<slug>/index.mdx
  layouts/{BaseLayout,PostLayout,PageLayout}.astro
  lib/{posts.ts,fonts.ts,satteri-pele-mermaid.ts,...}
  pages/
    index.astro
    page/[page].astro
    posts/[slug]/index.astro
    archives.astro
    tags/index.astro
    tags/[tag].astro
    search.astro
    about.mdx
    404.astro
    rss.xml.ts
    robots.txt.ts
  styles/global.css
tests/
  unit/*.test.ts
  e2e/*.spec.ts
```

---

## 3. Content model and publishing

### 3.1 Collection

- One folder per post: `src/content/posts/<slug>/index.mdx`; post images/assets live alongside `index.mdx` and are referenced relatively (Astro image service processes them).
- Astro content collection `posts` uses `glob({ pattern: "**/index.mdx", base: "./src/content/posts" })`.
- Frontmatter Zod schema (lean):

```ts
{
  title: string,                 // non-empty
  description: string,           // non-empty; excerpt + meta description
  pubDate: Date,                 // required
  updatedDate?: Date,            // optional
  tags: string[],                // optional, default [] ; trimmed, non-empty strings
  draft: boolean,                // default false
  slug?: string                  // optional override
}
```

- No author/ogImage/canonicalURL/timezone/hideEditPost/featured/cover fields. Author, site URL, language, timezone are site constants.

### 3.2 Slugs, URLs, tags

- Default slug comes from the post folder name; optional frontmatter `slug` overrides. Normalize: trim, remove `/index.mdx?` suffix/slashes, whitespace → `-`, lowercase Latin letters, preserve CJK (URL-encoded in URLs). Duplicate normalized slugs fail the build.
- Post route: `/posts/<slug>/` (trailing slash, canonical).
- Tags: optional; no fallback tag. Tag display label is the first-seen trimmed original; tag slug normalizes whitespace to `-` and lowercases Latin, preserves CJK; case/whitespace variants collapse to one tag; only tags used by visible posts appear.
- Post visibility utility: `draft: true` is hidden in production builds but visible in dev; `pubDate` in the future is hidden in production until that instant in `Asia/Shanghai`. Hidden posts are excluded from all pages, RSS, sitemap and Search. `updatedDate` is optional and rendered when present.

### 3.3 Derived article data

- **Reading time**: strip code fences, inline code, images, link URLs, HTML/import/export lines; count CJK chars and Latin words; `minutes = max(1, ceil(cjkChars/320 + latinWords/200))`. Display minutes plus CJK/word count as in prototype.
- **Related posts**: other visible posts sharing at least one normalized tag, sorted by shared-tag count desc then `pubDate` desc, limit 3; hide section when none.
- **Prev/next**: chronological neighbors in visible posts sorted `pubDate` desc; prev = older, next = newer; hide missing.
- **Home latest**: first 3 visible posts by `pubDate` desc; card 1 gets `最新` badge; date + reading time + serif title + 2-line excerpt + tag chips.

---

## 4. Routes and page inventory

All canonical URLs use trailing slash. All routes use the Zed-style shell.

| Route | Purpose / composition |
| --- | --- |
| `/` | Homepage: centered compact hero (`RaeN 0L` + brand tagline + description), Latest section (3 text cards), browse section with sticky tags sidebar (desktop) / horizontal scroll (mobile) + 4-column post rows, 10 posts/page, pagination. |
| `/page/[page]/` | Homepage pages 2..N (10/page); page 1 canonical at `/`. |
| `/posts/<slug>/` | Article page: back link, title/meta (`发布`, optional `更新`, reading time), tags, sticky top TOC with article reading progress ring and floating dropdown (`< xl`), desktop sticky right TOC rail with sliding accent indicator (`>= xl`), article prose (`#article-body`, `heti`), code blocks, Mermaid figures, figures/figcaptions/footnotes, prev/next cards, related posts; `data-pagefind-body` on article body. |
| `/archives/` | All visible posts grouped by year (descending), title/date list, archive-style compact layout. |
| `/tags/` | Tag index: list/grid of tags with article counts sorted count desc then name (`zh-CN` locale compare). |
| `/tags/[tag]/` | Posts for one normalized tag, chronological desc; tag label heading. |
| `/search/` | Full custom Pagefind search UI inline; `noindex`; excluded from sitemap; dev notice when index unavailable. |
| `/about/` | `src/pages/about.mdx` rendered with page/article prose layout (same typography, no post metadata/prev-next; not in posts collection). |
| `src/pages/404.astro` → `dist/404.html` | Static 404 page with link home (`not_found_handling: "404-page"`); excluded from sitemap. |
| `/rss.xml` | RSS feed, description excerpts only. |
| `/sitemap-index.xml` | Astro sitemap index; includes all public routes except 404 and `/search/`. |
| `/robots.txt` | Allow all; reference sitemap URL. |

- No dedicated `/posts/` list index; homepage owns the list.
- Home pagination: 10 posts per page; archives and tag detail pages are not paginated.
- Search entry exists in header on every page (icon button `搜索文章` + `⌘K`/`Ctrl+K` keycap) plus `/search/` page.

---

## 5. Visual system and theming

### 5.1 Shell / layout (from prototype)

- Symmetrical CSS grid shell: single column mobile; `minmax(24px, 1fr) minmax(0, 1120px) minmax(24px, 1fr)` at `md`; `minmax(40px, 1fr) minmax(0, 1120px) minmax(40px, 1fr)` at `lg+`. Header, main container and footer rails align at 1120px max; outer rails carry subtle blueprint grid pattern; 6px corner diamond nodes at header/divider intersections; 14px section dividers; zero horizontal overflow at 1440, 1024, 375.
- Sticky header height `57px`, border-bottom hairline, blurred background; left brand mark (`0L` tile + `RaeN` serif + `0L` mono accent) + primary nav (首页/归档/标签/关于); right search trigger, 3-state theme switcher, mobile hamburger/drawer.
- Footer: quiet unified surface (no bright Zed marketing band): brand/description/copyright `© 2026 Ryan Valor · raenzo.com`, nav links, typography/color stack list; hairline top border; aligns to same container.
- Card/row styling: 4px radius cards/buttons/code/figures; 2px radius badges/tags/keycaps; 1px hairlines; blueprint offset shadow only on code blocks/list hovers/dialog (`6px 6px 0` Latte blue 8%, `5px 5px 0` Mocha crust 55%); subtle bottom inset highlight on cards; no large soft shadows, no gradients.
- Accent: brand green (`--brand-accent`, Latte `#2b742d` / Mocha `#a6e3a1`) is the primary chromatic accent for headings/links/primary/interactive emphasis, with brand lavender (`--brand-lavender`, Latte `#5457b8` / Mocha `#b4befe`) reserved for brand-detail surfaces such as the footer domain and mark ticks.

### 5.2 Catppuccin tokens and theme state (critical)

`src/styles/global.css` starts:

```css
@import "tailwindcss";
@import "@catppuccin/tailwindcss/mocha.css";

@custom-variant dark {
  &:where(.mocha, .mocha *) { @slot; }
  @media (prefers-color-scheme: dark) {
    &:where(:not(.latte, .latte *)) { @slot; }
  }
}

@plugin "tailwindcss-heti" { fonts: false; }
```

- Map Zed roles + shadcn semantic tokens → `--catppuccin-color-*` in one `@theme inline` block (do not introduce an alias layer that freezes to `:root`): background `base`, foreground `text`, body `subtext1`, card/popover `mantle`, primary/accent/ring brand green via `--brand-accent`, muted `surface0`/`subtext0`, border `surface0`, border-strong `surface1`, input `overlay0`, destructive `red`, code-bg `mantle`.
- Define Latte/Mocha surface/shadow/hairline custom properties (`--sh-alt`, `--card-inset`, `--rail-grid-color`, `--code-surface`, `--card-surface`, `--hairline`, `--hairline-strong`, `--code-border`, `--inline-code-bg`). Mocha unifies header/rails/main/footer on `base` `#1e1e2e`; use `mantle` `#181825` (not crust `#11111b`) for code/Mermaid stages; neutral surfaces for dark rails/hairlines/shadows so brand green stays a typography/interactive accent.
- **Theme state model** (supersedes initial research note because of upstream `@catppuccin/tailwindcss@1.0.0` bug #37):
  - `localStorage.theme` is three-state: absent = `system`, `"latte"`, or `"mocha"`.
  - A render-blocking `is:inline` script in `<head>` resolves the effective flavour (system uses `matchMedia("(prefers-color-scheme: dark)")`) and **always** adds either `.latte` or `.mocha` to `<html>`, setting `data-theme` (`system|latte|mocha`) and `data-flavour` (`latte|mocha`). Never rely on "no class = system"; the plugin's built-in `@variant dark` compiles to an inert selector when a custom `dark` variant is defined.
  - A `matchMedia` listener updates the class live only while preference is `system`, never overwriting `localStorage.theme`. Persist manual choice on theme buttons; provide 3 buttons (system/latte/mocha) with `aria-pressed`.
  - `astro:before-swap` handler re-applies theme to incoming document if view transitions/ClientRouter are ever enabled.
  - Provide a no-JS `@media (prefers-color-scheme: dark)` fallback for `:root:not(.latte):not(.mocha)` mapping Catppuccin vars to Mocha.
  - Set `color-scheme` per flavour, `background-color` on `html` and `body`, and dynamic `<meta name="theme-color">` (`#eff1f5` Latte / `#1e1e2e` Mocha); guard `localStorage` access with try/catch.
- `@catppuccin/tailwindcss` class blocks must remain later/equal specificity so `.latte`/`.mocha` win; do not rely on plugin's dark media path.
- Shiki code blocks use dual themes `catppuccin-latte` / `catppuccin-mocha` with `defaultColor: false` and CSS synced to resolved `.latte`/`.mocha` class.

### 5.3 Typography

- Font tokens in `@theme`: `--font-sans` (system sans: SF Pro/Segoe UI/Roboto + PingFang SC/Noto Sans SC/Microsoft YaHei), `--font-serif` (Noto Serif SC + Songti/SimSun fallbacks), `--font-mono` (Maple Mono Normal NF CN + JetBrains Mono/Consolas fallbacks), `--font-lxgw` (LXGW WenKai GB + Kaiti/PingFang fallbacks), plus `--font-sans-no-emoji` if needed. Body/UI uses system sans only (no network sans).
- Self-host three cn-font-split font sets (OFL licenses retained in `public/assets/fonts/`): Noto Serif SC variable 200–900, Maple Mono Normal NF CN 400, LXGW WenKai GB 400 (~16 MB, 218 woff2 shards as prototype).
- Load non-blocking: stylesheets with `media="print" onload="this.media='all'"` + `<noscript>` fallback; every face `font-display: swap`; `unicode-range` shards kept. Preload critical Noto Serif SC heading shards via `<link rel="preload" as="font" crossorigin>`. Target CLS < 0.1 (prototype measured ~0.00005 home / ~0.00014 article).
- Heti: npm dependency `tailwindcss-heti@^0.1.0` with `fonts: false`; apply `.heti` to article prose container only (`#article-body`), not site chrome. Override via plugin config/custom CSS:
  - body 16px / line-height 1.72; justified for zh-CN > 480px, left-aligned ≤480px; 42em (~672px) measure controlled by page column, Heti `max-width: none`.
  - Headings: Noto Serif SC weight 600, accent/contrast colors; article H1 32px/40px, H2 25.6px/33.28px + 1px hairline bottom + hover `#` anchor, H3 19px; `letter-spacing: +0.01em` for CJK headings; hero title 28px.
  - Blockquotes: LXGW WenKai GB, 2px left accent-tinted border, transparent background (no grey box). Figcaptions: LXGW WenKai GB 13.5px. Inline code: Maple Mono 14px, single spacing (`margin-inline: 0.15em`, `padding: 0.12em 0.36em`), blue ~11% wash. Code blocks: Maple Mono 13.5px, mantle/`--code-surface`, blueprint shadow, copy button.
  - `<q>` uses simplified Chinese preset `“”‘’` (GB/T 15834-2011).
  - Footnotes: GFM footnotes supported; exclude `footnote-label` from TOC and localize label to `脚注`.
  - Heti hardcoded neutrals (quote/pre/table/mark/sup) must be overridden with Catppuccin tokens; never apply `@tailwindcss/typography` `.prose` on top of `.heti`.
- `autoSpacing()` from `tailwindcss-heti/addon`: load/run on article pages only after render and on `astro:page-load`; guard idempotency (`data-heti-spaced`) and skip `.not-heti`/code/Mermaid; 0 mutations inside code/Mermaid.
- Scope note: link underline accent, blockquote left border, inline code blue wash follow zed-style overrides; exact focus/hover polish should follow prototype values.

---

## 6. Mermaid diagrams (Pele)

- Implement `src/lib/satteri-pele-mermaid.ts` as a Sätteri `hastPlugins` entry. Exclude `mermaid` from Shiki so fences reach the plugin as `<pre><code class="language-mermaid">`.
- For each fenced ```mermaid block: extract source, call Pele `render(source, options)` synchronously at build time (`pele@1.13.0`, no DOM), convert SVG to HAST via `hast-util-from-html`, replace fence with a `<figure class="mermaid-figure not-heti">` containing:
  - `.mermaid-stage` with inline SVG;
  - `.mermaid-meta-bar` with diagram type/size label and a `<details class="mermaid-source">` whose escaped `<pre><code>` holds the original Mermaid source.
- Options: `maxWidth: 672`, site sans/mono font families, fixed deterministic `now` for Gantt reproducibility, links/images disabled; deterministic unique `idPrefix` per diagram (`m-<ordinal>-<fnv1aHex(filePath:ordinal:source)>`) satisfying Pele ID rules and accessibility IDs.
- Errors: catch `PeleError` and fail the build with file path, source line, error code/message/snippet; never inject raw error HTML; never silently emit a broken diagram.
- Authoring: standard fenced ` ```mermaid ` only; use Mermaid `accTitle`/`accDescr` for accessible title/description; figure gets `aria-label`, wrapper `<figure>`; preserve generated `<title>`/`<desc>` and `aria-labelledby`/`aria-describedby`. No custom `<Mermaid>` component, no standalone diagram pages/gallery/export in v1.
- Palette: Catppuccin blue accent + 8-color accent series mapped to `--pele-*` CSS vars (bg base, fg text, muted subtext0, line overlay2, surface surface0, surface-alt surface1, border overlay1, accent blue, critical/error red, constant fg-on-light `#4c4f69` / fg-on-dark `#eff1f5`, fonts site vars, 4px radius, series blue/mauve/peach/green/sapphire/pink/yellow/teal in Latte/Mocha). Theme switch swaps CSS variables only, zero SVG re-render. Source-defined colors via style/themeVariables are fixed and not theme-aware; prefer `var(--pele-accent)` etc.
- Wide-diagram zoom (prototype verdict): static SVG default ships 0 KB diagram JS. Detect shrunk diagrams (`naturalWidth` vs rendered width < 90%) and show a zoom button only then; clicking lazily imports `enableZoom` from `pele/core` (~7.9 KB raw / ~3 KB gzip) to mount zoom/pan controls. Never fetch zoom for normal diagrams or on initial page load. Verify sequence/vertical diagrams at 100% and wide flowchart LR shrink behavior in tests.

---

## 7. Search and discovery

- **Pagefind `1.6.0`** runs post-build: `astro build && pagefind --site dist`; npm package resolves `pagefind_extended` for Chinese segmentation; `<html lang="zh-CN">`. Output `dist/pagefind/` must stay in the deploy bundle. Dev mode has no index: show a clear "先构建站点" notice in search UI instead of erroring.
- **Index scope**: posts only. Put `data-pagefind-body` on post article body; exclude nav/footer/related chrome (`data-pagefind-ignore` where needed); list/tag/archive/about/search pages omitted. Pagefind metadata: title, description, date, tags.
- **Custom UI** using Pagefind JS API (`await import("/pagefind/pagefind.js")`), not Pagefind Component/Default UI:
  - Header trigger styled after zed.dev top-right search button: search icon + `搜索文章` label + `⌘K` kbd on `sm+`; `aria-label` includes shortcut.
  - Clicking trigger or `⌘K`/`Ctrl+K` opens an accessible modal search dialog (native `<dialog>` or equivalent focus-trapped dialog); prevent hijack while typing in inputs/textarea/contenteditable; Esc closes and returns focus; include loading/empty/error/no-index states; debounced queries; arrow/Enter keyboard navigation; ARIA combobox/listbox semantics; highlighted excerpts from Pagefind are safe HTML.
  - `/search/` page hosts the same custom search inline; `noindex` meta and excluded from sitemap.
  - **Lazy loading**: only a small global header script (shortcut + dialog open/close) ships on every page; Pagefind JS/WASM is imported only on first search open or `/search/` visit. Homepage/article initial load ships 0 Pagefind JS.
  - Results show title, highlighted excerpt, publish date, tags; no tag facets/sorting in v1.
- `/tags/` list/grid with tag + post count sorted count desc then name; `/tags/<tag>/` chronological desc. `/archives/` grouped by year descending.
- **RSS**: site title/description/link/language `zh-CN`/author; items title, description excerpt only (not full content), link, pubDate, categories = tags.
- **Sitemap**: all public routes except 404 and `/search/`; excludes hidden drafts/future posts. **robots.txt**: allow all + absolute sitemap URL.

---

## 8. Deployment and CI

### 8.1 Cloudflare Workers Static Assets

`wrangler.jsonc`:

```jsonc
{
  "name": "raenzo-blog",
  "compatibility_date": "<current date at implementation>",
  "assets": {
    "directory": "./dist/",
    "html_handling": "force-trailing-slash",
    "not_found_handling": "404-page"
  },
  "routes": [{ "pattern": "www.raenzo.com", "custom_domain": true }],
  "workers_dev": false,
  "preview_urls": true
}
```

- Single deployable unit: `dist/` includes HTML, `_astro/`, `pagefind/`, `_headers`; one Worker version manifest gives atomic deploy/rollback. No R2, no Pages, no Docker, no `_redirects`.
- `www.raenzo.com` is canonical Custom Domain; apex `raenzo.com` gets a Cloudflare zone 301 Redirect Rule to `www.raenzo.com` (outside repo). Zone `raenzo.com` is in the same Cloudflare account with Cloudflare-managed DNS.
- `workers_dev: false` disables the production workers.dev route; `preview_urls: true` explicitly enables PR Version URLs (`<version>-raenzo-blog.<subdomain>.workers.dev`).
- `public/_headers`:
  - `/*` (HTML routes & feeds): `Cache-Control: public, max-age=300, stale-while-revalidate=86400`
  - `/avatar.png`, `/favicon.svg`, `/og.png`: `! Cache-Control` + `Cache-Control: public, max-age=86400, stale-while-revalidate=604800`
  - `/_astro/*`, `/assets/fonts/*`, `/pagefind/fragment/*`, `/pagefind/index/*`: `! Cache-Control` + `Cache-Control: public, max-age=31536000, immutable`
  - `/pagefind/pagefind-entry.json`, `/pagefind/pagefind.js`, `/pagefind/pagefind-worker.js`: `! Cache-Control` + `Cache-Control: public, max-age=300, must-revalidate`
  - baseline security headers: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` minimal.
  - No strict CSP in v1; when added later, Pagefind needs `'wasm-unsafe-eval'` and `worker-src 'self' blob:`. Keep `_headers` ordering/duplicate-header rules in mind.

### 8.2 CI — GitHub Actions

- Workflow in `.github/workflows/ci.yml` with Node 26 (`actions/setup-node` + npm cache) and `npm ci`.
- PR job: `lint`, `format:check`, `check` (`astro check`), `test` (Vitest), `build` (includes Pagefind), `test:e2e` (Playwright against built preview), and preview deploy via `wrangler versions upload` (Version URL; requires wrangler >=4.135, satisfied by ^4.177.0).
- Main branch: same checks then `cloudflare/wrangler-action@v4` `wrangler deploy`. Use `actions/checkout` with enough history (`fetch-depth: 0` or sufficient) for `git rev-parse --short HEAD` used by `PUBLIC_COMMIT_ID`; inject via build env.
- Secrets: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` (Edit Cloudflare Workers template scoped to the account).
- Optional local verification: `npm run build && npm run preview`, `wrangler deploy --dry-run`.

### 8.3 Human provisioning / cutover checklist

1. Confirm Cloudflare account ID, zone `raenzo.com` ownership and Cloudflare-managed DNS.
2. Create API token from Edit Cloudflare Workers template scoped to the account.
3. Push repo to GitHub; add the two Actions secrets; enable Actions.
4. First deploy creates Worker `raenzo-blog`; attach `www.raenzo.com` Custom Domain; add apex→www 301 Redirect Rule.
5. Confirm PR Version URL preview works with `preview_urls: true`.
6. At cutover: remove `www.raenzo.com` Custom Domain from old `astro-paper` Worker, disable old repo deployment, deploy new Worker, verify TLS/redirects/RSS/sitemap/search index.
7. Add `www.raenzo.com`/`raenzo.com` domain DNS records are managed by Cloudflare; no `assets.raenzo.com` R2 routing needed.

---

## 9. Quality gates and acceptance criteria

### 9.1 Autogenerated checks

- `npm run check`: 0 errors; treat hints as fix-worthy (prototype had 1 hint for inline `onload`).
- `npm run lint`, `npm run format:check`, `npm run build` (including Pagefind), `npm run test`, `npm run test:e2e`.

### 9.2 Unit tests (Vitest)

- Slug normalization (Latin lowercase/kebab, whitespace, CJK preservation, `/index.mdx` stripping, frontmatter override, collision detection).
- Tag normalization/collection counts/sorting/duplicate collapse; visibility filtering (`draft`, future `pubDate`, dev vs prod); sorting; reading time CJK+Latin; related posts ranking/limit/empty; prev/next boundary.
- RSS/sitemap/robots data filtering (no drafts/future/search/404).
- Date formatting in `Asia/Shanghai`.

### 9.3 E2E smoke tests (Playwright, built/preview site)

- Routes `/`, `/posts/<slug>/`, `/archives/`, `/tags/`, `/tags/<tag>/`, `/search/`, `/about/`, `/rss.xml`, `/sitemap-index.xml`, `/robots.txt` return expected status/content; 404 route returns 404 page.
- Theme: system default (light and emulated dark), manual Latte/Mocha persistence across reload, no flash/console errors, `html` class always resolved `.latte`/`.mocha`; theme-color/background match.
- Search: header trigger + `⌘K`/`Ctrl+K` opens/closes dialog; Esc/focus return; query returns indexed post result with title/excerpt/date/tags; `/search/` inline search works; no Pagefind network request before first open on homepage/article.
- Mermaid: inline SVG in post HTML; source `<details>` present; wide diagram shows zoom button and loads zoom only on click; narrow diagram has no zoom trigger; theme switch changes CSS vars without re-rendering SVG.
- Article QoL: TOC links/scroll spy with sliding desktop indicator (`>= xl`), sticky top TOC bar with `#article-body` progress ring and floating dropdown (`< xl`), prev/next links, related posts, code copy, Heti spacing applied and skipped inside code/Mermaid; footnotes link/label.
- Responsive: 1440/1024/375 no horizontal overflow; mobile nav drawer opens/closes; header/search/theme controls usable.
- Accessibility basics: single H1 per page, landmarks, labeled controls, focus visible, keyboard operable modals/TOC.

### 9.4 Performance/UX budgets

- Homepage initial page JS: 0 external bundles (tiny inline header/theme scripts allowed); no React runtime in client.
- Article initial JS: ≤ ~6 KB gzip (Heti addon + TOC observer + copy + lazy zoom trigger); lazy zoom chunk only fetched on click for wide diagrams; 0 KB React.
- Fonts: async CSS + swap + preload critical heading shards; measured CLS < 0.1 (prototype target ~0.0001); no font layout overflow on CJK/Latin.
- No horizontal overflow at 1440, 1024, 375; theme switch no FOUC.
- Lighthouse targets on key pages (mobile): Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95.

---

## 10. Implementation order (suggested)

1. Scaffold repo/config/tsconfig/scripts/deps; set up Tailwind v4 + Catppuccin theme bootstrap and base layout shell.
2. Content collection, slug/tag/visibility utilities and unit tests; routes and pages (`/`, posts, archives, tags, about, 404, RSS/sitemap/robots).
3. Typography/fonts/Heti + prose overrides; article layout QoL (TOC, reading time, prev/next, related).
4. Pele Sätteri plugin + Mermaid styling/wide zoom + code highlight/copy.
5. Pagefind build integration + custom search modal/`/search/`.
6. `_headers`, `wrangler.jsonc`, GitHub Actions CI/preview/deploy; run Playwright smoke and harden accessibility/performance.

---

## 11. Decision index

Wayfinder map/tickets: `.scratch/blog-rebuild/map.md` and `issues/01`–`13` (research findings on branches `research/*`; validated prototype on branch `prototype/pages` at `prototype/`). ADRs in `docs/adr/`:

- `0001-node-npm-no-bun.md`
- `0002-fresh-empty-blog.md`
- `0003-astro-static-satteri.md`
- `0004-catppuccin-theme-state.md`
- `0005-typography-heti-fonts.md`
- `0006-build-time-pele-mermaid.md`
- `0007-pagefind-custom-search.md`
- `0008-single-workers-static-deploy.md`
- `0009-content-model-and-routes.md`
- `0010-minimal-islands-shadcn.md`
