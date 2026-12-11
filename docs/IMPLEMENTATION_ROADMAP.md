# Implementation roadmap

Phases are ordered so that each one ends in something demonstrable. “Done” means merged with the
verification listed, not “code written”.

## Phase 0 — Foundation (this delivery) ✅

Tasks completed:

- Repository, toolchain (Vite 8, React 19, TypeScript 5.9, ESLint 10 flat config, Prettier, Vitest),
  scripts, `.gitignore`, `.env.example`.
- `project-bootstrap` workflow: inspect, scaffold, docs, environment, quality gates.
- Astronomy layer: sidereal time, zenith, equatorial↔horizontal, formatting, unit tests.
- Sky boundary + Aladin adapter + fallback + accessible object list.
- Observer flow (default, manual, geolocation with all failure states), zoned clocks.
- 10-object catalogue from verified SIMBAD queries; NASA imagery with credits.
- Documentation set and the renderer feasibility spike.

Acceptance: `npm run verify` passes; dev server and production preview render the sky; a real click
selects an object; the fallback works with WebGL disabled; mobile layout holds.

## Phase 1 — Content and renderer hardening (next)

**Goal: a launchable portfolio around the existing sky.**

1. Replace every placeholder in `profile.ts`; add real projects with screenshots.
2. Curate 10 object descriptions (original text or licensed copy, with the licence recorded).
3. Derive constellation values at build time from `VI/42` (Roman 1987) with a validated
   implementation, or drop the row.
4. Restore focus to the triggering control when the panel closes.
5. Run axe-core and a screen-reader pass; fix what they find.
6. Remove the `poc/` spike from the delivery once the report is archived (or keep it under
   `docs/evidence/`).
7. CI: typecheck, lint, test, build on push; deploy to GitHub Pages with
   `VITE_BASE_PATH=/<repo>/`, verify assets and the embedded WASM work on the subpath.

Acceptance: no placeholder text visible; axe clean on Home + open panel; deployed URL loads the sky
and a panel; Lighthouse performance ≥ 85 mobile with the sky mounted.

## Phase 2 — True local sky

**Goal: close the gap between “centred on your zenith” and “your sky”.**

1. Evaluate a horizontal view: constellation geometry (public `VI/49` / Stellarium skyculture data),
   planets (an ephemeris library, e.g. `astronomy-engine`), and a horizon mask.
2. Decide between (a) a second renderer adapter with `horizontalProjection: true`, (b) a projected
   overlay drawn in the equatorial engine, or (c) Stellarium Web Engine if the AGPL/commercial
   licence trade-off is acceptable.
3. Implement constellation lines and labels behind a capability flag; hide them where unsupported.
4. Add planets as a computed catalogue layer (positions from an ephemeris, not a static list).
5. Add a dark-sky/ground treatment only if it can be done without hiding the survey imagery.

Acceptance: a visitor can see the horizon orientation and at least constellations or planets; the
adapter interface grows only if the capability is real; performance stays within budget.

## Phase 3 — Sky interaction depth

1. Search by name (local index first; live SIMBAD only as an explicit enhancement).
2. Time controls: pause, ±1 h, ±1 day, reset; a visible “simulated time” state.
3. Fullscreen.
4. Shareable view state in the URL (`?ra=&dec=&fov=&lat=&lon=&t=`), privacy-preserving: no
   coordinates persisted unless the visitor copies the link.
5. Hover affordance and a selected-object reticle that works with the keyboard list.

Acceptance: each control is keyboard operable, announced, and reflected in the URL; no layout shift.

## Phase 4 — Craft and robustness

1. Empty/error states reviewed with real failure injection (offline, blocked tiles, blocked WebGL).
2. Image rehosting + responsive `srcset` for object photography.
3. Performance pass with real measurements (frame time, memory, cold load) on a low-end Android.
4. CSP, including `connect-src` that blocks the engine's startup logger (see
   `PRIVACY_AND_GEOLOCATION.md`).
5. Print stylesheet and a no-JS page for the portfolio content.
6. Content update guide for the site owner (one page, in `README.md`).

Acceptance: documented measurements; CSP enforced without breaking tiles; owner can edit content
without touching components.

## Cross-cutting backlog

| Item                             | Why it matters                   | Owner         |
| -------------------------------- | -------------------------------- | ------------- |
| CDS licence wording re-check     | attribution currently unverified | content/legal |
| NASA image rights for Betelgeuse | credit names a third party       | content       |
| Sirius/Polaris imagery           | two records have no image        | content       |
| Mobile GPU measurement           | unmeasured risk                  | engineering   |
| Time-zone lookup for geolocation | VPN users can see a wrong clock  | engineering   |
| i18n                             | not required for MVP             | later         |

## Sequencing rationale

The sky is the differentiator, but the portfolio is the deliverable. Phase 1 makes the site
_complete_ with the current renderer before investing in a second engine. Phase 2 is the risky one
and is deliberately isolated behind the adapter, so a failed evaluation does not cost the site.
