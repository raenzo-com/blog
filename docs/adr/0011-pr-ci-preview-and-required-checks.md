# Gate main behind PR checks and use Cloudflare Worker Previews for PR deploys

Every change lands on `main` through a squash-merged PR. A ruleset on `main` requires four pull-request status checks — `lint`, `typecheck`, `unit`, and `build-e2e` — from a GitHub Actions workflow split into those four parallel jobs; `build-e2e` builds `dist/` once and uploads it as an artifact. PRs deploy to Cloudflare as a **Worker Preview** (`wrangler preview --name pr-<number>`, backed by an empty `previews: {}` block in `wrangler.jsonc`), which gives a stable per-PR Preview URL and an immutable per-commit Deployment URL. The preview job reuses the tested `dist/` artifact, probes `/`, `/search/`, and `/archives/` on the Preview URL, and keeps one sticky bot comment per PR with the links; the job is not a required check. When a PR closes or merges, a cleanup job deletes its Preview with `wrangler preview delete --name pr-<number>`. Pushes to `main` (the squash merge) rerun all four checks and only then deploy the same artifact with `wrangler deploy` to `www.raenzo.com`.

## Considered Options

- Keeping `wrangler versions upload` on PRs — it does not touch production either, but its Version URL is a per-upload hash that changes on every push, is only visible in the Actions log, and Cloudflare now recommends Worker Previews for branch/PR testing. An aliased Version URL (`--preview-alias pr-<n>`) adds a stable name but still runs against production resources and dies with version retention.
- Requiring the preview job as a merge gate — would block merging whenever Cloudflare or the external probe has a transient failure; checks alone gate correctness, and the preview job still runs after they pass so a PR's links are built from the tested artifact.
- A single required job — simpler ruleset, but lint/type/unit/e2e serialise, and a deploy step inside the required job would let Cloudflare failures block merges.
- Requiring branches to be up to date (strict status checks) — avoids testing a stale PR, but forces a rebase after every `main` change; the full verify that runs on `main` before deploying already catches stale-PR breakage before it reaches production.
- Rebuilding `dist/` inside the preview and deploy jobs — each deployment job stays self-contained, but the bytes deployed could drift from the bytes E2E tested. Passing the artifact guarantees they are the same.

## Consequences

- The ruleset must name all four required checks; renaming or splitting a verify job means updating the ruleset in the same PR.
- PR previews only run for branches in this repository (`pull_request.head.repo.full_name == github.repository`), since fork PRs do not receive Cloudflare secrets.
- Worker Previews is an open beta and its URL setting depends on `preview_urls: true` staying in `wrangler.jsonc`.
- Fork PRs still get check results and can merge, but no Preview URL; same-repo PRs get one sticky comment updated on each push.
- Supersedes the CI/preview description in ADR 0008; the single Workers Static Assets deployment model itself is unchanged.
- The main-push re-verification and the always-on preview trigger described above are superseded by ADR 0012.
