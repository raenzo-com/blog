---
name: RaeN 0L
description: Unit 0L, a Chinese-first technical log. Code says how. This log says why.
colors:
  operational-green: "#266b28"
  operational-green-mocha: "#a6e3a1"
  formation-lavender: "#5457b8"
  formation-lavender-mocha: "#b4befe"
  latte-base: "#eff1f5"
  latte-mantle: "#e6e9ef"
  latte-surface0: "#ccd0da"
  latte-surface1: "#bcc0cc"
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
    backgroundColor: "{colors.latte-base}"
    textColor: "{colors.latte-text}"
    typography: "{typography.card-title}"
    rounded: "{rounded.sm}"
    padding: "{spacing.card}"
    height: "186px"
  post-row:
    textColor: "{colors.latte-text}"
    rounded: "{rounded.sm}"
  badge:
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

The page structure follows a drafting sheet. Content sits in a 1120px column framed by hairline rails. Section dividers are 14px banded strips with diamond nodes at their ends. Surfaces sit flat on the page, and depth appears only as a hard offset shadow when something is about to be activated. Colour does the same job as status lights on equipment: Operational Green marks what is active, current, or interactive, and Formation Lavender marks structure and identity.

The system rules out generic SaaS styling (gradients, glassmorphism, soft blurred drop shadows), hacker or terminal clichés (neon green on black, glitch effects, matrix rain), anime styling beyond the avatars, and rounded, bubbly, playful components.

**Key Characteristics:**

- Two flavours, one system: Catppuccin Latte and Mocha, both AA-calibrated and switched through a three-state **Theme Preference**.
- Chinese-first reading: Heti, inter-ideograph justification, Noto Serif SC headings, LXGW WenKai quotes.
- Telemetry details: mono labels, formation chips, diamond nodes, corner brackets.
- Sharp geometry: 2px and 4px corners only.
- Flat surfaces with hard offset shadows on hover. No blur.

## Colors

The palette is cool Catppuccin neutrals with two accents used as signals. Colour carries state, never decoration.

### Primary

- **Operational Green** (Latte `#266b28` AA-calibrated; Mocha `#a6e3a1`; token `--brand-accent`): links, active nav, the current page in pagination, the "最新" badge, the active unit chip, focus rings (75% mix), caret, inline-code tint (11%), hover borders (38–55% mix). This is the only colour that means "this is live or actionable".

### Secondary

- **Formation Lavender** (Latte `#5457b8` AA-calibrated; Mocha `#b4befe`; token `--brand-lavender`): structure and identity. Used for unit chips, corner brackets, diamond-node borders (46–54% mix), the gutter grid (11% Latte, Mocha uses surface1 at 28%), the dot field, and the mono subtitle line on the About card.

### Neutral

- **Base** (Latte `#eff1f5` / Mocha `#1e1e2e`): page background. Mocha stays pure base, with no black patches.
- **Mantle** (Latte `#e6e9ef` / Mocha `#181825`): code surfaces in Mocha and popovers. Latte code and card surfaces are base mixed with white (40% and 55%), so they sit slightly brighter than the page.
- **Surface0 / Surface1** (Latte `#ccd0da` / `#bcc0cc`; Mocha `#313244` / `#45475a`): dividers, hover washes, and `--hairline` (surface1 at 80% Latte, 60% Mocha).
- **Strong Hairline** (`--hairline-strong`: overlay2 at 92% in Latte, overlay0 at 98% in Mocha): any border that has to pass 3:1 UI contrast, such as cards, buttons, and inputs.
- **Muted** (Latte `#60637a` AA-calibrated, 5.21:1 on base; Mocha subtext0 `#a6adc8`): dates, reading time, tag lists, mono labels.
- **Body** (subtext1, Latte `#5c5f77` / Mocha `#bac2de`): excerpts, slogans, secondary prose, blockquote text.
- **Text** (Latte `#4c4f69` / Mocha `#cdd6f4`): headings, article body, brand wordmark.
- **Destructive** (Catppuccin red, Mocha `#f38ba8`): error states only, such as a failed copy action.

### Named Rules

**The Status Light Rule.** Green means active or actionable, lavender means structure or identity, and nothing else gets a hue. If an element is green but cannot be clicked and is not current, it is wrong.

