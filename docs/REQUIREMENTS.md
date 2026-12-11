# Requirements

Status legend: **MVP** = must exist for the first public release; **Later** = planned; **Optional** =
nice to have. `Implemented` marks what this foundation already does.

## Functional requirements

### Sky rendering

| ID    | Requirement                                                                       | Priority | Status                                                                  |
| ----- | --------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------- |
| FR-1  | Render a real astronomical sky (not a synthetic starfield) as the page background | MVP      | Implemented (DSS2 survey via Aladin Lite)                               |
| FR-2  | Centre the view on the zenith of the observing location at the current instant    | MVP      | Implemented                                                             |
| FR-3  | Pan and zoom the sky with mouse, touch and trackpad                               | MVP      | Implemented (engine built-in; not machine-verified, see `TEST_PLAN.md`) |
| FR-4  | Overlay the local horizon for the observer and time                               | MVP      | Implemented as a computed equatorial polyline; visible at wide fields   |
| FR-5  | Show constellation lines and labels                                               | MVP      | **Missing** — no engine support in Aladin; roadmap phase 2              |
| FR-6  | Show planets at their current positions                                           | Later    | Not started; needs a planet ephemeris and a catalogue layer             |
| FR-7  | Object search by name                                                             | MVP      | Not started (featured list only)                                        |
| FR-8  | Fullscreen sky                                                                    | Later    | Not started                                                             |
| FR-9  | Display local time (of the observing location) and UTC                            | MVP      | Implemented                                                             |
| FR-10 | Live clock; sky follows the current time                                          | MVP      | Implemented (30 s tick, paused when the tab is hidden)                  |
| FR-11 | Time travel (set/pause/speed)                                                     | Later    | Not started                                                             |

### Objects and information

| ID    | Requirement                                                                                                | Priority | Status                                                    |
| ----- | ---------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------- |
| FR-12 | Selecting a rendered object opens its record                                                               | MVP      | Implemented (click handler on the catalogue layer)        |
| FR-13 | Non-canvas path to the same records (keyboard/screen reader)                                               | MVP      | Implemented (featured list)                               |
| FR-14 | Record shows name, catalogue ids, type, RA/Dec, magnitude, distance, size, spectral type, image and credit | MVP      | Implemented, with `Not recorded` for unsourced fields     |
| FR-15 | Type-specific presentation (star vs nebula/galaxy vs planet)                                               | MVP      | Implemented for star/extended objects; planets not yet    |
| FR-16 | Link to the underlying data and image source                                                               | MVP      | Implemented (SIMBAD, image source page)                   |
| FR-17 | Descriptions for each object                                                                               | MVP      | **Missing** — `description: null`; content task           |
| FR-18 | Panel closes with a button, Escape, and returns focus                                                      | MVP      | Implemented (close button focused on open; Escape closes) |

### Location

| ID    | Requirement                                                                                | Priority | Status                             |
| ----- | ------------------------------------------------------------------------------------------ | -------- | ---------------------------------- |
| FR-19 | Default observing location without any permission prompt                                   | MVP      | Implemented (Greenwich, London)    |
| FR-20 | Manual place selection with the place's own time zone                                      | MVP      | Implemented (13 places)            |
| FR-21 | "Use my location" only after an explicit click, with an explanation                        | MVP      | Implemented                        |
| FR-22 | Denied / unavailable / timeout / unsupported geolocation handled without breaking the page | MVP      | Implemented                        |
| FR-23 | No persistence of coordinates                                                              | MVP      | Implemented (in-memory state only) |
| FR-24 | Free-form coordinate entry                                                                 | Optional | Not started                        |

### Portfolio

| ID    | Requirement                                                         | Priority | Status                                          |
| ----- | ------------------------------------------------------------------- | -------- | ----------------------------------------------- |
| FR-25 | Sections: Home, About, Projects, Skills, Experience, Contact        | MVP      | Implemented with placeholder content            |
| FR-26 | Content editable from data files without touching components        | MVP      | Implemented (`profile.ts`, `featured.json`)     |
| FR-27 | Project cards with description, stack, repository, demo, screenshot | MVP      | Implemented (links/screenshots pending content) |
| FR-28 | Contact links                                                       | MVP      | Implemented as placeholders                     |
| FR-29 | No fabricated education, experience or claims                       | MVP      | Enforced by placeholder rendering               |

## Non-functional requirements

### Performance

