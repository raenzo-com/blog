# Research Cloudflare deployment and old blog pipeline

Type: research
Status: resolved

## Question

What Cloudflare deployment topology and CI pipeline fit a static Astro blog with bun, following the old blog but simplified where sensible?

Investigate primary sources:
- `/root/clone/astro-v6-blog`: `wrangler` config, `package.json` deploy/release/upload scripts, R2 asset split (`upload:assets`, `upload:pagefind`), Dockerfile/docker-compose, any CI config, domain/headers/redirects setup.
- Current Cloudflare docs (Workers static assets vs Pages, wrangler versions/config) for deploying an Astro static build; compatibility with `astro build` + Pagefind output; R2 custom domain/asset routing trade-offs.
- GitHub Actions or Cloudflare Workers Builds for CI; bun support; preview deploys.
- What parts of the old pipeline are obsolete or unnecessary for a fresh blog with no old-asset bulk.

Capture findings with citations and a recommended topology comparison on a throwaway `research/cloudflare-deploy` branch (no PR). Note file path and branch pointer here.

## Answer

Findings: `research/cloudflare-deploy.md` on branch `research/cloudflare-deploy` (local).

- Old blog already deploys Workers Static Assets (`wrangler.jsonc` has `assets.directory: ./dist/`, no `main`/`pages_build_output_dir`), not Pages; labels saying Pages are stale.
- R2 asset split in old blog is only half-wired (`build.assetsPrefix` rewrites Astro `_astro` assets etc.) and likely unnecessary for a fresh single-deploy blog.
- Findings compare Workers Static Assets vs Pages (Workers is Cloudflare's recommendation, Pages in maintenance), limits/billing, `assets` config keys, custom domains, Workers Builds vs GitHub Actions, build script + Pagefind + `_headers` recommendations.
- Current versions verified: wrangler 4.177.0, astro 7.5.4, pagefind 1.6.0, bun 1.5.0.
