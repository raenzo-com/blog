# Deploy main without re-verification and preview only site-affecting PRs

A push to `main` (the squash merge) no longer reruns the four checks: a single `deploy` job installs, builds, runs `wrangler deploy`, and probes `/`, `/archives/`, and `/rss.xml` on `www.raenzo.com`, which puts a merge live in roughly 45s instead of ~115s. The PR that produced the merge was already gated by `lint`, `typecheck`, `unit`, and `build-e2e`; what the rerun added was protection against a stale PR — merged while behind `main`, so the squash commit is an untested combination — which for a single-maintainer repo whose PRs live a few minutes is not worth a minute on every deploy. A stale merge that does break is caught by the production probe or fixed forward, and Cloudflare keeps the previous version for `wrangler rollback`. PR Previews are now deployed only when the diff touches a site file: a `changes` job (`dorny/paths-filter`) treats everything outside `docs/**`, root-level `*.md`, `.github/**`, `.impeccable/**`, `.gitignore`, and `.prettierignore` as a site change, so docs-only PRs skip the preview job rather than deploying a byte-identical copy of `main`.

## Considered Options

- Rerunning all four checks on `main` and deploying their artifact (ADR 0011) — guarantees the deployed bytes were tested as merged, but lint/typecheck/unit finish long before `build-e2e`, so the rerun is a full extra minute on every deploy to guard a risk this repo rarely runs.
- Folding `wrangler deploy` into the `build-e2e` job on push — keeps build and E2E gating the deploy at ~80s, but puts a deploy inside a required check and still pays the Playwright install on every merge.
- Strict status checks (branch must be up to date) so the squash commit equals the tested PR head — removes the stale-PR risk without re-verification, but forces a rebase after every `main` change; ADR 0011 already rejected it.
- Path-filtering the required checks as well — saves no wall-clock because they run in parallel under `build-e2e`, and a required check skipped by `if:` never reports success and blocks the merge.

## Consequences

- A stale merge can reach production; the deploy job's probe fails loudly and `wrangler rollback` restores the previous version. The ruleset still requires all four checks on PRs.
- The path filter is a deny-list: the only way to miss a site change is to put it in a listed location, and `/*.md` is anchored to the repository root so `src/**/*.md` would still count.
- `cancel-in-progress` applies to PR runs only, so two merges close together queue their deploys instead of the second cancelling the first mid-upload.
- Supersedes the main-push re-verification and always-on preview described in ADR 0011; the four required checks, Worker Previews, artifact hand-off, and cleanup are unchanged.
