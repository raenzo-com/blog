# Use system sans, self-hosted ixiaocai fonts, and tailwindcss-heti for Chinese typography

Body/UI text uses the system sans stack (SF Pro/Segoe UI + PingFang SC/Noto Sans SC/YaHei, no network sans), while headings, code, and quotes use self-hosted `cn-font-split` shards of Noto Serif SC, Maple Mono Normal NF CN, and LXGW WenKai GB loaded asynchronously with `font-display: optional` (so slow first visits paint immediately with the fallback stack instead of replaying LCP on a late font swap) and preloaded critical heading shards. Chinese article typography uses the user's published npm plugin `tailwindcss-heti@^0.1.0` (`fonts: false`) scoped to article bodies, with zed-inspired heading scale, 42em measure, justified zh-CN paragraphs, `cn` quote glyphs, zed-style prose overrides, and `autoSpacing()` on article pages only. `@tailwindcss/typography` is dropped to avoid competing `.prose` rules.

## Considered Options

- `@tailwindcss/typography` as the base prose layer — English-oriented (Latin measure/line-height), conflicts with Heti CJK spacing, quote and heading rules.
- Self-hosting Noto Sans SC as well — deterministic rendering on Linux, but another full font family/CSS payload for a blog whose audience uses macOS/Windows system CJK fonts.
- Compiling upstream Heti SCSS or vendoring a precompiled `heti.css` — more control/lower package surface, but loses the maintained Tailwind v4 plugin (variants, `not-heti`, ESM addon) the user owns and publishes on npm.

## Consequences

- The repo carries ~16 MB / 218 woff2 font shards plus OFL licence notes; font loading is async with preloads and must be regression-checked for CLS.
- Heti's hardcoded neutral colours and heading rules must be overridden with Catppuccin tokens and the zed/ixiaocai type scale; article body only, never site chrome.
- `tailwindcss-heti` is an external npm dependency owned by the author; upgrades are explicit caret updates.
