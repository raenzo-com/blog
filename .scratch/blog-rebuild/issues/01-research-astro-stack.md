# Research latest Astro stack and integrations

Type: research
Status: resolved

## Question

What are the exact current versions and integration paths for the new blog stack, verified against primary sources?

- Latest stable Astro release and what `/root/clone/astro` actually contains (version, branch, whether it is ahead of npm).
- Compatible `@astrojs/mdx`, `@astrojs/react`, `@astrojs/rss`, `@astrojs/sitemap` versions, and bun as runtime/package manager.
- Tailwind CSS v4 + `@tailwindcss/vite` setup in Astro (config, CSS entry, content detection).
- shadcn/ui support in Astro: official guidance, whether React integration + islands are required, CLI/config implications, and what components are feasible without hydration.
- Pagefind (or alternative) post-build search integration with Astro static output and bun scripts.
- Any incompatibilities between latest Astro and current Tailwind/shadcn/MDX versions.

Capture findings with citations in a single Markdown file on a throwaway `research/astro-stack` branch (no PR). Note file path and branch pointer here.

## Answer

Findings: `research/astro-stack.md` on branch `research/astro-stack` (local; repo has no remote).

- Latest stable Astro is `7.5.4`; `/root/clone/astro` matches tag `astro@7.5.4`. Matching integrations: `@astrojs/mdx@8.2.1`, `@astrojs/react@7.1.11`, `@astrojs/rss@4.0.20`, `@astrojs/sitemap@3.7.8`; static output needs no Cloudflare adapter.
- Tailwind is `tailwindcss@4.3.5` + `@tailwindcss/vite@4.3.5` (use `vite.plugins`, not deprecated `@astrojs/tailwind`).
- `shadcn@4.24.1` officially supports Astro through the React integration (React 19 islands); Base UI is the default primitive base, Radix selectable; components import `cn` from the `cn` package and need `tw-animate-css` + `shadcn/tailwind.css`.
- Pagefind `1.6.0` runs post-build on `dist/`; extended build segments Chinese when `<html lang="zh-CN">`; new Component UI is web-component based.
- Bun current is `1.5.0`; usable as package manager, but Astro's engines don't declare bun and `bunx astro dev` runs under Node unless `--bun` is passed.
- Open questions flagged: Sätteri vs `unified()` remark/rehype pipeline, shadcn primitive base choice, which interactive components justify islands, Pagefind UI choice.
