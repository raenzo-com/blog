# Decide Cloudflare deployment topology and CI

Type: grilling
Status: resolved
Blocked by: 06

## Question

Given the Cloudflare research, decide how `/root/clone/blog` is deployed and verified:

- Workers static assets vs Pages vs other wrangler-based setup; single deployment vs R2 asset split.
- Build command/scripts for bun + Astro + Pagefind; environment variables and domain/redirect config.
- CI provider/workflow, preview deployments, and post-deploy verification.
- What secrets/accounts the human must provision (HITL checklist if needed).

## Answer

- **Topology:** v1 single **Workers Static Assets** deploy. `wrangler deploy` uploads the whole `dist/` (HTML + `_astro` + `pagefind` + `_headers`) in one Worker version manifest, giving atomic deploy/rollback. No R2 split, no Pages, no Docker. The old R2 split was a workaround for Workers file-size limits; defer it until Workers limits actually bite (file count approaching 20,000 or a file >25 MiB).
- **Worker identity:** new Worker named `raenzo-blog`; old `astro-paper` Worker keeps serving until cutover, then its `www.raenzo.com` Custom Domain is removed and old repo deploys disabled.
- **URL shape:** Astro `build.format: 'directory'`, `trailingSlash: 'always'`; Cloudflare `assets.html_handling: 'force-trailing-slash'`, `not_found_handling: '404-page'`; canonical URLs end with `/` (e.g. `/posts/slug/`). No `_redirects` (fresh blog has no legacy URLs).
- **Canonical host:** `www.raenzo.com` is the Worker Custom Domain (`routes: [{ pattern: 'www.raenzo.com', custom_domain: true }]`); apex `raenzo.com` 301-redirects to `www.raenzo.com` via a Cloudflare zone Redirect Rule. Zone `raenzo.com` is in the same Cloudflare account with Cloudflare-managed DNS.
- **workers.dev / previews:** set `workers_dev: false` for production (no public `raenzo-blog.<subdomain>.workers.dev` production route), and explicitly set `preview_urls: true` so PR Version URLs (`<version>-raenzo-blog.<subdomain>.workers.dev`) still work. Version URLs use the account's workers.dev subdomain but are independent of the production workers.dev route.
- **CI/provider:** GitHub Actions workflow in repo. Node 26 pinned (`.nvmrc` + `engines`, local v26.14.0 satisfies Astro >=22.23.4) with `actions/setup-node` + npm cache; `npm ci`; PR checks run `lint`, `format:check`, `astro check`, Vitest, build, Playwright smoke; PRs also run `wrangler versions upload` for a Version URL preview; main deploys `wrangler deploy` via `cloudflare/wrangler-action@v4`. Secrets: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` (Edit Cloudflare Workers template, scoped to the account). Wrangler pinned ^4.177.0 (>=4.135 for Version URLs).
- **Scripts:** `dev` = `astro dev`; `build` = `astro build && pagefind --site dist` (no `astro check` inside, no `cp -r pagefind public`); `preview` = `astro preview`; `check` = `astro check`; `lint`, `format`, `format:check`; `test` (Vitest), `test:e2e` (Playwright against `astro preview`/built `dist`); `deploy:preview` = `wrangler versions upload`; `deploy` = `wrangler deploy`. CI runs `astro check`/lint/format/tests as separate steps.
- **Caching/headers:** `public/_headers` sets `Cache-Control: public, max-age=31536000, immutable` for `/_astro/*` and `/pagefind/*`; HTML stays Cloudflare default `public, max-age=0, must-revalidate`. Add baseline security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`). No strict CSP in v1; when added later remember Pagefind needs `'wasm-unsafe-eval'` and `worker-src 'self' blob:`.
- **Commit stamp:** keep `PUBLIC_COMMIT_ID` injected from `git rev-parse --short HEAD` via Astro/Vite define; CI checkout must have enough history; local fallback `dev`.
- **HITL provisioning checklist:** confirm Cloudflare account ID / zone `raenzo.com` ownership; create API token from Edit Cloudflare Workers template; push repo to GitHub and add the two Actions secrets; create Worker `raenzo-blog` on first deploy; attach `www.raenzo.com` Custom Domain; add apex→www 301 Redirect Rule; verify PR Version URL previews with `preview_urls: true`; at cutover move Custom Domain from `astro-paper` and disable old deploys.
