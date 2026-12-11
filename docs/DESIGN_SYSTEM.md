# Design system

The sky is the design. Everything else is a thin, quiet layer over it: restrained surfaces, one
display face, metadata in monospace, and a glow budget of zero at rest.

Source of truth: `src/styles/tokens.css` (values), `layout.css` / `sky.css` / `components.css`
(components). Research and the reference-site analysis behind these choices:
[`research/design-research.md`](research/design-research.md). Contrast ratios below were computed with the WCAG sRGB formula against the worst case —
a translucent panel composited over the brightest plausible sky (`#2A3352`), which yields `#14192B`
for `--surface-1`.

## Colour

```
--sky-900 #05070F  --sky-800 #080B16  --sky-700 #0C1020  --sky-600 #11162A  --sky-500 #171D36
--surface-1 rgb(11 15 28 / .72)   --surface-solid-2 #111628   --surface-solid-3 #171D36
--accent-emission #FF6B8F   --accent-oxygen #3DD9B8   --accent-dust #F0B45E   --accent-link #7FD8FF
--text-1 #EDF1FA   --text-2 #B4BFD4   --text-3 #9AA6BE   --text-inverse #05070F
--border-subtle #3B445F   --border-default #535F7F   --border-strong #616E92
```

| Token               | on `--sky-900` | on `--surface-1` (worst case) | Verdict |
| ------------------- | -------------- | ----------------------------- | ------- |
| `--text-1`          | 17.79          | **15.42**                     | AAA     |
| `--text-2`          | 10.87          | **9.42**                      | AAA     |
| `--text-3`          | 8.21           | **7.12**                      | AAA     |
| `--accent-link`     | 12.62          | **10.94**                     | AAA     |
| `--accent-oxygen`   | 11.32          | **9.82**                      | AAA     |
| `--accent-dust`     | 10.92          | **9.47**                      | AAA     |
| `--accent-emission` | 7.43           | **6.44**                      | AA+     |

Rules that come out of the maths:

- **Never pure black** and never pure `#FFF` text. Panels need a darker step to sit on; white halates
  on OLED.
- **On an accent fill use `--text-inverse`** — `--text-1` on `--accent-oxygen` is 1.57:1 and fails.
- **Borders that carry meaning use `--border-strong`** (3.45:1, meets 1.4.11); `--border-subtle` is
  1.81:1 and is decorative only.
- Accents are used for meaning, not decoration: oxygen = live/selected, dust = object names and
  credentials, emission = errors and destructive intent, link = links.

## Typography

Three OFL variable families, self-hosted via `@fontsource-variable` (no third-party font requests):

| Role          | Family                              | Usage                                   |
| ------------- | ----------------------------------- | --------------------------------------- |
| Display       | **Newsreader** 200–800, `opsz` 6–72 | hero name, section and panel titles     |
| UI / body     | **Inter** 100–900                   | everything readable                     |
| Data / labels | **JetBrains Mono** 100–800          | eyebrows, RA/Dec, clocks, catalogue ids |

| Token                 | Size / line-height                  | Weight            | Use                        |
| --------------------- | ----------------------------------- | ----------------- | -------------------------- |
| `display-xl`          | clamp(2.5rem → 4.5rem) / 1.04       | 300, −0.02em      | hero name                  |
| `section__title`      | clamp(1.75rem → 2.25rem) / 1.15     | 400               | section titles             |
| `project-card__title` | 1.375rem                            | 400 display       | card titles                |
| body                  | 0.9375rem / 1.6                     | 400               | prose (17 px lede in hero) |
| small                 | 0.8125rem                           | 400, `--text-2/3` | captions, notes            |
| micro                 | 0.6875rem, +0.08em uppercase mono   | 500               | eyebrows, status           |
| data                  | 0.75–0.8125rem mono, `tabular-nums` | 400               | RA/Dec, clocks, magnitudes |

All numerals in clocks and data rows are `font-variant-numeric: tabular-nums` so live values do not
jitter. Inputs are ≥16 px effectively (the dialog uses body size), preventing iOS zoom.

## Space, radius, border, motion

- Spacing on a 4 px scale: `4 8 12 16 24 32 48 64 96 128`, exposed as `--space-1…10`. No off-scale
  values.
- Radii: `2` chips · `4` controls · `6` cards · `10` panels/dialogs · `999` status pill only. Capped
  at 10 px — large rounding everywhere is the clearest “generated template” tell.
- Borders are 1 px. 2 px is reserved for the focus ring.
- **Glow: none at rest.** The only glow is the live status dot and the focus ring. No stacked shadows,
  no text-shadow on prose, no purple gradients.
- Motion: `--dur-1 120ms` hover · `--dur-2 200ms` focus · `--dur-3 320ms` panel entrance ·
  `--ease-out cubic-bezier(.16,1,.3,1)`. Nothing animates in a loop. The sky pan/zoom is the
  engine's, not ours.

## Layout

**Hero (desktop ≥ 60 rem):** full-viewport sky; a glass panel bottom-left holding eyebrow (date,
place), name, role, tagline, one-paragraph summary, two buttons, and a short “what you are looking at”
note; the featured-object list bottom-right in two columns. The header floats above with the observing
place and both clocks.

**Sections** stack below with near-opaque backgrounds so the sky recedes; alternate sections shift one
step darker. Reading measure is capped at 62 ch.

**Mobile (≤ 48 rem):** one column; header collapses the nav into a “Menu” disclosure; the featured
list becomes a single column under the hero copy; the object panel becomes a bottom sheet (72 svh).

**Sky interactivity:** the hero itself is `pointer-events: none` so a drag over empty space reaches the
canvas; only the glass panel, the object list and the buttons capture input.

## Components

| Component            | Spec                                                                                                                                                           |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SiteHeader`         | 3.75 rem tall, blurred gradient over the sky; brand; 5 nav links; observer chip with place + local time + UTC                                                  |
| `observer-chip`      | 2-line button, mono meta, hover border `--border-strong`                                                                                                       |
| `FeaturedObjectList` | heading + hint + 10 buttons (name + kind), `aria-pressed`, selected = dust border + tinted background (not colour alone: border and pressed state both change) |
| `ObjectPanel`        | right-side dialog, 23 rem, image + credit, description, definition list of facts, provenance footer; close button focused on open; Escape closes               |
| `ObserverDialog`     | native `<dialog>`; explanation; primary “Use my location”; status line; 13-place grid                                                                          |
| `ProjectCard`        | 16:9 media slot (placeholder pattern when no screenshot), title, summary, description, tag list, links                                                         |
| `Timeline`           | period in mono, title, organisation in dust, body in `--text-3`                                                                                                |
| `Button`             | 3 variants: primary (link fill, inverse text), ghost, plain; 4 px radius                                                                                       |
| `Sky status pill`    | bottom-left, dot + uppercase mono; green only when the renderer is ready                                                                                       |
| `SkyFallback`        | deterministic 900-star canvas drawing + explanation; no animation                                                                                              |

## Content and voice

- Sentences, not marketing fragments. No exclamation marks, no “unleash”, no “journey”.
- Numbers are data: mono, tabular, with units and a source.
- Anything unknown says “Not recorded” and, where relevant, why.
- Placeholder copy is visibly a placeholder (the review checklist lives in `PROJECT_OVERVIEW.md`).

## What not to do

- No starfield wallpaper behind ordinary sections.
- No neon glow on cards, no gradient text, no glassmorphism on every surface.
- No icon set for its own sake; the only glyphs are `✦` and `×`.
- No autoplay motion, parallax scroll-jacking, or animated counters.
- No colour-only state; no hover-only information.
