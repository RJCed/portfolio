# Engine evaluation

Researched 2026-12-11 against npm registry metadata, GitHub repository contents, published tarballs
and live browser tests. Nothing below is from memory; sources are named per claim. The raw notes and
comparison tables are kept in [`research/engine-research.md`](research/engine-research.md).

## The hard requirement

> "A location- and time-aware astronomical sky visualization with useful object interactions."

That decomposes into: real sky imagery/positions, an observer latitude/longitude, a timestamp, the
sky **as seen from that place at that time**, and selection of objects that resolves to an identity.

## Comparison

|                         | Stellarium Web Engine                        | Aladin Lite v3                                                       | WorldWide Telescope                                             | D3-Celestial                           |
| ----------------------- | -------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------- |
| Rendering               | WebGL + WASM                                 | WebGL2 + Rust/WASM core                                              | WebGL                                                           | SVG/Canvas (d3)                        |
| Real sky imagery        | yes (hosted sky data)                        | **yes — HiPS surveys (DSS2, Mellinger…)**                            | yes (WTML collections)                                          | drawn chart, no imagery                |
| Star catalogue          | yes                                          | via imagery + catalogues                                             | yes                                                             | yes (`stars.6.json`)                   |
| Constellations          | yes                                          | **no** (0 hits in the bundle)                                        | yes                                                             | yes + IAU borders                      |
| Deep-sky objects        | yes                                          | via imagery/catalogues                                               | yes                                                             | yes                                    |
| Planets                 | yes                                          | only via catalogue query                                             | yes                                                             | yes (`planets.json`)                   |
| Observer lat/lon        | yes (`observer.*`)                           | **no**                                                               | yes (`Settings.set_locationLat/Lng`)                            | yes (`geopos`)                         |
| Horizon / alt-az        | native, with atmosphere                      | **no** — `setFrame()` accepts `j2000d, j2000, gal, icrs, equatorial` | `set_localHorizonMode`, `set_showHorizon`, alt-az grid          | `horizon.show`, `Celestial.horizontal` |
| Object click → identity | yes                                          | **yes** (`objectClicked`, catalogue `onClick`)                       | **no public click/selection API in the `.d.ts`**                | hand-built                             |
| npm install             | **no package** (two 404s)                    | `aladin-lite@3.9.5` (2026-12-03)                                     | `@wwtelescope/engine@7.42.1` (2026-11-20; 7.42.2 on 2026-12-10) | `d3-celestial@0.7.35` (**2020-11-05**) |
| Bundle                  | build from source                            | 2.61 MB ESM (844 kB gzip)                                            | ~3.3 MB UMD                                                     | small + external JSON                  |
| Licence                 | AGPL-3.0 **or** commercial                   | **LGPL-3.0-or-later**                                                | MIT                                                             | BSD-3-Clause                           |
| Attribution obligation  | full source offer (AGPL)                     | keep logo + link (README request), LGPL notices                      | none                                                            | keep copyright notice                  |
| Maintenance             | 676★, last push 2026-12-01                   | 175★, 66 commits/12 mo                                               | 538 commits/12 mo                                               | 1 commit/12 mo, 774★                   |
| Integration cost        | very high (Emscripten + SCons + hosted data) | low                                                                  | high (engine + assets + bespoke hit-testing)                    | medium (global d3 v3 shim, stale)      |

## What each engine actually is

**Stellarium Web Engine** is the closest thing to Stellarium Web, and it is the only option whose
observer/location model is native. It is also the least distributable: there is no npm package
(`stellarium-web-engine`, `@stellarium/engine` → 404), the GitHub releases API returns `[]`, and the
recursive tree contains no committed `.wasm`. Building it needs `emsdk` and `SCons` (`make js`), and
it needs externally hosted sky data (`core.stars.addDataSource({url})`, `core.dsos`,
`core.skycultures`, `core.planets`, …). The JS observer setters are declared in `observer.c` and
reached through the generic `obj_call_json_str` bridge, so `observer._call('set', {...})` is
_inferred_, not documented — a real risk on top of the build. Licence: AGPL-3.0, with a paid
commercial alternative from Stellarium Labs; AGPL means the whole served application must offer its
complete corresponding source.

**Aladin Lite v3** is a HiPS image atlas with a first-class API. Verified from source and the running
engine: `A.init` promise before construction, `A.aladin(div, {survey, fov, target})`,
`gotoRaDec(ra, dec)`, `setFoV(deg)`, `getFoV()`, `world2pix(ra, dec)` → pixel, `addCatalog`,
`addOverlay`, `selectObjects`, `on('objectClicked' | 'positionChanged' | …)`, catalogue-level
`onClick`. It has **no horizontal frame and no constellation support**, so it cannot be a
horizon-framed planetarium by itself. The WASM core is embedded as a `data:` URI in the ESM bundle
(verified in the network panel), which removes the usual `.wasm` MIME/path problems on static hosts.

**WorldWide Telescope** is the only MIT engine with real alt-az support
(`Settings.set_locationLat/Lng`, `set_localHorizonMode`, `set_showHorizon`, `set_showAltAzGrid`,
`SpaceTimeController.set_now`). It fails a different requirement: the published `.d.ts` exposes no
object-click or selection API (`Selection` is not exported, no `onSelectionChanged`), so picking would
be bespoke. It also expects WTML imagery collections from WWT infrastructure. MIT is attractive; the
integration and asset story is not.

