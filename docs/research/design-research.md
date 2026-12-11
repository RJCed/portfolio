# Design research — premium interactive planetarium portfolio

Agent C · 2026-12-11 · every number below was read from the linked source or computed, not remembered.

## 0. What the references actually do

| Source (verified)                                                                                                                                                                                | Verified design facts                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Take / reject                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Stellarium Web** — [live](https://stellarium-web.org/) `<title>Stellarium Web Online Star Map</title>`, [source](https://github.com/Stellarium/stellarium-web-engine) (`LICENSE-AGPL-3.0.txt`) | GUI is one full-viewport overlay with `.click-through{pointer-events:none}` and `.get-click{pointer-events:all}` ([App.vue](https://github.com/Stellarium/stellarium-web-engine/blob/master/apps/web-frontend/src/App.vue)). Info panel `top:48px;left:0;width:380px;max-width:calc(100vw-12px)`. Bottom bar full-width, centred, `bottom:0`. Layer toggles are 42×42, icon `filter:opacity(.5)` → `opacity(1)` when on; label appears on hover only. Time: `mdi-history` (now), play/pause, up/down with `@mousedown` press-and-hold speed. Search: magnifier prefix, ESC + click-outside reset, 2-line autocomplete. | **Take** click-through overlay, 380px panel, bottom-centred layer bar, press-and-hold time speed. **Reject** hover-only labels, no `:focus-visible`, no visible speed value. **Do not copy code — AGPL-3.0.**                                                       |
| **Aladin Lite** — [docs](https://cds-astro.github.io/aladin-lite/), [css](https://raw.githubusercontent.com/cds-astro/aladin-lite/develop/src/css/aladin.css), LGPL-3.0                          | `[data-theme=dark]{--bg-color:black}`; `.aladin-box{position:absolute;padding:.3rem;width:min-content;border:…}`; separate floating boxes (Goto, Cone search, **Stack**, HiPS, Status); `examples/al-ui-off.html` proves the UI is fully removable. Old doc URL `aladin.cds.unistra.fr/AladinLite/doc/` now 404.                                                                                                                                                                                                                                                                                                       | **Take** independent edge-anchored boxes that each open/close; a "layer stack" with per-layer visibility. **Reject** `width:min-content` (reflows as data changes → layout thrash), default monospace.                                                              |
| **100,000 Stars** — [live](https://stars.chromeexperiments.com/), [style.css](https://stars.chromeexperiments.com/styles/style.css)                                                              | DOM labels live in `#css-camera` **over** `#glContainer` — the sky is canvas, every label is real DOM. Body `#000`, 14/20, Lora serif; labels Lekton mono. Detail panel `rgba(0,0,0,.75)`, **560px** wide, full-height left. Title 42/60 italic, `border-bottom:1px solid rgba(255,255,255,.75)`. Transitions `opacity .5s` / `.25s`. Label legibility = `text-shadow:0 0 3px #fff, 0 0 10px #000` (tight light halo + wide dark halo).                                                                                                                                                                                | **Take** DOM-over-canvas, 560px panel, 42/60 display, the two-halo text shadow, 250/500ms transitions. **Reject** `#000` flat, `text-shadow:0 0 7px rgba(255,255,255,.7)` on white text (kills contrast), `oncontextmenu="return false"`, 2s infinite `aura` pulse. |
| **Bruno Simon** — [live](https://bruno-simon.com/) `<title>Bruno's</title>`                                                                                                                      | Full-viewport WebGL portfolio; overlay chrome is tiny; Amatic SC + Nunito.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Take: chrome never exceeds ~10% of viewport.                                                                                                                                                                                                                        |
| **Immersive Garden** — [live](https://immersive-g.com/)                                                                                                                                          | Full-bleed `<canvas>`, PSTimes + HelveticaNeue; **`prefers-reduced-motion` does not appear in the served HTML** (0 hits). Same for [mapoftheuniverse.net](https://mapoftheuniverse.net/).                                                                                                                                                                                                                                                                                                                                                                                                                              | Even premium immersive sites skip reduced-motion → doing it properly is a differentiator, not table stakes.                                                                                                                                                         |

## 1. Visual system

### 1.1 Colour

```css
:root {
  /* deep-space ramp — adjacent steps are 1.02–1.08:1, deliberately invisible as bands */
  --sky-900: #05070f;
  --sky-800: #080b16;
  --sky-700: #0c1020;
  --sky-600: #11162a;
  --sky-500: #171d36;
  /* translucent panels (always give a solid fallback) */
  --surface-1: rgb(11 15 28/0.72);
  --surface-2: rgb(17 22 40/0.84);
  --surface-3: rgb(8 11 20/0.92);
  --surface-solid-1: #0b0f1c;
  --surface-solid-2: #111628;
  --surface-solid-3: #171d36;
  --surface-solid-4: #1e2742;
  /* nebula accents: H-alpha 656nm, OIII 501nm, dust/starlight */
  --accent-emission: #ff6b8f;
  --accent-oxygen: #3dd9b8;
  --accent-dust: #f0b45e;
  --accent-link: #7fd8ff;
  --text-1: #edf1fa;
  --text-2: #b4bfd4;
  --text-3: #9aa6be;
  --text-inverse: #05070f;
  --border-subtle: #3b445f;
  --border-default: #535f7f;
  --border-strong: #616e92;
}
```

Rule: **never pure `#000`** (it makes every panel need an outline to exist) and **never pure `#FFF`** text (halation on OLED). No purple/indigo anywhere — that is the default AI palette.

**Contrast, computed with the WCAG sRGB formula.** Worst case = panel composited over the brightest plausible sky `#2A3352` → `rgb(11 15 28/.72)` gives `#14192B`.

| Token           | Hex       | on `--sky-900` | on `--surface-1` worst case | on `--surface-2` worst | on solid `#1E2742` |
| --------------- | --------- | -------------- | --------------------------- | ---------------------- | ------------------ |
| text-1          | `#EDF1FA` | 17.79          | **15.42**                   | 15.10                  | 13.04              |
| text-2          | `#B4BFD4` | 10.87          | **9.42**                    | 9.22                   | 7.97               |
| text-3          | `#9AA6BE` | 8.21           | **7.12**                    | 6.97                   | 6.02               |
| accent emission | `#FF6B8F` | 7.43           | **6.44**                    | 6.30                   | 5.44               |
| accent oxygen   | `#3DD9B8` | 11.32          | **9.82**                    | 9.61                   | 8.30               |
| accent dust     | `#F0B45E` | 10.92          | **9.47**                    | 9.27                   | 8.00               |
| accent link     | `#7FD8FF` | 12.62          | **10.94**                   | 10.71                  | 9.25               |

All pass WCAG 2.2 §1.4.3 AA (4.5:1) and most pass AAA (7:1) even in the worst case. Two hard rules fall out of the maths:

- **On an accent fill use `--text-inverse`** `#05070F`: 11.32 (oxygen), 10.92 (dust), 7.43 (emission), 12.62 (link). `--text-1` on those fills **fails**: 1.57 / 1.63 / 2.39.
- **Borders that must be perceivable get `--border-strong` `#616E92`** = 3.45:1 vs the worst-case panel (§1.4.11 needs 3:1). `--border-subtle` is 1.81 — decorative separators only, never the sole cue for a control or state.

### 1.2 Type — three OFL families, self-hosted

| Role                  | Family             | Licence (verified)                                | Axes (google/fonts `METADATA.pb`)   | Self-host                                            |
| --------------------- | ------------------ | ------------------------------------------------- | ----------------------------------- | ---------------------------------------------------- |
| Display / h1–h2       | **Newsreader**     | OFL (`google/fonts/ofl/newsreader/OFL.txt` → 200) | `wght 200–800`, `opsz 6–72`, italic | `@fontsource-variable/newsreader@5.3.1`, OFL-1.1     |
| UI + body             | **Inter**          | OFL (`ofl/inter/OFL.txt` → 200)                   | `wght 100–900`                      | `@fontsource-variable/inter@5.3.1`, OFL-1.1          |
| Data / labels / codes | **JetBrains Mono** | OFL (`ofl/jetbrainsmono/OFL.txt` → 200)           | `wght 100–800`                      | `@fontsource-variable/jetbrains-mono@5.3.1`, OFL-1.1 |

(Substitute **Geist / Geist Mono** — [vercel/geist-font](https://github.com/vercel/geist-font) `LICENSE.txt`, "SIL Open Font License, Version 1.1", `@fontsource-variable/geist@5.3.1` — if you want a geometrically tighter UI face. Do **not** pick Instrument Serif for a scale: it ships 400 + italic only, no variable axis.)

| Token        | Size / line-height          | Weight, tracking                    | Use                          |
| ------------ | --------------------------- | ----------------------------------- | ---------------------------- |
| `display-xl` | 72/76 (`4.5rem`)            | Newsreader 300, opsz 72, `-0.02em`  | hero name (desktop)          |
| `display-l`  | 48/54                       | Newsreader 300, opsz 48, `-0.015em` | section openers              |
| `h2`         | 32/40                       | Newsreader 400, opsz 32, `-0.01em`  | section titles               |
| `h3`         | 22/30                       | Inter 600, `-0.01em`                | card titles, panel titles    |
| `body-l`     | 17/28                       | Inter 400                           | ledes, max 62ch              |
| `body`       | 15/24                       | Inter 400                           | default prose (mobile 16/26) |
| `small`      | 13/20                       | Inter 400, `--text-2`               | captions, meta               |
| `micro`      | 11/16, `+0.08em`, uppercase | JetBrains Mono 500, `--text-3`      | eyebrows, axis labels        |
| `data`       | 13/18, `tabular-nums`       | JetBrains Mono 400                  | RA/Dec, magnitudes, times    |

Mobile: `display-xl` → 40/44, `display-l` → 32/38, `h2` → 26/32. **Inputs ≥16px or iOS zooms on focus.** Numerals in the time bar and data tables must be `font-variant-numeric: tabular-nums` so live values don't jitter.

### 1.3 Space, radius, border, glow, motion

- **Spacing (4px base):** `4 8 12 16 24 32 48 64 96 128` (`--space-1..10`). No off-scale values. Panel padding `20` desktop / `16` mobile.
- **Radii:** `2` chip · `4` input/button · `6` card · `10` panel/modal · `999` status dot only. **Cap at 10px** — `rounded-2xl` everywhere is the single clearest AI tell.
- **Borders:** 1px everywhere. 2px is reserved for the focus ring and nothing else.
- **Glow budget: zero at rest.** Star glow belongs to the shader, not CSS. One glow per view, only on live/selected: `0 0 0 1px rgb(127 216 255/.35), 0 0 24px -6px rgb(127 216 255/.45)`. Never stack 3-layer shadows on cards. The one text glow allowed is the sky-label halo: `text-shadow: 0 0 2px rgb(237 241 250/.9), 0 0 8px rgb(5 7 15/.95)` (100,000 Stars ships `0 0 3px #fff, 0 0 10px #000`; tightened for our smaller type).
- **Motion tokens:** `--dur-1:120ms` (hover/press) `--dur-2:200ms` (panel in, focus ring) `--dur-3:320ms` (panel slide, reveal) `--dur-4:600ms` (sky layer crossfade) `--dur-5:800ms` (camera move). `--ease-out:cubic-bezier(.16,1,.3,1)` for entrances, `--ease-in-out:cubic-bezier(.65,0,.35,1)` for moves, `linear` for anything continuous. Anchored on the 250ms/500ms pair 100,000 Stars actually ships.

## 2. Layout

**Hero.** Sky is one `position:sticky; top:0; height:100dvh` stage inside a `100dvh` wrapper; the next container is `position:relative; z-index:1` and scrolls over it. Text lives in **columns 1–5 of 12 (max 560px)** — the same width 100,000 Stars gives its detail panel — with a hard scrim under it:
`background:linear-gradient(90deg,#05070F 0%,rgb(5 7 15/.92) 38%,rgb(5 7 15/0) 72%)`. The right 7 columns stay pure sky. Nav floats over sky at scroll 0 (transparent), picks up `--surface-1` + 1px `--border-subtle` once `scrollY > 8`.

**Sky persistence across sections — pick "dock", not "fixed-everything".** A `sticky` stage + a per-section named viewpoint (`hero → M31`, `projects → Pleiades`, `writing → LMC`) driven by `IntersectionObserver`; camera tween `--dur-5`. Reasons this beats the alternatives: native scrollbar and find-in-page keep working, deep links (`#projects`) still land, and there is exactly one canvas + one renderer. **Fade** is the cheap fallback (sky → `--sky-900` after hero, re-enter before the footer) if the canvas is too expensive. **Reject scroll-jacking** — intercepting wheel/touch to drive the camera breaks keyboard paging and screen readers, and is the #1 tell of a template.

**Mobile (≤640px).** Full-bleed fixed sky is wrong here: a 390×844 viewport leaves no room for text once the nav (52px) and time bar (44px + insets) are placed. Use a **55dvh sky band** pinned to the top, content scrolling beneath a gradient join, and cap `devicePixelRatio` at 2 (1.5 on low-tier). Panels become bottom sheets. Keep a persistent "List view" link.

```css
@supports (height: 100dvh) {
  .stage {
    height: 100dvh;
  }
} /* fallback height:100vh above */
```

## 3. Component specs

| Component                | Spec                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Top nav**              | 56px (52 mobile), `--surface-1` after scroll, 1px `--border-subtle` bottom. Max-width 1200px, gutter 24. Left: wordmark Newsreader 400/18. Right: ≤4 links Inter 500/15 `--text-2` → `--text-1` on hover, one primary CTA. Mobile: wordmark + 44px menu button → full-height sheet.                                                                                                                                                                                      |
| **Time/location bar**    | Desktop: 44px, bottom-centre, `--surface-2`, radius 10, 1px `--border-subtle`, `padding 0 12`, gap 8. `[◎ location] [2026-12-11 21:40 UTC] [play/pause] [‹ 30× ›] [Now] [Layers ▾]`. Always render the **real** value; press-and-hold on the speed arrows (Stellarium-verified `@mousedown`) but Enter/Space must also step ×2. Pause button pauses the canvas loop too (§2.2.2).                                                                                        |
| **Object info panel**    | 380px (Stellarium-verified), `top:72px; right:16px`, `--surface-2`, radius 10, padding 20. Header: 44px glyph + name Newsreader 24/30 + type Inter 13 `--text-3`; close = 44×44 icon button, `aria-label="Close object details"`. Rows: 4/8 grid, label Inter 13 `--text-3` / value mono 13 `--text-1` tabular, 1px `--border-subtle` between. >3 aliases collapse to a "+N more" disclosure (Stellarium ships `mdi-dots-horizontal` here).                              |
| **Unavailable state**    | Panel still opens. Keep the name, then a bordered inset (`--surface-solid-2`, `--border-default`): `role="status"`, one-line **cause** ("You're offline." / "This browser can't render the 3D sky." / "Object data didn't load."), one **real action** ("View featured objects", "Retry"), and a `<details>` listing what would appear. Sky degrades to a static rendered frame + the featured list. Never an empty card, never an endless spinner, never "Coming soon". |
| **Featured-object list** | The **primary** non-canvas path, not a fallback: first focusable element after the hero is "Skip the sky → this list". `<ul>` of 12 rows, `name · catalog id (mono) · type · magnitude`, ≥48px rows, whole row is one `<a href="#/object/<id>">`. Same data object the canvas consumes — no drift. Reachable, greppable, printable.                                                                                                                                      |
| **Project card**         | `--surface-1`, radius 6, 1px `--border-subtle`, padding 24, **no shadow at rest**. Eyebrow `micro` mono `01 — INTERFACE`; title Inter 600/20/28; body 15/24 `--text-2`; mono stack row; the whole card is one link. Hover = border → `--border-strong` + 1px inset top highlight. **No scale, no lift, no glow.**                                                                                                                                                        |
| **Section heading**      | `micro` eyebrow + `h2` + optional 62ch lede in `--text-2`. Optional hairline `--border-subtle` that stops at column 6 — a full-bleed rule reads as a template.                                                                                                                                                                                                                                                                                                           |
| **Buttons / links**      | Primary: `--accent-oxygen` fill, `--text-inverse` text, radius 4, height 40 (44 mobile), Inter 500/15, padding 0 20; hover = 8% black overlay so the token pair stays AA. Secondary: 1px `--border-strong`, text `--text-1`, hover bg `rgb(127 216 255/.08)`. Prose links: `--accent-link`, `text-underline-offset:3px`, **underline always visible** (colour alone is not a cue, §1.4.1).                                                                               |
| **Focus**                | `:focus-visible{outline:2px solid var(--accent-link); outline-offset:2px}` — 10.94:1 on the worst-case panel. On sky hotspots add an inner 1px `--sky-900` ring so the ring survives over a bright star. Never `outline:none` without a replacement. `scroll-margin-block:88px` on every anchor so the sticky bar can't obscure focus (§2.4.11).                                                                                                                         |

## 4. Motion

**Animates:** camera tween between named viewpoints (800ms, cancellable on fast scroll); panel in/out (opacity + 8px `translateY`, 200ms out / 320ms in); one-shot 600ms ring pulse on object select; sky parallax **<1px amplitude, linear, ≥60s loop** or nothing; hover changes colour/border only at 120ms.

**Must not animate:** anything that changes layout on hover (font-weight/size, card scale); infinite glows or pulses on chrome; random per-star twinkle; a camera drift that never stops (§2.2.2 requires pause after 5s); animated `backdrop-filter`; fake progress bars that jump 0→100.

**`prefers-reduced-motion: reduce`** ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion): "minimize non-essential motion"; "scaling or panning large objects can be vestibular motion triggers"): freeze the canvas to one rendered frame, make camera changes **cuts not tweens**, drop parallax and twinkle, keep opacity fades ≤120ms (fades are not vestibular triggers; large pans and scales are). Ship an **in-app "Reduce motion" switch** in the layers menu as well — many users who hate drift still have the OS setting off. Persist to `localStorage`, respect `no-preference` as the default.

**"Generic space template" tells — do not ship:** purple→indigo gradient hero over a starfield PNG; glowing nebula blobs behind a `rounded-3xl` glass card; `animate-pulse` dots and CSS-twinkling stars; monospace used for all copy "to look technical"; uppercase letterspaced nav labels and tracked body text; a floating astronaut / rocket emoji; scroll-jacking; six identical cards with icon-in-a-circle headers; invented counters ("5+ years", "∞ commits"); centred hero + "To infinity and beyond"; 4-layer drop shadows; a "loading the cosmos…" bar.

## 5. Accessibility

**Keyboard model for the canvas.** The `<canvas>` gets `aria-hidden="true"` and is **not** focusable; its output is mirrored as real DOM (the 100,000 Stars `#css-camera` pattern). Every object on screen is an absolutely-positioned `<button>` in DOM order = reading order, so Tab walks the sky left-to-right and each name is announced. A `role="group"` wrapper carries `aria-roledescription="interactive sky"` and `aria-describedby` pointing at a visible one-line help. Only if you need direct manipulation: `role="application"` **plus** a printed key contract (arrows pan, `+`/`-` zoom, `Home` reset) and that help text — never a silent `role="application"`. Escape closes the panel and returns focus to the invoking marker. Announce selection with `<div role="status" aria-live="polite">`: "Selected M31, Andromeda Galaxy, magnitude 3.4" — the canvas cannot speak.

**Modal focus management.** Desktop = **non-modal** `<aside aria-labelledby>` (sky stays usable); mobile = native `<dialog>` + `showModal()`, which makes the rest inert and routes Escape to the `cancel` event ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)). Per MDN, put `autofocus` on the element the user should hit first (here: the close button), record `document.activeElement` before opening and restore it on close, and give `dialog::backdrop` a literal `rgb(5 7 15/.72)` (don't rely on custom-property inheritance into the backdrop). Both variants need a 44px close target (§2.5.8 floor is 24×24; 44 is the house rule).

**Text over sky, in order:** (1) body copy never sits on bare sky — it sits on `--surface-*` or inside the hero scrim; (2) floating labels use the two-halo shadow above plus weight ≥500; (3) the shader applies a vignette + luminance clamp in the regions fixed chrome occupies, so the sky is darkest exactly where text lands; (4) never use `backdrop-filter: blur()` as the contrast mechanism — pair it with a tinted background at all times; (5) offer a "High-contrast labels" toggle (opaque plates) instead of relying on `prefers-contrast`, whose support I did not verify.

Also: pause the loop on `visibilitychange`; honour `navigator.connection.saveData` with the static sky; `<html lang>`, `<header>/<nav>/<main>/<footer>` landmarks; one `<h1>`.

## Confidence and unknowns

- **High confidence (read from source or computed here):** all Stellarium/Aladin/100,000-Stars numbers and class names; every contrast ratio (own WCAG sRGB implementation, worst case explicitly defined); font licences and npm versions (registry + `google/fonts` `OFL.txt` + `geist-font` `LICENSE.txt`); WCAG 2.2 criteria text and levels; `animation-timeline` compat (BCD + live Chrome/Firefox version feeds on 2026-12-11).
- **Medium:** the 55dvh mobile sky band and 560px hero measure are judgement calls anchored on verified panel widths, not measured on a real device.
- **Unknown / not verified:** `prefers-contrast` and `prefers-reduced-transparency` support (BCD endpoints 404'd — treat as progressive enhancement only); [neal.fun/size-of-space](https://neal.fun/size-of-space/) (Cloudflare interstitial) and [tng-project.org](https://www.tng-project.org/) (timeout) — excluded as references; `immersive-g.com` / `mapoftheuniverse.net` reduced-motion was checked only in served HTML, bundles were not fetched; no screenshot or pixel audit was performed on any site — layout claims come from shipped CSS/DOM, not from looking.
- **Licence caution:** Stellarium `stellarium-web-engine` is **AGPL-3.0** and Aladin Lite is **LGPL-3.0**. Patterns may be reimplemented; their code must not be copied into a static portfolio.