| ID    | Requirement                                                 | Priority | Status                                                           |
| ----- | ----------------------------------------------------------- | -------- | ---------------------------------------------------------------- |
| NFR-1 | The sky engine must not be in the initial bundle            | MVP      | Implemented — 2.61 MB chunk loaded on demand                     |
| NFR-2 | One renderer instance per page; no duplicate WebGL contexts | MVP      | Implemented (single-owner hook, destroy on unmount)              |
| NFR-3 | Initial JS ≤ 300 kB transferred (gzip)                      | MVP      | Implemented — 80.7 kB gzip                                       |
| NFR-4 | No per-frame React work; no animation loop in React         | MVP      | Implemented (engine renders; React re-renders every 30 s)        |
| NFR-5 | Clock pauses when the tab is hidden                         | MVP      | Implemented                                                      |
| NFR-6 | Reduced-motion preference respected                         | MVP      | Implemented (CSS `prefers-reduced-motion`, no JS animation)      |
| NFR-7 | Mobile-friendly; layout adapts at ≤ 48 rem                  | MVP      | Implemented, visually verified at 500×844 (Chrome minimum width) |
| NFR-8 | Images lazy-loaded                                          | MVP      | Implemented (`loading="lazy"`)                                   |
| NFR-9 | Font subsetting/self-hosting; no third-party font requests  | MVP      | Implemented (three OFL variable families, woff2)                 |

### Accessibility

| ID     | Requirement                                                         | Priority | Status                                                                     |
| ------ | ------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------- |
| NFR-10 | All navigation keyboard reachable, visible focus                    | MVP      | Implemented                                                                |
| NFR-11 | Object information available without hovering or canvas interaction | MVP      | Implemented (featured list)                                                |
| NFR-12 | Panel: focus moves in, Escape closes, focus returns                 | MVP      | Focus moves in; Escape closes. Focus return is **not** implemented yet     |
| NFR-13 | Text meets WCAG 2.2 AA contrast over the sky                        | MVP      | Designed to the token table in `DESIGN_SYSTEM.md`; verified by calculation |
| NFR-14 | Selection is not conveyed by colour alone                           | MVP      | Implemented (`aria-pressed` + border + background)                         |
| NFR-15 | Reduced motion                                                      | MVP      | Implemented                                                                |
| NFR-16 | Skip link, landmarks, heading order                                 | MVP      | Implemented                                                                |
| NFR-17 | Audit with axe-core on Home + open panel                            | MVP      | Not yet run — in `TEST_PLAN.md`                                            |

### Privacy and legal

| ID     | Requirement                                                        | Priority | Status                                     |
| ------ | ------------------------------------------------------------------ | -------- | ------------------------------------------ |
| NFR-18 | No backend, no analytics, no cookies                               | MVP      | Implemented                                |
| NFR-19 | Location requested only on user action; reason stated first        | MVP      | Implemented                                |
| NFR-20 | Geolocation rounded to ~1 km before use                            | MVP      | Implemented (2 decimals)                   |
| NFR-21 | Third-party attributions visible (Aladin, SIMBAD, NASA, CDS)       | MVP      | Implemented in the footer and panel        |
| NFR-22 | Third-party requests documented, including the engine's own logger | MVP      | Documented in `PRIVACY_AND_GEOLOCATION.md` |

### Engineering

| ID     | Requirement                                               | Priority | Status                                                |
| ------ | --------------------------------------------------------- | -------- | ----------------------------------------------------- |
| NFR-23 | TypeScript strict, type-check in the build                | MVP      | Implemented                                           |
| NFR-24 | Lint and format clean                                     | MVP      | Implemented                                           |
| NFR-25 | Unit tests for astronomy and geolocation logic            | MVP      | Implemented (25 tests)                                |
| NFR-26 | Production build reproducible and static                  | MVP      | Implemented (`npm run build` → `dist/`)               |
| NFR-27 | Deployable to GitHub Pages including a repository subpath | MVP      | Supported via `VITE_BASE_PATH`; CI not yet configured |

## Acceptance criteria for this phase

Met, with evidence in `TEST_PLAN.md`:

- Scaffold builds, lints, type-checks, tests.
- Dev server and production preview both render the sky.
- Rendering, location input, time input, selection and object information verified in a real browser.
- Mobile viewport and non-WebGL fallback verified.
- Licensing and data provenance documented.

Open, intentionally: object descriptions, constellation values, final copy, CI/deployment, axe audit.
