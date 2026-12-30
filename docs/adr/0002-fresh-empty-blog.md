# Rebuild as a fresh empty blog without migrating old content

Rather than porting `/root/clone/astro-v6-blog`, the new blog starts empty with only the essentials (MDX posts, tags, archives, search, RSS/sitemap/robots, Latte/Mocha theme) and reuses only the existing identity (`raenzo.com`, Ryan Valor, `zh-CN`), subsequently rebranded to RaeN 0L with the brand kit in `docs/brand/`. Old posts, assets, URLs, comments, page views, share links, PagesCMS edit links, dynamic OG images and bilingual features stay on the old site; this is a clean rebuild with no legacy redirects or migration tooling.

## Considered Options

- Migrating all posts and preserving old URLs with redirects — higher content safety, but drags astro-paper-v6 structure and legacy concerns into the new repo.
- Migrating selected posts later manually — remains possible outside this effort, but not a v1 requirement.

## Consequences

- No `_redirects` file or old-URL compatibility layer; old content can be moved deliberately after the new site is live if desired.
- Feature scope is bounded to the essentials, keeping JS and deployment surface small.
