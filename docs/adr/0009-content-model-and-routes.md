# Use folder-per-post MDX content with lean frontmatter and `/posts/<slug>/` URLs

Posts live as `src/content/posts/<slug>/index.mdx` with co-located assets and a lean Zod schema (`title`, `description`, `pubDate`, optional `updatedDate`, `tags`, `draft`, optional `slug` override), addressed at `/posts/<slug>/` with Astro `build.format: "directory"`, `trailingSlash: "always"`, and Cloudflare `html_handling: "force-trailing-slash"`. Draft and future-dated posts are filtered out of production builds (not dev), tags are optional and normalized (Latin lowercase/kebab, CJK preserved), the homepage is the only paginated list (10/page), `/archives/`, `/tags/`, `/search/`, `/about/` (`src/pages/about.mdx`), 404, RSS (description excerpts only), sitemap and robots round out the page inventory; there is no `/posts/` index.

## Considered Options

- Flat `src/content/posts/<slug>.mdx` or flexible nested layouts — simpler glob, but separates images from posts and complicates slug/asset conventions.
- Old astro-paper frontmatter superset (`pubDatetime`/`modDatetime`/`author`/`ogImage`/`canonicalURL`/`timezone`/`hideEditPost`/`featured`) — familiar, but carries dropped features and redundant fields.
- Root-level `/<slug>/` URLs — shorter, but risks collisions with `/about/`, `/search/`, `/tags/`, etc.

## Consequences

- Content conventions must be followed from day one; slug collisions and invalid frontmatter fail the build.
- No `/posts/` index or legacy redirects; RSS items carry excerpts only, and all public filtering (draft/future) is shared across pages, RSS, sitemap, and search.
