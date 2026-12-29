# Decide Cloudflare deployment topology and CI

Type: grilling
Status: open
Blocked by: 06

## Question

Given the Cloudflare research, decide how `/root/clone/blog` is deployed and verified:

- Workers static assets vs Pages vs other wrangler-based setup; single deployment vs R2 asset split.
- Build command/scripts for bun + Astro + Pagefind; environment variables and domain/redirect config.
- CI provider/workflow, preview deployments, and post-deploy verification.
- What secrets/accounts the human must provision (HITL checklist if needed).
