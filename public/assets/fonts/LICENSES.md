# Self-Hosted Web Fonts & Licenses (Prototype Subset)

All three web font families are licensed under **SIL Open Font License 1.1 (OFL-1.1)** and split into `unicode-range` `woff2` shards via `cn-font-split`:

- **Noto Serif SC (Variable 200–900)** — © Adobe / Google, SIL OFL 1.1 (used for headings)
- **Maple Mono Normal NF CN (400)** — Maple Mono Project, SIL OFL 1.1 (used for code & metadata)
- **LXGW WenKai GB (400)** — LXGW / Klee Project, SIL OFL 1.1 (used for blockquotes & figcaptions)

For this throwaway prototype branch, only the `unicode-range` shards intersecting characters used by each font role in the prototype pages are vendored. Production builds ship the complete `cn-font-split` shard sets under versioned immutable paths.
