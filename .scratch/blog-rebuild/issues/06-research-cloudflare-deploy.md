# Research Cloudflare deployment and old blog pipeline

Type: research
Status: open

## Question

What Cloudflare deployment topology and CI pipeline fit a static Astro blog with bun, following the old blog but simplified where sensible?

Investigate primary sources:
- `/root/clone/astro-v6-blog`: `wrangler` config, `package.json` deploy/release/upload scripts, R2 asset split (`upload:assets`, `upload:pagefind`), Dockerfile/docker-compose, any CI config, domain/headers/redirects setup.
- Current Cloudflare docs (Workers static assets vs Pages, wrangler versions/config) for deploying an Astro static build; compatibility with `astro build` + Pagefind output; R2 custom domain/asset routing trade-offs.
- GitHub Actions or Cloudflare Workers Builds for CI; bun support; preview deploys.
- What parts of the old pipeline are obsolete or unnecessary for a fresh blog with no old-asset bulk.

Capture findings with citations and a recommended topology comparison on a throwaway `research/cloudflare-deploy` branch (no PR). Note file path and branch pointer here.
