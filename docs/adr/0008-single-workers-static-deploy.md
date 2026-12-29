# Deploy a single Cloudflare Workers Static Assets bundle without an R2 split

v1 deploys the entire `dist/` (HTML, `_astro`, `pagefind`, `_headers`) as one **Cloudflare Workers Static Assets** Worker named `raenzo-blog` via `wrangler deploy`, giving atomic versioned rollback with no R2 bucket, no Pages, and no Docker. `www.raenzo.com` is the canonical Custom Domain; apex redirects to `www` via a zone Redirect Rule; `workers_dev` is disabled while `preview_urls: true` keeps PR Version URLs working. GitHub Actions (Node 26, `npm ci`, checks/tests/build, PR preview via `wrangler versions upload`, main `wrangler deploy`) owns CI, and `public/_headers` gives immutable caching to hashed assets with basic security headers and no strict CSP in v1.

## Considered Options

- Keeping the old R2 asset split — was a workaround for Workers file-size limits; for a fresh blog it adds rclone, bucket, second hostname, cross-origin/Pagefind routing, and non-atomic deploys. Deferred until limits actually bite.
- Cloudflare Pages — Cloudflare now guides new static sites to Workers, and Pages has fewer capabilities/build allowances.
- Cloudflare Workers Builds — no secrets in GitHub, but CI settings live outside the repo and previews still need config.

## Consequences

- Two GitHub Actions secrets (`CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`) and one-time human provisioning of Custom Domain + apex Redirect Rule + old `astro-paper` cutover.
- Revisit R2 split only if file count nears 20,000 or an asset exceeds 25 MiB; strict CSP is deferred.
