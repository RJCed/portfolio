# Astronomy engines for a location/time-aware night sky in React

Researched 2026-12-11 against npm registry metadata, the GitHub API, published tarballs and repo source.

Only **two** verified engines can render the sky _as seen from a place at a time_ (alt-az / horizon
for an observer): **D3-Celestial** and **Stellarium Web Engine**. Aladin Lite and WWT each miss one
hard requirement (details below). Recommendation: **D3-Celestial** for the PoC, with Stellarium held
as the fidelity upgrade path.

## Comparison — rendering and data

|                           | Rendering                     | Real catalogue                                             | Constellations                              | DSOs                    | Planets                         | Observer lat/lon + time                                             | Alt-az / horizon                                                         |
| ------------------------- | ----------------------------- | ---------------------------------------------------------- | ------------------------------------------- | ----------------------- | ------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **Stellarium Web Engine** | WebGL + **WASM** (Emscripten) | yes (Gaia, 1e9 stars, via hosted data)                     | yes (`core.skycultures`)                    | yes (`core.dsos`)       | yes (`core.planets`)            | yes (`observer.latitude/longitude/utc`)                             | **yes** (native, atmosphere + landscape)                                 |
| **D3-Celestial**          | **SVG + Canvas** (d3)         | yes (`stars.6.json`, mag≤6, 657 KB; `stars.8.json` 5.4 MB) | yes + IAU borders                           | yes (`dsos.*`, Messier) | yes (`planets.json`)            | yes (`geopos:[lat,lon]`, `clock`, geolocation UI)                   | **yes** (`horizon.show`; alt-az via `Celestial.horizontal`)              |
| **Aladin Lite v3**        | WebGL2 (Rust core → WASM)     | HiPS **imagery** (DSS2, Mellinger, 2MASS, allWISE…)        | **no** (0 "constellation" tokens in bundle) | via HiPS/catalogues     | only via SkyBot catalogue query | **no**                                                              | **no**                                                                   |
| **WWT**                   | WebGL                         | imagery + star catalog (WTML)                              | yes                                         | yes                     | yes                             | yes (`Settings.set_locationLat/Lng`, `SpaceTimeController.set_now`) | **yes** (`set_localHorizonMode`, `set_showHorizon`, `set_showAltAzGrid`) |
| **VirtualSky**            | Canvas 2D                     | `stars.json`                                               | yes                                         | partial                 | yes                             | yes (`latitude`,`longitude`,`clock`)                                | yes (`ground`, `az`)                                                     |

## Comparison — integration, licensing, activity

|                           | npm                                                | Install as                                                | Licence                                   | Attribution obligation                                                          | Last release                                                  | Repo activity                                                  | Docs                                                 |
| ------------------------- | -------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------- |
| **Stellarium Web Engine** | **none** (404)                                     | build from source (Emscripten + SCons)                    | **AGPL-3.0** (+ paid commercial option)   | AGPL: provide source of the whole served app                                    | **no releases at all** (0); only tags `smt-0.1.0`/`smt-0.0.9` | 676★, last push 2026-12-01, 25 commits/12 mo, 103 open issues  | README + one example page; thin                      |
| **D3-Celestial**          | **yes, `0.7.35`** but published **2020-11-05**     | `npm i d3-celestial`, global `d3` v3 shim needed          | **BSD-3-Clause**                          | keep copyright notice                                                           | 0.7.35 (2020-11-05)                                           | 774★, last push 2024-08-12, **1 commit/12 mo**, 54 open issues | good header comments + examples; no API site         |
| **Aladin Lite v3**        | **yes, `3.9.5`** (2026-12-03)                      | `import A from 'aladin-lite'` (**ESM**, 2.5 MB)           | **LGPL-3.0-or-later**                     | **"please leave the Aladin logo and link intact"** (README l.57) + LGPL notices | 3.9.5, 2026-12-03                                             | 175★, pushed 2026-12-09, **66 commits/12 mo**                  | excellent typedoc at cds-astro.github.io/aladin-lite |
| **WWT**                   | **yes, `@wwtelescope/engine@7.42.2`** (2026-12-10) | `npm i @wwtelescope/engine` (UMD 3.3 MB + 119 KB `.d.ts`) | **MIT**                                   | none                                                                            | 7.42.2, 2026-12-10                                            | 27★ engine repo, pushed 2026-12-10, **538 commits/12 mo**      | docs hub + pywwt; JS-engine docs thin                |
| **VirtualSky**            | **no** (404)                                       | copy `virtualsky.js`                                      | **no LICENSE file (404), none in README** | n/a — unlicensed                                                                | none                                                          | 282★, pushed 2023-10-31                                        | README option list                                   |

## Engine notes

