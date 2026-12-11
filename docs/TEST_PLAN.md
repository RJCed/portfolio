# Test plan

Two kinds of checks: **automated** (run in CI or locally) and **manual** (need a real browser and a
human). The “Already executed” column records what was actually run for this delivery — nothing here
claims a test that was not performed.

## Commands

```bash
npm run typecheck     # tsc -b
npm run lint          # eslint .
npm run format:check  # prettier
npm run test          # vitest run (25 tests)
npm run build         # tsc -b && vite build
npm run verify        # all of the above, in order
npm run dev           # dev server
npm run preview       # production build preview
```

Renderer spike (kept as evidence, not shipped):

```bash
npm run poc:build && npx vite preview --config poc/vite.config.ts --port 5188
```

## Automated coverage

| Area                                                                  | Test                          | Status |
| --------------------------------------------------------------------- | ----------------------------- | ------ |
| Sidereal time vs Meeus worked example (1987-04-10, GMST 13h10m46.37s) | `coordinates.test.ts`         | ✅     |
| Sidereal rate ≈ 15.041°/h                                             | `coordinates.test.ts`         | ✅     |
| Zenith declination = latitude                                         | `coordinates.test.ts`         | ✅     |
| Polaris altitude within 1° of latitude                                | `coordinates.test.ts`         | ✅     |
| Meridian object: az 180, alt = 90 − φ                                 | `coordinates.test.ts`         | ✅     |
| Hour angle −6h → az 90                                                | `coordinates.test.ts`         | ✅     |
| alt/az ↔ RA/Dec round trip (30 combinations)                          | `coordinates.test.ts`         | ✅     |
| Sexagesimal formatting                                                | `coordinates.test.ts`         | ✅     |
| Geolocation success → 2-decimal rounding, source label                | `observer.test.ts`            | ✅     |
| Denied / timeout / unavailable / unsupported                          | `observer.test.ts`            | ✅     |
| WebGL2 / WebGL1-only / throwing canvas detection                      | `types.test.ts`               | ✅     |
| Panel shows credit + source link                                      | `ObjectPanel.test.tsx`        | ✅     |
| Panel shows “Not recorded” for unsourced values                       | `ObjectPanel.test.tsx`        | ✅     |
| Panel flags below-horizon objects                                     | `ObjectPanel.test.tsx`        | ✅     |
| Panel focuses close button, Escape closes                             | `ObjectPanel.test.tsx`        | ✅     |
| Featured list renders all objects and `aria-pressed`                  | `FeaturedObjectList.test.tsx` | ✅     |

Not covered automatically: the adapter itself (it needs WebGL and the network), the layout, contrast,
and the deployment.

## Renderer feasibility — already executed (2026-12-11)

Method: isolated spike `poc/`, production build served by `vite preview`, driven in Chrome through the
DevTools MCP (real trusted clicks; screenshots for visual checks).

| Check                                        | Evidence                                                                |
| -------------------------------------------- | ----------------------------------------------------------------------- |
| Initialises inside React                     | engine `ready`, no console errors                                       |
| Displays astronomical content                | DSS2 star field visible in screenshot                                   |
| Accepts observer latitude/longitude          | Greenwich and Tokyo inputs; view re-centred                             |
| Syncs with current date/time                 | centre RA tracked local sidereal time (156.52° at 05:0x UTC)            |
| Renders the sky from the observer's position | centre Dec = 51.4779 = latitude; altitude of M42 matched computed value |
| Navigation and zoom                          | `gotoRaDec` + `setFoV` changed centre and field (60° → 1.04°)           |
| Identifies/selects an object                 | real click on M42's pixel fired the catalogue handler                   |
| Retrieves information                        | panel: RA 05h 35m 17s, Dec −05° 23′ 28″, alt +6.2°, az 253.2°           |
| Desktop and mobile viewports                 | 1580×895 and 500×844; canvas follows container                          |
| Builds with the project build system         | `npm run poc:build` succeeds                                            |

App-level checks executed the same day: production preview rendered the sky (`status=ready`,
canvas 1425×895), a featured-list click opened the panel with real data, the observer dialog switched
to Tokyo (clock “14:21 Asia/Tokyo · 05:21 UTC”), the mobile layout was inspected at 500×844, and with
WebGL disabled (`getContext` stubbed to null) the fallback and the object list still worked.

## Manual test matrix

### A. Renderer