**D3-Celestial** is the only engine with a genuinely planetarium-shaped data model in a plain npm
package: `geopos`, `datetime`, `horizon.show`, `Celestial.horizontal`, constellations, planets,
Milky Way. Its problems are all maintenance: last release 2020-11-05, one commit in the last twelve
months, a global IIFE that expects `d3` v3 on `window` (Vite needs a shim), no types, and drawn
symbols rather than real imagery. Click→identity would be hand-built.

## Selected: Aladin Lite, with a computed local-sky layer

**Decision: Aladin Lite v3 (`aladin-lite@3.9.5`) is the MVP renderer.** Rationale, in order:

1. **It renders the thing the product is about.** Photographic survey sky, smooth zoom, real objects.
   D3-Celestial draws a chart; the brief asks for a planetarium.
2. **Object selection is native and verified** — a real click at an object's pixel produced its
   record in the browser (see below).
3. **It is maintained** (66 commits/12 months, release five days before this evaluation).
4. **Licence is workable**: LGPL-3.0-or-later for the library, with the README's request to keep the
   logo and link — which the footer and the engine's own attribution satisfy.
5. **Deployment is simple**: ESM import, embedded WASM, tiles over CORS from CDS.

The cost is explicit and documented rather than hidden:

- **No horizontal projection.** "The sky from here" is implemented as an equatorial view centred on
  the observer's zenith (RA = local sidereal time, Dec = latitude) plus a horizon ring computed from
  the observer and time. Verified: the view centre equals the computed zenith. This is astronomically
  correct but it is not a ground-and-horizon eyepiece view; the ring only enters the frame at wide
  fields.
- **No constellations, no planets.** Both need our own layers; neither is in the MVP.
- **2.61 MB / 844 kB gzip** of engine, lazy-loaded only when the sky mounts.
- **A third-party startup log** to `alasky.unistra.fr` containing the initial target coordinates
  (documented in `PRIVACY_AND_GEOLOCATION.md`).

Stellarium Web Engine remains the fidelity upgrade path if a true alt-az, atmosphere-and-landscape
planetarium becomes mandatory: it is the only researched option that provides it natively, at the
cost of an AGPL-licensed, self-built WASM bundle.

## Proof of concept (actually run)

Isolated spike at `poc/` (own Vite config, React 19 + TypeScript, not part of the app build), served
from its production build at `localhost:5188` and driven in Chrome via DevTools.

| #   | Test                                          | Result                                                                                                                     |
| --- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 1   | Initialises inside React                      | `A.init` resolved; engine mounted in `useEffect`; no console errors                                                        |
| 2   | Displays astronomical content                 | DSS2 survey tiles rendered (star field screenshot)                                                                         |
| 3   | Accepts observer latitude/longitude           | Greenwich 51.4779 / −0.0015 and Tokyo 35.6762 / 139.6503                                                                   |
| 4   | Synchronises with current date/time           | Live clock re-centred the view on the new zenith (RA moved with sidereal time)                                             |
| 5   | Renders the sky from the observer's position  | View centre after pan = RA 156.52° (= LST), Dec 51.4779° (= latitude)                                                      |
| 6   | Navigation and zoom                           | `gotoRaDec(83.82, −5.39)` + `setFoV(2)` moved the centre and changed the field; `setFoV` 60 → 1.04 verified via `getFoV()` |
| 7   | Identifies/selects an object                  | Real (trusted) click on the canvas at M42's pixel → catalogue `onClick` fired                                              |
| 8   | App retrieves information about the selection | Panel showed “Orion Nebula”, RA 05h 35m 17s, Dec −05° 23′ 28″, alt +6.2°, az 253.2°                                        |
| 9   | Desktop and mobile viewports                  | 1580×895 and a 500×844 viewport; canvas follows the container after resize                                                 |
| 10  | Builds with the project build system          | `npm run poc:build` → 2.84 MB single chunk, built in 623 ms                                                                |

Also verified: a computed horizon polyline renders in the engine (`A.graphicOverlay` +
`A.polyline`), and the engine **rewrites the host element to `position: relative`**, so the container
must be given an explicit height (the app sets `height: 100%`; without it the canvas was 1 px tall).

Not verified, and stated as such:

- Real user drag/wheel gestures could not be produced by the automation harness (synthetic
  `WheelEvent`/`MouseEvent` did not move the view; only trusted input did for clicks). Pan/zoom is
  the engine's documented core behaviour and the programmatic equivalent was verified, but treat
  gesture QA as manual (see `TEST_PLAN.md`).
- Frame rate, memory and mobile GPU behaviour were not measured.
- A second survey (Mellinger) was switched on successfully but its tiles were still loading when the
  spike ended, so it is not recommended as a default yet.

## Alternatives kept open

- **Stellarium Web Engine** — if a true horizon/atmosphere view becomes a hard requirement and the
  project can accept AGPL or a commercial licence.
- **D3-Celestial** — if constellation/planet geometry without imagery becomes the priority, or as a
  secondary 2D “sky chart” view.
- **WWT** — if MIT licensing is non-negotiable and bespoke picking is acceptable.
