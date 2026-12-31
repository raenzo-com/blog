---
name: RaeN 0L
description: Unit 0L, a Chinese-first technical log. Code says how. This log says why.
colors:
  operational-green: "#266b28"
  operational-green-mocha: "#a6e3a1"
  formation-lavender: "#5457b8"
  formation-lavender-mocha: "#b4befe"
  link-blue: "#1652cc"
  link-blue-mocha: "#89b4fa"
  link-sky: "#036c96"
  link-sky-mocha: "#89dceb"
  search-teal: "#179299"
  search-teal-mocha: "#94e2d5"
  cursor-rosewater: "#dc8a78"
  cursor-rosewater-mocha: "#f5e0dc"
  latte-base: "#eff1f5"
  latte-mantle: "#e6e9ef"
  latte-crust: "#dce0e8"
  latte-surface0: "#ccd0da"
  latte-surface1: "#bcc0cc"
  latte-overlay2: "#7c7f93"
  latte-muted: "#60637a"
  latte-subtext1: "#5c5f77"
  latte-text: "#4c4f69"
  mocha-base: "#1e1e2e"
  mocha-mantle: "#181825"
  mocha-crust: "#11111b"
  mocha-surface0: "#313244"
  mocha-surface1: "#45475a"
  mocha-overlay0: "#6c7086"
  mocha-subtext0: "#a6adc8"
  mocha-subtext1: "#bac2de"
  mocha-text: "#cdd6f4"
  signal-red: "#ab0c2e"
  signal-red-mocha: "#f38ba8"
typography:
  display:
    fontFamily: "Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.02em"
  headline:
    fontFamily: "Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0.01em"
  title:
    fontFamily: "Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "1.6rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.01em"
  subtitle:
    fontFamily: "Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "1.1875rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.01em"
  card-title:
    fontFamily: "Noto Serif SC, Songti SC, SimSun, serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.45
    letterSpacing: "0.01em"
  body:
    fontFamily: "SF Pro, Segoe UI, Roboto, PingFang SC, Hiragino Sans GB, Noto Sans SC, Microsoft YaHei, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.72
    letterSpacing: "0.015em"
  body-sm:
    fontFamily: "SF Pro, Segoe UI, Roboto, PingFang SC, Hiragino Sans GB, Noto Sans SC, Microsoft YaHei, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.65
  quote:
    fontFamily: "LXGW WenKai GB, Kaiti SC, PingFang SC, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.72
    letterSpacing: "0.01em"
  code:
    fontFamily: "Maple Mono Normal NF CN, JetBrains Mono, Cascadia Code, Consolas, monospace"
    fontSize: "0.84375rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
  label:
    fontFamily: "Maple Mono Normal NF CN, JetBrains Mono, Cascadia Code, Consolas, monospace"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.05em"
rounded:
  hairline: "2px"
  sm: "4px"
spacing:
  card: "16px"
  page-x: "32px"
  rail-md: "24px"
  rail-lg: "40px"
  measure: "42em"
  shell: "1120px"
components:
  post-card:
    backgroundColor: "{colors.latte-mantle}"
    textColor: "{colors.latte-text}"
    typography: "{typography.card-title}"
    rounded: "{rounded.sm}"
    padding: "{spacing.card}"
    height: "186px"
  post-row:
    textColor: "{colors.latte-text}"
    rounded: "{rounded.sm}"
  badge:
    textColor: "{colors.link-blue}"
    typography: "{typography.label}"
    rounded: "{rounded.hairline}"
    padding: "3px 7px"
    height: "20px"
  badge-status:
    textColor: "{colors.operational-green}"
    typography: "{typography.label}"
    rounded: "{rounded.hairline}"
    padding: "3px 7px"
    height: "20px"
  unit-chip:
    textColor: "{colors.formation-lavender}"
    typography: "{typography.label}"
    rounded: "{rounded.hairline}"
    padding: "0 7px"
    height: "22px"
  unit-chip-active:
    textColor: "{colors.operational-green}"
    typography: "{typography.label}"
    rounded: "{rounded.hairline}"
  nav-item:
    textColor: "{colors.latte-subtext1}"
    rounded: "{rounded.sm}"
    padding: "4px 10px"
    height: "32px"
  nav-item-active:
    textColor: "{colors.operational-green}"
    rounded: "{rounded.sm}"
  button-outline:
    backgroundColor: "{colors.latte-base}"
    textColor: "{colors.latte-text}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "32px"
  code-block:
    textColor: "{colors.latte-text}"
    typography: "{typography.code}"
    rounded: "{rounded.sm}"
---

