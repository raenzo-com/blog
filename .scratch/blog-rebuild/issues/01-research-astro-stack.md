# Research latest Astro stack and integrations

Type: research
Status: open

## Question

What are the exact current versions and integration paths for the new blog stack, verified against primary sources?

- Latest stable Astro release and what `/root/clone/astro` actually contains (version, branch, whether it is ahead of npm).
- Compatible `@astrojs/mdx`, `@astrojs/react`, `@astrojs/rss`, `@astrojs/sitemap` versions, and bun as runtime/package manager.
- Tailwind CSS v4 + `@tailwindcss/vite` setup in Astro (config, CSS entry, content detection).
- shadcn/ui support in Astro: official guidance, whether React integration + islands are required, CLI/config implications, and what components are feasible without hydration.
- Pagefind (or alternative) post-build search integration with Astro static output and bun scripts.
- Any incompatibilities between latest Astro and current Tailwind/shadcn/MDX versions.

Capture findings with citations in a single Markdown file on a throwaway `research/astro-stack` branch (no PR). Note file path and branch pointer here.