**The Calibrated Latte Rule.** Never use stock Catppuccin Latte green, lavender, or overlay0 for text. Always use the AA-calibrated values (`#266b28`, `#5457b8`, `#60637a`).

**The Mix, Don't Invent Rule.** Tints, borders, and washes are `color-mix(in oklab, …)` of existing tokens. Never introduce a new hex for a state.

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
- **Code** (mono 0.84375rem / 13.5px, lh 1.65): code blocks. Inline code is 0.875em on a green or surface tint.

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

**Badge** (`.zed-badge`). A 2px-radius chip with a green 55% border, a green 8% fill, green mono 11px text, and a minimum height of 20px. Linked badges grow to 28px on mobile and 26px at sm+, with an expanded hit area on coarse pointers. The neutral variant uses a strong-hairline border, a surface0 wash, and subtext1 text.

**Unit Chip** (`.yorha-unit-chip`). This is the signature component: a formation code (`1S`, `0L`, `2C`, `2D`, `UNIT 2D`). It has a lavender 38% border, a lavender 7% fill, lavender mono 11px text at 500 weight with 0.04em tracking, and a minimum height of 22px. The active variant (the current unit, 0L on this site) switches to green and 600 weight, and may carry a 6px green status dot.

**Navigation.** The header is sticky with a hairline bottom border, at least 57px tall, framed by the shell rails with diamond nodes at its bottom corners. Nav items are at least 32px tall with a 4px radius. At rest they show body text and a transparent border. On hover they get a muted wash and a strong-hairline border. The active item gets a green 55% border, a primary 8% fill, and green 500-weight text with `aria-current="page"`. Below lg, navigation moves into a drawer.

**Buttons / Controls** (search trigger, pagination, theme switcher). These are outline controls: base background, strong-hairline border, 4px radius, at least 32px tall, growing to 44px on coarse pointers. On hover the border goes primary 45%, the background takes a muted wash, and text goes foreground or primary. The current page uses the active-nav treatment. Disabled controls drop to 45% opacity with a plain hairline. The search trigger carries a mono `kbd` (Ctrl + K). The theme switcher is a three-option segmented group (System / Latte / Mocha) inside a strong-hairline frame.

**Code Block.** A shell around the block, with a mono 11px header showing the language and a Copy button (which shows copied and error states), sitting above a code surface with a green-tinted border.

**Mermaid Figure.** Build-time SVG inside the same framed shell, with a mono header, zoom controls, a pan track, and a collapsible source view.

**Section Subheader** (`.zed-subheader`). Mono 11px, uppercase, 0.05em tracking, in the muted colour. Used for band titles such as 最新文章.

**Focus.** A 2px outline in green at 75% with a 2px offset, applied everywhere.

## Do's and Don'ts

### Do:

- **Do** keep the Article Body at a 42em measure, 1rem/1.72 sans, with zh-CN justification above 480px.
- **Do** use Operational Green only for active, current, or actionable elements, and Formation Lavender only for structure and identity.
- **Do** use the AA-calibrated Latte values `#266b28`, `#5457b8`, and `#60637a`, and check every new pairing in both Latte and Mocha.
- **Do** derive tints and borders with `color-mix(in oklab, …)` from existing tokens.
- **Do** keep corners at 2px (chips, badges, inline code) or 4px (cards, rows, controls).
- **Do** express hover depth with `--sh-alt` (a hard offset with no blur) and resting depth with `--card-inset`.
- **Do** set metadata, codes, and section labels in mono at 11px.
- **Do** keep 44px minimum targets on coarse pointers and provide `prefers-reduced-motion` fallbacks for every transition or transform.

### Don't:

- **Don't** use decorative colour gradients, glassmorphism, or blurred drop shadows. The only gradients allowed are the green-to-lavender nav loading bar and the technical patterns (rail grid, dot field, mask).
- **Don't** use neon-on-black, glitch effects, scanlines, matrix rain, or other hacker-terminal clichés.
- **Don't** extend anime illustration beyond avatars and unit badges.
- **Don't** use pill shapes, large radii, or bouncy, playful motion. Transitions stay at 100–150ms ease.
- **Don't** let Heti or prose styles leak into site chrome, or chrome styles into `.article-body.heti`.
- **Don't** add a third accent hue or use Catppuccin's other colours decoratively.
- **Don't** scatter formation chips, nodes, or brackets as decoration. Each one marks a real frame corner or a real unit.