# Design System: RaeN 0L

## Overview

**Creative North Star: "The Unit Field Log"**

RaeN 0L reads like the field log of a YoRHa unit, kept in a quiet engineering notebook. The notebook half sets the tone: a calm Catppuccin page, Chinese text set with care, a 42em reading measure, and serif headings that slow the eye down. The unit half shows up as small pieces of instrumentation. Mono labels, `1S 0L 2C 2D` formation chips, 7px diamond nodes at frame corners, lavender corner brackets, and a faint drafting grid in the gutters make the page feel like a system writing down its own state. The telemetry is always quieter than the text.

The page structure follows a drafting sheet. Content sits in a 1120px column framed by hairline rails. Section dividers are 14px banded strips with diamond nodes at their ends. Surfaces sit flat on the page, and depth appears only as a hard offset shadow when something is about to be activated. Colour follows the official Catppuccin Style Guide semantics: Operational Green marks what is live, current, or succeeded; Formation Lavender marks structure, identity, keyboard focus, and visited links; Blue/Sky mark links and tags; and supporting palette roles (Rosewater caret, Teal/Red search highlights, Yellow marks, Red errors) stay strictly functional.

The system rules out generic SaaS styling (gradients, glassmorphism, soft blurred drop shadows), hacker or terminal clichés (neon green on black, glitch effects, matrix rain), anime styling beyond the avatars, and rounded, bubbly, playful components.

**Key Characteristics:**

- Two flavours, one system: Catppuccin Latte and Mocha, both AA-calibrated and switched through a three-state **Theme Preference**.
- Chinese-first reading: Heti, inter-ideograph justification, Noto Serif SC headings, LXGW WenKai quotes.
- Telemetry details: mono labels, formation chips, diamond nodes, corner brackets.
- Sharp geometry: 2px and 4px corners only.
- Flat surfaces with hard offset shadows on hover. No blur.

## Colors

The palette follows the official **Catppuccin Style Guide** (Latte and Mocha) with AA-calibrated Latte accents per Catppuccin's legibility-first guideline. Colour carries semantic state, never decoration.

### Semantic Accents

- **Operational Green** (Latte `#266b28` AA-calibrated; Mocha `#a6e3a1`; token `--brand-accent`): live state, current selection, and success — active nav, current page in pagination, live status badges ("最新", "当前站点"), active unit chip (`0L`), copied confirmation, checked task boxes, hover borders on interactive rows/cards.
- **Formation Lavender** (Latte `#5457b8` AA-calibrated; Mocha `#b4befe`; token `--brand-lavender`): structure, identity, active focus border, and followed links — unit chips, corner brackets, diamond-node borders (46–54% mix), focus rings (`:focus-visible`, `--color-ring`), visited prose links (`--link-visited`), active search-result border, the gutter grid (11% Latte, Mocha uses surface1 at 28%), the dot field, and the mono subtitle line on the About card.
- **Link & Tag Blue / Sky** (Latte `#1652cc` / `#036c96` AA-calibrated; Mocha `#89b4fa` / `#89dceb`; tokens `--link-color`, `--link-hover`): prose links, inline chrome links, and tag pills (`.zed-badge`). Normal state uses Blue, hover shifts to Sky, and visited prose links shift to Lavender.
- **Cursor Rosewater** (`--catppuccin-color-rosewater`, Latte `#dc8a78` / Mocha `#f5e0dc`): text input caret (`caret-color`).
- **Search Teal & Active Red** (`--catppuccin-color-teal` / `--catppuccin-color-red`): Pagefind excerpt `<mark>` highlights use a 24% Teal background with `Text` foreground; inside the active selected result (`aria-selected="true"`), `<mark>` switches to a translucent Red background (18% Latte / 24% Mocha) with `Text` foreground.
- **Warning / Mark Yellow** (`--catppuccin-color-yellow`): prose `<mark>` highlights (26% opacity).
- **Error / Destructive Red** (Latte `#ab0c2e` AA-calibrated; Mocha `#f38ba8`; token `--brand-destructive`): error states only, such as failed copy actions and critical Mermaid nodes.
- **Diagram Rainbow Series**: Pele Mermaid series (`--pele-series-1..8`) follow Catppuccin's official Rainbow Highlights order: `Red → Peach → Yellow → Green → Sapphire → Lavender`, extended with `Mauve` and `Teal`.

### Neutral