**Stellarium Web Engine** — `LICENSE-AGPL-3.0.txt`; `src/js/obj.js` header adds "or alternatively under a
commercial licence" (dual-licensed, CLA required per README). **No distributable artefact exists**: npm
`stellarium-web-engine` and `@stellarium/web-engine` both 404; GitHub releases API returns `[]`; recursive
tree (910 files) contains no committed `.wasm`. `SConstruct` l.133 sets `MODULARIZE=1, EXPORT_NAME=StelWebEngine`;
`make js` emits `build/stellarium-web-engine.{js,wasm}`. `apps/simple-html/README.md` confirms emsdk is
mandatory. It also needs **externally hosted sky data**: the example calls
`core.stars.addDataSource({url})`, `core.dsos`, `core.skycultures`, `core.landscapes`, `core.milkyway`,
`core.planets`, `core.minor_planets`, `core.comets`, `core.satellites` against a separate `test-skydata/` tree.
(`@found-in-space/stellarium-skycultures-western@0.3.0` is data only, not an engine.)

**Aladin Lite v3** — best-in-class HiPS imagery with a first-class click API, but it is an _image atlas_, not a
planetarium: `setFrame()` documents exactly `'j2000d','j2000','gal','icrs','equatorial'` (no horizontal), and the
bundle contains zero constellation support. CDN: `https://aladin.cds.unistra.fr/AladinLite/api/v3/latest/aladin.js`
→ 200, 1.86 MB; jsDelivr `aladin-lite@3.9.5/dist/aladin.js` → 200, 2.62 MB. The README's pinned-version URL
pattern `api/v3/<version>/aladin.js` returned **404** for 3.9.5 and 3.7.1 — pin via npm/jsDelivr instead.

**WWT** — the most actively maintained and the only MIT option with real alt-az support:
`Settings.set_locationLat/set_locationLng`, `set_localHorizonMode`, `set_showHorizon`, `set_showAltAzGrid`,
`SpaceTimeController.set_now(Date)`, `AstroCalc.equitorialToHorizon(equitorial, location, utc)`.
Blocking gap: **the `.d.ts` exposes no object-click/selection API** (no `onSelectionChanged`, `Selection` not
exported) — hit-testing would be bespoke. It also expects WTML imagery collections from WWT infrastructure.

**VirtualSky** — exclude. No licence file and no licence text anywhere in the repo (GitHub reports `license: none`),
not on npm, author's own README: _"It is provided as is. Do not expect support."_ and points readers at Stellarium.

**Math-only candidates** — `astronomy-engine@2.1.19` (MIT, 2023-12-14): `new Observer(lat,lon,height)`,
`Horizon(date, observer, ra, dec, refraction?)`, `SearchRiseSet(...)`. `@observerly/astrometry@0.77.0` (MIT, 2026-12-05).
**`@observerly/astronomy` does not exist** on npm — the package is `/astrometry`.

## Recommendation for this project

**Finalists: D3-Celestial (build it) and Stellarium Web Engine (aspirational).**

D3-Celestial — strongest / weakest

- ✅ BSD-3-Clause, so no copyleft over a portfolio; npm-installable; the only engine whose _default_ stack
  already gives stars + constellations + borders + DSOs + planets + horizon for a `geopos`/date with zero backend.
- ✅ SVG output (`Celestial.exportSVG`) — crisp on retina and stylable via CSS to match a portfolio theme.
- ❌ npm build is from **2020**, one commit in the last year, and depends on **`d3@^3.5.17`**; `celestial.js` is a
  global IIFE (`this.Celestial = Celestial`) using a global `d3` — needs a `window.d3` shim in Vite.
- ❌ **No object picking at all** — click→identity must be built (see below).

Stellarium Web Engine — strongest / weakest

- ✅ Only engine with genuine atmosphere, landscape/horizon, Gaia-scale stars and native object selection.
- ❌ **Nothing to install**: no npm package, no GitHub release, no prebuilt `.wasm` → Emscripten+SCons toolchain,
  plus self-hosting a multi-file sky-data tree, before a single pixel appears.
- ❌ **AGPL-3.0** — serving the bundle to browsers is distribution; you must be able to supply corresponding source.
  Fine only if the portfolio is public, and still a real review burden.

Why the others fell out: Aladin Lite fails "location- and time-aware" (no alt-az, no horizon, no constellations) —
but it is the right choice **if** photographic HiPS beauty outranks simulation fidelity. WWT passes every
scientific requirement and is the most active/MIT option, but has no object-click API and drags in WTML data.

## Exact API calls for the PoC (all verified from docs/source)

**D3-Celestial** (`celestial.js` @ master; no types)