- [ ] A-1 First load: sky appears within ~4 s on a warm cache; status reads “Live sky”.
- [ ] A-2 Drag the sky (mouse and touch): the view pans; tiles load; no page scroll while dragging.
- [ ] A-3 Wheel/pinch zooms; the survey stays sharp; no white flash.
- [ ] A-4 Click a catalogue marker: the panel opens for that object.
- [ ] A-5 Close the panel: **focus returns to the control that opened it** (currently fails — Phase 1).
- [ ] A-6 With WebGL disabled (`chrome://flags` or a stub): the static fallback appears, the featured
      list opens panels, no error dialog.
- [ ] A-7 Offline after load: existing tiles stay, new ones fail gracefully.

### B. Location

- [ ] B-1 First visit: no permission prompt.
- [ ] B-2 “Use my location” → browser prompt appears only after the click.
- [ ] B-3 Accept: chip shows “Your location”; sky re-centres; clock uses the browser zone.
- [ ] B-4 Deny: message shown, place list still usable, no console error.
- [ ] B-5 Slow/blocked geolocation: timeout message after 10 s.
- [ ] B-6 Choose Tokyo: sky re-centres on Tokyo's zenith; clock reads Asia/Tokyo; UTC unchanged.
- [ ] B-7 Reload: back to the default place (nothing persisted).

### C. Time and astronomy

- [ ] C-1 UTC and local clocks agree with an external source (±1 min).
- [ ] C-2 After 5 minutes, the sky has rotated ~1.25° (compare RA/Dec readout of a fixed star's az).
- [ ] C-3 Hide the tab for 10 minutes: no timer spam in the profiler; on return the clock is current.
- [ ] C-4 Object alt/az matches an independent source (Stellarium, timeanddate) within ~0.5°.
- [ ] C-5 Southern hemisphere place (Sydney): the zenith dec is negative and the sky is right-side up
      in the sense that Canopus/Polaris visibility inverts.

### D. Information and attribution

- [ ] D-1 Every object opens; no blank panel.
- [ ] D-2 Fields with no source read “Not recorded”.
- [ ] D-3 Image credit and source link are visible without scrolling past the image.
- [ ] D-4 Vega's caption says “Artist Concept”.
- [ ] D-5 Betelgeuse shows the third-party-credit warning.
- [ ] D-6 The footer names Aladin Lite, CDS, SIMBAD and NASA; Aladin's own logo/link is visible.
- [ ] D-7 Nothing in the UI claims a measurement the catalogue does not contain.

### E. Responsive and visual

- [ ] E-1 320 px width: no horizontal scroll; hero copy readable; list single column.
- [ ] E-2 200 % browser zoom: layout reflows without clipping.
- [ ] E-3 Object panel as a bottom sheet on mobile: close button reachable, content scrolls inside.
- [ ] E-4 Landscape phone: hero content does not hide behind the header.
- [ ] E-5 All text ≥ 4.5:1 over the sky (spot-check with a contrast picker on the brightest frame).

### F. Accessibility

- [ ] F-1 Keyboard-only pass: skip link, nav, observer dialog, featured list, panel, close.
- [ ] F-2 Screen reader (NVDA or VoiceOver): sky is silent, list announces name + kind, panel announces
      its title, credits are read.
- [ ] F-3 `prefers-reduced-motion: reduce`: no transition longer than a frame; no smooth scroll.
- [ ] F-4 axe-core (browser extension or `@axe-core/cli`) on Home with the panel open: zero
      serious/critical violations.
- [ ] F-5 Windows forced-colors mode: controls remain visible.

### G. Build and deployment

- [ ] G-1 `npm run verify` passes from a clean `npm ci`.
- [ ] G-2 `dist/` has no absolute `/src` references and no source maps in production if not wanted.
- [ ] G-3 GitHub Pages subpath: build with `VITE_BASE_PATH=/<repo>/`, confirm HTML, JS, fonts and
      **the embedded WASM** load (the WASM is a `data:` URI, so this should be a non-event).
- [ ] G-4 No API keys in the bundle (`grep -r "api[_-]key" dist/`).
- [ ] G-5 Vercel/Netlify: SPA rewrite not required (single page, hash links only).
- [ ] G-6 Cache headers: immutable for hashed assets; short for `index.html`.

## Regression risks worth knowing

| Risk                           | Watch for                                                                                   |
| ------------------------------ | ------------------------------------------------------------------------------------------- |
| Aladin upgrade changes the API | `A.init`, `catalog.onClick`, `selectObjects`, `graphicOverlay.add` order                    |
| Container sizing               | canvas 1 px tall if the host loses an explicit height                                       |
| Duplicate mounts               | two engines in dev under StrictMode; check the canvas count (expect 2 canvases, one engine) |
| Time zone regression           | clock showing browser zone instead of the observing place                                   |
| Data drift                     | rebuilding the catalogue without re-running the SIMBAD queries                              |
| Licence drift                  | an image added without its credit/rights fields                                             |
