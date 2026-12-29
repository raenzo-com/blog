# Decide content model, routes, and page inventory

Type: grilling
Status: resolved

## Question

For a fresh empty Chinese blog (空雨集 / zh-CN) using Astro content collections + MDX, decide:

- Content collection schema and frontmatter conventions (title, description, pubDate, updatedDate, tags, draft, slug, hero/image, lang, etc.).
- URL routes and IA: home, `/posts/<slug>/`, tags, archives, about, search, 404, RSS, sitemap, robots; pagination and slug rules.
- Draft/scheduled publishing behavior, timezone (`Asia/Shanghai`), and how MDX components/assets are organized.
- Which old-astro-paper features are intentionally excluded, and what minimal quality-of-life features (TOC, reading time, etc.) are in or out.

Answer becomes part of the spec; note any elements that need the visual prototype before finalizing.

## Answer

- **Content layout/collection:** folder-per-post `src/content/posts/<slug>/index.mdx` with co-located images/assets (glob collection over `**/index.mdx`); MDX only; local images referenced relatively and processed by Astro image service. No global cover/ogImage field.
- **Frontmatter schema (Lean):** `title` (string), `description` (string), `pubDate` (date), `updatedDate?` (date), `tags` (string[], default `[]`), `draft` (boolean, default `false`), optional `slug` override. No old `author`/`ogImage`/`canonicalURL`/`timezone`/`hideEditPost`/`featured` fields; author/timezone are site-level config (`Asia/Shanghai`). Invalid frontmatter fails the build.
- **Slug rules:** default slug derived from post folder name (Latin lowercased kebab-case; CJK characters preserved and URL-encoded), frontmatter optional `slug` override takes precedence; collisions fail the build; validate/sanitize slug.
- **Post URL:** `/posts/<slug>/` with trailing slash (matching deployment URL shape).
- **Publishing rules:** `draft: true` excluded from production builds but visible in dev; posts with future `pubDate` excluded until publish time in `Asia/Shanghai`; no extra scheduled margin. `updatedDate` optional, shown when present.
- **Page inventory/IA:** zed-style home (`/` — latest 3 cards, categories/tags, paginated post list) + `/archives/` (grouped by year, all posts), `/tags/` index, `/tags/<tag>/` (all posts for tag, chronological), `/search/`, `/about/` (`src/pages/about.mdx` with page layout, not in posts collection), `/posts/<slug>/`, 404 page, `/rss.xml`, `/sitemap-index.xml`, `/robots.txt`. No dedicated `/posts/` index. Home paginated at 10 posts per page (`/page/2/`…); archives/tag pages not paginated.
- **Tags:** optional (default `[]`); no fallback `others` tag. Tag slug normalization: retain display text, Latin chars lowercased kebab-case, CJK preserved (URL-encoded); case/whitespace variants collapse to one tag; only used tags appear in index.
- **Article QoL (all four in scope):** TOC from MDX headings (desktop two-column/rail, collapsible mobile), prev/next chronological navigation, reading-time estimate (CJK-aware word/char count), related posts by shared tags (hidden when none). Layout treatment validated in prototype ticket 13.
- **RSS/sitemap/robots:** RSS emits description excerpt only (not full content), with title/link/pubDate/tags; sitemap includes all public routes; robots allows crawling and points to sitemap. Public filtering utility (draft/future) shared by pages, RSS, sitemap, search.
- **Still for prototype/fog:** code highlighting theme, footnotes/image presentation details, callouts/custom MDX component conventions, exact homepage visual composition.