```js
import * as d3 from 'd3';
window.d3 = d3; // required: source is a global IIFE (146 `d3.` refs, 0 exports)
import 'd3-celestial/celestial.js'; // sets window.Celestial
Celestial.display({
  container: 'sky',
  width: 900,
  datapath: '/celestial-data/', // copy node_modules/d3-celestial/data → public/
  projection: 'azimuthalEquidistant', // also stereographic|orthographic|aitoff|mollweide|… (70+ verified)
  geopos: [lat, lon], // "[lat,lon] in degrees, overrides center"
  location: true, // or formFields:{location:true} — required for horizon
  horizon: { show: true, stroke: '#223', width: 1, fill: '#000', opacity: 0.4 },
  stars: { show: true, limit: 6, colors: true },
  constellations: { show: true, lines: true, names: true, bounds: true },
  dsos: { show: true },
  planets: { show: true },
  mw: { show: true },
  formFields: false,
  controls: false, // strip the built-in UI for a portfolio
});
Celestial.location([lat, lon], tz); // 2. observer (empty call returns current geopos)
Celestial.date(new Date()); // 3. time (read back with Celestial.date())
Celestial.projection('orthographic'); // 4. pan/zoom: wheel+drag built in; read view via Celestial.position()
Celestial.add({
  type: 'raw',
  callback() {
    /* features */
  },
  redraw() {
    /* Celestial.map(d) → path */
  },
}); // 5.
// 6. THE ALT/AZ MATH a custom layer must supply (source l.1180): pos is [dec,ra], loc is [lat,lon],
//    returns [alt, az, 0] in degrees. Celestial.ha(dt, lon, ra) exposes hour angle; getMST() is internal.
const [alt, az] = Celestial.horizontal(new Date(), [dec, ra], [lat, lon]);
```

Click→identity is **not provided**: do `Celestial.projection().invert([x,y])`, then nearest match against
`data/starnames.json` + `stars.6.json` within a pixel radius.

**Stellarium Web Engine** (`apps/simple-html/stellarium-web-engine.html`, `src/js/pre.js`, `src/js/obj.js`)

```js
// 1. init — needs build/stellarium-web-engine.js + .wasm from `make js` (emsdk + scons)
StelWebEngine({
  wasmFile: '/wasm/stellarium-web-engine.wasm',
  canvas: el,
  onReady(stel) {
    const core = stel.core;
    core.stars.addDataSource({ url: '/skydata/stars' });
    core.skycultures.addDataSource({ url: '/skydata/skycultures/western', key: 'western' });
    core.dsos.addDataSource({ url: '/skydata/dso' });
    core.landscapes.addDataSource({ url: '/skydata/landscapes/x', key: 'x' });
    core.planets.addDataSource({ url: '/skydata/surveys/sso/sun', key: 'sun' });
    stel.change((obj, attr) => {
      if (attr === 'selection') render(stel.core.selection);
    });
  },
});
// 2./3. observer & time — properties from src/observer.c l.339-352:
//    longitude, latitude, elevation, tt, utc(MJD), yaw, pitch, roll, azalt; helpers stel.date2MJD / stel.MJD2date
// 4. zoom/pan — stel.zoomTo(fovRad, duration); stel.lookAt(…); stel.pointAndLock(…)
// 5. click→identity — read stel.core.selection (core.c l.1020 PROPERTY(selection,…)), then:
const name = obj.designations()[0],
  radec = obj.getInfo('radec'),
  vmag = obj.getInfo('vmag');
const cirs = stel.convertFrame(stel.observer, 'ICRF', 'CIRS', radec);
const [az, alt] = stel.c2s(stel.convertFrame(stel.observer, 'CIRS', 'OBSERVED', cirs));
```

## Confidence and unknowns

High confidence (read from tarballs/source/API directly): licences and npm presence of all five; Aladin's
frame/projection/event surface and its missing horizontal frame; D3-Celestial's config keys, `add`/`horizontal`
signatures, data sizes and d3 v3 pin; WWT's location/horizon/time API and the missing click API in its typings;
Stellarium's zero releases, zero wasm in-tree, no npm package; VirtualSky being unlicensed.

Could **not** verify, flagging explicitly:

- Stellarium: **no public JS setter for observer lat/lon/time is documented anywhere I found.** `observer.c`
  declares the properties and `SweObj._call(attr, arg)` (obj.js l.306) forwards to `obj_call_json_str`, so
  `stel.observer._call('set', {latitude, longitude, utc})` is _inferred_, never seen called. Also unknown: required
  sky-data volume, whether `master` still compiles with a current emsdk, and mobile performance.
- D3-Celestial: not tested under Vite/Rollup — the global-`d3` shim is expected to be required but unproven; touch
  support unverified; whether `projection().invert` works reliably for picking.
- Aladin: the README's pinned CDN URL pattern 404s (only `/latest/` worked); per-survey HiPS attribution terms and
  mobile behaviour not checked; whether removing the logo breaches their terms is a legal call, not mine.
- WWT: object picking may exist in engine internals — it is simply not in the published `.d.ts`.
- No page-weight, FPS or bundle-impact measurement was taken for any engine on a real device.
