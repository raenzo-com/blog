## Git workflow

- Never commit to or push to `main` directly (no exceptions, no `--force` bypassing it).
- Every change lands as a **squash-merged PR**: branch off `main`, push the branch, open a PR with `gh pr create`, and merge it with `gh pr merge --squash` once the four required checks (`lint`, `typecheck`, `unit`, `build-e2e`) pass.
- Squash merge keeps one commit per change on `main`; write the PR title as that commit's title. See ADR-0011.

## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues (`raenzo-com/blog`). See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context repo: `GLOSSARY.md` at the root, ADRs in `docs/adr/`. See `docs/agents/domain.md`.
