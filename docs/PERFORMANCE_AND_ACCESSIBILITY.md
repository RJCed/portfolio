# Performance and accessibility

## Measured baseline

`npm run build` on 2026-12-11 (Vite 8.4.1 / Rolldown, Node 26.13.1):

| Asset                           | Size         | Gzip         |
| ------------------------------- | ------------ | ------------ |
| `index-*.js` (application)      | 259.07 kB    | **80.72 kB** |
| `aladin-*.js` (lazy chunk)      | 2,614.82 kB  | 844.59 kB    |
| `index-*.css`                   | 26.41 kB     | 7.36 kB      |
| 3 variable font subsets (woff2) | 232 kB total | —            |

The engine is **not** in the initial payload: the app imports it only from inside
`AladinSkyRenderer.mount()` via `await import('aladin-lite')`. The sky is visible after the chunk
arrives; until then the hero shows its own dark background and a “Loading sky renderer…” status.

## Loading strategy

1. **Code splitting is structural, not incidental.** The adapter is the only module importing Aladin,
   so the bundler cannot pull it into the entry chunk.
2. **Single instance.** `useSkyRenderer` creates one renderer per container and destroys it on
   unmount. React StrictMode's double effect in development mounts → destroys → mounts; only one
   live instance remains, and no context is leaked.
3. **No remount on data changes.** Observer and time are pushed into the adapter; re-creating the
   engine would re-download tiles and leak a WebGL context.
4. **No React in the render loop.** The engine renders; React re-renders at most every 30 s (clock),
   plus on selection.
5. **Hidden tab = no work.** The astronomical clock stops on `visibilitychange`; on return it ticks
   once and restarts.
6. **Resize is cheap.** A `ResizeObserver` on the host calls `renderer.resize()`, which re-emits one
   `resize` event; no polling.
7. **Images** are `loading="lazy" decoding="async"`, and only exist inside an opened panel.
8. **Fonts** are self-hosted woff2 subsets; no render-blocking third-party CSS.

## Budgets and what to watch

| Metric                   | Budget                            | Now                            |
| ------------------------ | --------------------------------- | ------------------------------ |
| Initial JS (gzip)        | ≤ 100 kB                          | 80.7 kB                        |
| CSS (gzip)               | ≤ 15 kB                           | 7.4 kB                         |
| Sky chunk                | tracked, not budgeted             | 844 kB gzip (engine, one-time) |
| Time to interactive hero | ≤ 2 s on a mid-range laptop       | not measured                   |
| Frame rate while panning | ≥ 50 fps desktop, ≥ 30 fps mobile | not measured                   |
| Runtime memory           | stable after 5 min of panning     | not measured                   |

The engine chunk is the elephant. Mitigations if it becomes a problem: serve it from a CDN with
immutable caching, preconnect to `alasky.cds.unistra.fr`, or replace the renderer with a lighter
custom canvas (the adapter boundary exists precisely to allow this).

## WebGL limitations

- Aladin Lite needs **WebGL2** (Rust/WASM core). WebGL1-only devices get the static fallback.
- The WASM core is embedded in the JS bundle as a `data:` URI, so there is no `.wasm` MIME or path
  problem — but the 844 kB gzip download is unavoidable.
- Tiles come from CDS over the network; a slow connection shows progressively, not blank.
- `preserveDrawingBuffer` is off, so canvas readback (screenshots via `getImageData`) reads black;
  this is expected and is why visual verification used real screenshots.
- Some browsers block WebGL in private mode or under fingerprinting protection; the fallback covers it.

## Mobile

- Layout switches at ≤ 48 rem: single column, nav disclosure, bottom-sheet panel.
- The sky container is sized by CSS (`width/height: 100%`), not by viewport units, so mobile browser
  chrome resizing does not break the canvas.
- Touch pan/zoom is the engine's; the object list and panel are ordinary DOM controls, so the
  experience does not depend on precise touch aiming.
- The featured list is a comfortable single column of 44 px-tall targets.
- Not yet done: a “data saver” mode that loads a lower-resolution survey or the static fallback on
  slow connections (`navigator.connection.saveData`).

## Reduced motion

- Global `prefers-reduced-motion: reduce` block collapses transitions and animations to ~0 ms and
  disables smooth scrolling.
- The static fallback never animates.
- The live sky only moves when the visitor moves it or when the clock re-centres on selection; there
  is no idle camera drift.

## Accessibility

### Structure

- One `h1` (the name), `h2` per section, `h3` for cards and sub-blocks.
- Landmarks: `header`, `nav[aria-label="Sections"]`, `main`, `footer`, plus `role="dialog"` panels.
- Skip link to `#main`, visible on focus.

### The sky is not the only way in

The canvas is `aria-hidden="true"`. Every object it can show is also a button in the
`FeaturedObjectList`, which opens the same panel with the same data. This is the primary accessible
path, not a fallback: a screen-reader visitor never has to interact with WebGL.

### Keyboard model

| Element       | Keys                                                                           |
| ------------- | ------------------------------------------------------------------------------ |
| Header nav    | Tab / Enter; mobile disclosure is a button with `aria-expanded`                |
| Observer chip | Enter/Space opens the native dialog; Escape closes; focus returns to the chip  |
| Featured list | Tab to each button; Enter/Space selects; `aria-pressed` reflects the selection |
| Object panel  | Focus moves to the close button on open; Escape closes; content is scrollable  |
| Sky canvas    | Not focusable, intentionally — the list is the equivalent                      |

Known gap: focus is **not** returned to the originating button when the panel closes. Fix is a ref to
the triggering element (`TEST_PLAN.md` A-4).

### Semantics and state

- Selection is signalled by `aria-pressed`, a border colour change and a background tint — never by
  colour alone.
- Alt/az values read as text (“+42.7° · 137°”); “below the horizon” is spelled out.
- The live status line is `aria-live="polite"`; on mobile it is visually hidden but still announced.
- Images have alt text (the NASA title) and a visible credit line; artist's concepts are labelled in
  the title.

### Contrast

All text tokens meet WCAG 2.2 AA over the panel's worst-case composite; most meet AAA. Ratios are in
`DESIGN_SYSTEM.md`. Borders that carry meaning use `--border-strong` (3.45:1).

### Not yet verified

- axe-core / pa11y audit (no violations measured yet).
- Screen-reader walkthrough (NVDA/VoiceOver).
- 200 % zoom and 320 px reflow.
- Forced-colors mode.