- **Base** (Latte `#eff1f5` / Mocha `#1e1e2e`): primary page background and foreground text on accent (`On Accent`). Mocha stays pure base, with no black patches.
- **Mantle** (Latte `#e6e9ef` / Mocha `#181825`): secondary panes in both flavours — cards (`--card-surface`), code & Mermaid surfaces (`--code-surface`), search modal, mobile nav drawer, mobile TOC panel, avatar frames, and table headers. Never mix `Base` with pure `white`.
- **Crust** (Latte `#dce0e8` / Mocha `#11111b`): Mocha offset shadows (`--sh-alt`), Mocha card inset, and Mocha modal/drawer scrims (`--scrim-bg`, `--backdrop-bg`). Latte dimming scrims use translucent `Text` (`#4c4f69`) so every backdrop stays on-palette with zero pure `#000`.
- **Surface0 / Surface1** (Latte `#ccd0da` / `#bcc0cc`; Mocha `#313244` / `#45475a`): inline code (`Surface 0` at 65% in both flavours), dividers, hover washes, and `--hairline` (surface1 at 80% Latte, 60% Mocha).
- **Strong Hairline** (`--hairline-strong`: pure `Overlay 2` `#7c7f93` in Latte — 3.49:1 on Base, 3.25:1 on Mantle; pure `Overlay 0` `#6c7086` in Mocha — 3.36:1 / 3.59:1, matching Catppuccin's Inactive Border): any border that has to pass 3:1 UI contrast, such as cards, code shells, buttons, and inputs.
- **Selection** (`::selection`): `Overlay 2` at 26% opacity (within Catppuccin's 20–30% guideline).
- **Muted** (Latte `#60637a` AA-calibrated `Subtext 0`, 5.21:1 on base / 4.85:1 on mantle; Mocha `Subtext 0` `#a6adc8`): dates, reading time, tag lists, mono labels.
- **Body** (`Subtext 1`, Latte `#5c5f77` / Mocha `#bac2de`): excerpts, slogans, secondary prose, blockquote text.
- **Text** (Latte `#4c4f69` / Mocha `#cdd6f4`): headings, article body, brand wordmark.

### Named Rules

**The Catppuccin Semantic Rule.** Every hue maps to its official Catppuccin role: Green for live/current/success, Lavender for structure/identity/focus/visited, Blue/Sky for links & tag pills, Teal/Red for search highlights, Rosewater for caret, Yellow for marks, and Red for errors. Never apply a hue purely as decoration.

**The Calibrated Latte Rule.** Per Catppuccin's legibility-first principle, never use stock Latte Green, Lavender, Blue, Sky, Red, or Subtext 0 where text contrast drops below 4.5:1 on Base or Mantle. Always use the AA-calibrated tokens (`#266b28`, `#5457b8`, `#1652cc`, `#036c96`, `#ab0c2e`, `#60637a`) and the Mantle-calibrated Shiki map in `astro.config.mjs`.

**The On-Palette Mix Rule.** Tints, borders, scrims, and washes are `color-mix(in oklab, …)` of Catppuccin tokens. Never introduce pure `white`, pure `black`, or arbitrary hexes for a state.

## Typography

**Display / Heading Font:** Noto Serif SC (subset at build time, falling back to Songti SC and SimSun), weight 600. It gives the notebook its literary weight.
**Body Font:** the system sans stack (SF Pro, Segoe UI, PingFang SC, Noto Sans SC, Microsoft YaHei). It costs nothing to load and every reader's OS renders it natively.
**Label / Mono Font:** Maple Mono Normal NF CN (CJK at a 1:2 width ratio). It is the telemetry voice.
**Quote Font:** LXGW WenKai GB, a handwritten-feeling kaiti for blockquotes and captions.

### Hierarchy

- **Display** (600, 2rem → 2.25rem at sm+, lh 1.2, +0.02em): homepage wordmark only. The `0L` inside it is set in mono, Operational Green, at about 0.87em.
- **Headline** (600, 1.875rem → 2rem at sm+, lh 1.25, +0.01em, balanced): the H1 on Post and page layouts.
- **Title** (600, 1.6rem, lh 1.3): Article Body H2, with a hairline underline and 2.5rem space above.
- **Subtitle** (600, 1.1875rem, lh 1.35): Article Body H3. H4 is 1.03125rem.
- **Card Title** (600, 1.0625rem, lh 1.45, clamped to 2 lines): titles on Post cards and rows.
- **Body** (400, 1rem, lh 1.72, +0.015em, 42em measure): Article Body. zh-CN paragraphs are justified (`inter-ideograph`), switching to left-aligned below 480px. Latin, code, and tables reset to 0 tracking.
- **Body Small** (400, 0.875rem, lh 1.65): excerpts and descriptions.
- **Label** (mono 0.6875rem / 11px, +0.04–0.05em, uppercase for section subheaders): dates, reading time, `#tags`, chips, badges, code-block headers.
- **Code** (mono 0.84375rem / 13.5px, lh 1.65): code blocks. Inline code is 0.875em on a neutral `Surface 0` (65%) wash in both flavours.

### Named Rules

**The Body Scope Rule.** Heti rules, justification, and CN quote glyphs apply only inside `.article-body.heti`. Site chrome never inherits prose styling.

**The Serif Is Earned Rule.** Serif is reserved for the wordmark and for headings and titles. UI controls, navigation, and metadata are sans or mono.

## Layout

- **Shell:** `.zed-shell-grid` is a single column on mobile. From 768px it becomes `minmax(24px,1fr) | minmax(0,1120px) | minmax(24px,1fr)`, and from 1024px the gutters grow to 40px minimum. The centre column has hairline borders on both sides. The gutters can carry the 10px rail grid.
- **Reading measure:** Post and page bodies max out at 42em. Lead paragraphs max out at 68ch.
- **Horizontal padding:** 12–16px on mobile, 32px at lg+.
- **Section rhythm:** full-width `SectionDivider` strips (14px tall, hairline top and bottom, diamond nodes at the corners) separate the major homepage and layout bands.
- **Homepage:** a centred hero (max 672px) framed by lavender corner brackets over a masked dot field, then the three Latest Posts as cards (1 → 3 columns), then a paginated list of Post rows.
- **Breakpoints (observed):** 480px (narrow-phone typography), 640px (sm), 768px (shell grid), 1024px (lg nav and gutters), 1280px (article scroll margin, TOC).
- **Density:** generous around reading, compact in metadata. Labels sit in tight gaps (6–10px). Cards have 16px padding and a minimum height of 186px.

## Elevation & Depth

Surfaces are flat and layered by tone. Depth appears only as a response to interaction, and it is a hard offset with no blur.

### Shadow Vocabulary

- **Offset Alt** (`--sh-alt`: Latte `6px 6px 0 color-mix(in oklab, var(--brand-accent) 8%, transparent)`; Mocha `5px 5px 0 color-mix(in oklab, var(--catppuccin-color-crust) 55%, transparent)`): applied to cards and Post rows on hover.
- **Card Inset** (`--card-inset`: `inset 0 -2px 0 0` surface0 at 75% in Latte, crust at 45% in Mocha): a resting baseline that grounds cards and the About profile panel.

### Named Rules

**The No Blur Rule.** No shadow has a blur radius. A soft drop shadow is the SaaS look this system rejects.

## Shapes

- **Hairline radius** (2px): chips, badges, `kbd`, inline code, avatar crops.
- **Small radius** (4px): cards, Post rows, nav items, buttons, inputs, search results, code blocks.
- 3px appears once, on the formation link hover target. The brand mark SVG uses its own 6px. Nothing is pill-shaped, except the 6px green status dot.
- **Diamonds:** 7px squares rotated 45°, used as frame-corner nodes (base fill with a lavender-mixed border, or green-tinted for accent nodes), on the hero divider line, and as the status mark in the brand glyph.
- **Corner brackets:** 10–12px L-shaped 1.5px lavender strokes on opposite or all four corners of featured frames (the homepage hero and the About profile).
- Borders are always 1px hairlines. Blockquotes use a 2px left rule in green mixed with the strong hairline.

## Components

**Post Card** (`.zed-card`). A quiet index card that lights up when hovered. It sits on the card surface with a 1px strong hairline, a 4px radius, and the Card Inset. Its anatomy, top to bottom: a mono meta row (date · "约 N 分钟", plus an optional 最新 badge), a serif Card Title (2-line clamp), a 2-line excerpt, then a hairline-topped footer with up to three `#tags`, a `+N` overflow count, and an arrow. On hover the border mixes toward green (45%), the Offset Alt shadow appears, the title turns green, and the arrow nudges 2px right. Transitions run at 150ms ease.

**Post Row** (`.zed-post-row`). A dense list entry. It has a transparent 1px border at rest. On hover it gets a green 38% border, a surface0 38% wash, and the Offset Alt shadow, over 140ms. The title sits on the left and mono metadata on the right (tags | minutes · date).

**Badge** (`.zed-badge`). A 2px-radius chip following Catppuccin's Tags/Pills role: a Blue (`--link-color`) 55% border, a Blue 8% fill, Blue mono 11px text, and a minimum height of 20px. Linked badges grow to 28px on mobile and 26px at sm+ (with an expanded hit area on coarse pointers) and shift to Sky (`--link-hover`) on hover. Live status badges (`.zed-badge-status`, used for "最新" and "当前站点") switch to Operational Green. The neutral variant (`.zed-badge-neutral`) uses a strong-hairline border, a `Surface 0` wash, and `Subtext 1` text.

**Unit Chip** (`.yorha-unit-chip`). This is the signature component: a formation code (`1S`, `0L`, `2C`, `2D`, `UNIT 2D`). It has a lavender 38% border, a lavender 7% fill, lavender mono 11px text at 500 weight with 0.04em tracking, and a minimum height of 22px. The active variant (the current unit, 0L on this site) switches to green and 600 weight, and may carry a 6px green status dot.

**Navigation.** The header is sticky with a hairline bottom border, at least 57px tall, framed by the shell rails with diamond nodes at its bottom corners. Nav items are at least 32px tall with a 4px radius. At rest they show body text and a transparent border. On hover they get a muted wash and a strong-hairline border. The active item gets a green 55% border, a primary 8% fill, and green 500-weight text with `aria-current="page"`. Below lg, navigation moves into a drawer.

**Buttons / Controls** (search trigger, pagination, theme switcher). These are outline controls: base background, strong-hairline border, 4px radius, at least 32px tall, growing to 44px on coarse pointers. On hover the border goes primary 45%, the background takes a muted wash, and text goes foreground or primary. The current page uses the active-nav treatment. Disabled controls drop to 45% opacity with a plain hairline. The search trigger carries a mono `kbd` (Ctrl + K). The theme switcher is a three-option segmented group (System / Latte / Mocha) inside a strong-hairline frame.

**Code Block.** A shell around the block, with a mono 11px header showing the language and a Copy button (which shows copied and error states), sitting above a `Mantle` code surface framed by `--hairline-strong`.

**Mermaid Figure.** Build-time SVG inside the same `Mantle` framed shell, styled with Catppuccin Rainbow Highlights series tokens, a mono header, zoom controls, a pan track, and a collapsible source view.

**Overlays & Drawers** (search modal, mobile nav drawer, mobile TOC panel). Secondary panes rendered on `Mantle` (`bg-card`) with on-palette dimming scrims (`--scrim-bg`, `--backdrop-bg`), never pure black.

**Section Subheader** (`.zed-subheader`). Mono 11px, uppercase, 0.05em tracking, in the muted colour. Used for band titles such as 最新文章.

**Focus.** A 2px outline in Lavender (`--brand-lavender`) at 82% with a 2px offset, matching Catppuccin's Active Border role and applied everywhere.

## Do's and Don'ts

### Do:

- **Do** keep the Article Body at a 42em measure, 1rem/1.72 sans, with zh-CN justification above 480px.
- **Do** follow Catppuccin Style Guide semantics: Green for active/live/success, Lavender for structure/identity/focus/visited, Blue/Sky for links and tag pills, Rosewater for caret, Teal/Red for search highlights, and `Mantle` for secondary panes.
- **Do** use the AA-calibrated Latte tokens (`#266b28`, `#5457b8`, `#1652cc`, `#036c96`, `#ab0c2e`, `#60637a`) and verify contrast on both `Base` and `Mantle` in Latte and Mocha.
- **Do** derive tints, borders, and scrims with `color-mix(in oklab, …)` from Catppuccin tokens.
- **Do** keep corners at 2px (chips, badges, inline code) or 4px (cards, rows, controls).
- **Do** express hover depth with `--sh-alt` (a hard offset with no blur) and resting depth with `--card-inset`.
- **Do** set metadata, codes, and section labels in mono at 11px.
- **Do** keep 44px minimum targets on coarse pointers and provide `prefers-reduced-motion` fallbacks for every transition or transform.

### Don't:

- **Don't** use pure `white`, pure `black`, decorative colour gradients, glassmorphism, or blurred drop shadows. The only gradients allowed are the green-to-lavender nav loading bar and the technical patterns (rail grid, dot field, mask).
- **Don't** use neon-on-black, glitch effects, scanlines, matrix rain, or other hacker-terminal clichés.
- **Don't** extend anime illustration beyond avatars and unit badges.
- **Don't** use pill shapes, large radii, or bouncy, playful motion. Transitions stay at 100–150ms ease.
- **Don't** let Heti or prose styles leak into site chrome, or chrome styles into `.article-body.heti`.
- **Don't** use Catppuccin accent colours decoratively outside their assigned semantic roles.
- **Don't** scatter formation chips, nodes, or brackets as decoration. Each one marks a real frame corner or a real unit.
