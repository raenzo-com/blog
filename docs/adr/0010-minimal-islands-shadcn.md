# Configure shadcn/ui with Base UI but ship minimal React hydration

The repo adopts shadcn/ui (`4.24.1`) with Base UI primitives (`@base-ui/react`) and React 19 through `@astrojs/react`, configured for Astro + Tailwind v4, so the component layer named in the plan exists and can grow. Hydration stays minimal: static shadcn primitives render server-side without `client:*`, icons use server-rendered `lucide-react`, and v1 interactions (theme toggle, mobile nav drawer, search dialog) are implemented as plain Astro/vanilla scripts — homepage ships 0 external JS and article page ~5–6 KB gzip with zero React runtime.

## Considered Options

- React islands for every interactive widget — consistent shadcn components, but ships React runtime to every page for toggles and dialogs a blog does not need.
- No shadcn/React at all — lightest possible stack and hand-written Astro components, but contradicts the requested component stack and leaves the repo without the planned shadcn foundation.
- Static shadcn only with hand-written vanilla JS for every interaction — avoids React hydration but loses shadcn's stateful primitives if complex widgets are needed later.

## Consequences

- React/ReactDOM/@astrojs/react dependencies and `components.json` exist even though v1 client output contains no React JS; `astro check` validates TSX.
- Any future stateful shadcn component (Dialog/Sheet/Command/etc.) must be added as a single hydrated `client:*` island with its providers inside it; cross-island state uses plain DOM events (or Nano Stores only if needed).
