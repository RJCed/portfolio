# Architecture

## Shape

A static single-page application. No backend, no server rendering, no runtime API calls for the sky
(tiles and imagery are the only network traffic).

```
┌────────────────────────────────────────────────────────────────────┐
│ App (composition + state)                                          │
│  observer · selectedObjectId · time (30 s tick) · dialog open       │
│                                                                    │
│  ┌───────────────────────┐   ┌──────────────────────────────────┐  │
│  │ SiteHeader            │   │ sky/useSkyRenderer               │  │
│  │ location + clocks     │   │  → SkyRenderer (interface)       │  │
│  └───────────────────────┘   │     → AladinSkyRenderer          │  │
│                              │        (dynamic import)          │  │
│  ┌───────────────────────┐   └──────────────────────────────────┘  │
│  │ Hero + FeaturedList   │   ┌──────────────────────────────────┐  │
│  │ (accessible path)     │   │ ObjectPanel                      │  │
│  └───────────────────────┘   │  consumes CelestialObject only    │  │
│                              └──────────────────────────────────┘  │
│  About · Projects · Skills · Experience · Contact                  │
└────────────────────────────────────────────────────────────────────┘
             │                                        ▲
             │ CelestialObject[] (normalised)          │ selection id
             ▼                                        │
   data/celestial-objects/featured.json  ◄── astronomy/services (pure)
```

Two rules make the rest work:

1. **The UI never imports the engine.** It imports `SkyRenderer` (an interface) and
   `CelestialObject` (a normalised record). Aladin types live in one adapter file.
2. **Astronomy is pure functions, not a library.** Sidereal time, zenith, alt/az live in
   `features/astronomy/services/coordinates.ts` and are unit-tested; they are the actual product
   logic for “the sky from here, now”.

## Directory layout

```
src/
  App.tsx                     composition root and the only stateful container
  main.tsx                    React root, fonts, styles
  components/layout/          SiteHeader, Section, SiteFooter
  data/celestial-objects/     featured.json — curated records, generated from verified queries
  features/
    astronomy/
      data/catalogue.ts       typed access to featured.json (lookup by id)
      services/               coordinates.ts, observer.ts, time.ts (+ tests)
      types.ts                CelestialObject, ObserverLocation, CelestialKind
    portfolio/
      components/             one component per section
      data/profile.ts         ALL personal content, placeholders included
    sky/
      adapters/aladin/        aladin-renderer.ts — the only engine-aware module
      adapters/aladin-lite.d.ts  ambient module for the untyped package
      components/             SkyViewport, SkyFallback, ObjectPanel, ObserverDialog, FeaturedObjectList
      hooks/                  useSkyRenderer, useAstronomicalClock
      types.ts                SkyRenderer, capabilities, WebGL detection
  styles/                     tokens, base, layout, sky, components
  test/setup.ts
poc/                          discarded feasibility spike (own build, not in the app)
docs/                         this documentation, plus decisions/
```

Feature folders own their components, hooks, services and data; `components/` at the root is reserved
for layout that spans features.

## The renderer boundary

`src/features/sky/types.ts`:

```ts
interface SkyRendererCapabilities {
  objectSelection: boolean;
  deepSkyImagery: boolean;
  constellationLines: boolean;
  planets: 'native' | 'catalogue' | 'none';
  horizonOverlay: boolean;
  horizontalProjection: boolean;
}

interface SkyRenderer {
  readonly id: string;
  readonly capabilities: SkyRendererCapabilities;
  mount(container: HTMLElement, options: SkyRendererOptions): Promise<void>;
  setObserver(observer: ObserverLocation): void;
  setTime(time: Date): void;
  focusObject(id: string): void;
  clearSelection(): void;
  resize(): void;
  destroy(): void;
}

function detectWebglSupport(): SkySupport; // webgl2 → supported; webgl1 only → 'no-webgl2'
```

Deliberately **not** in the interface: layers, surveys, projections, catalogues, animations. Those
are adapter details, and adding them would re-couple the UI to Aladin.

`SkyRendererOptions` carries the callbacks instead of events: `onReady`, `onObjectSelected(id)`,
`onError(message)`. There is one selection path — canvas click or featured-list click both end in the
same `onObjectSelected` → `App.setSelectedId`, so UI and renderer cannot disagree.

### Aladin adapter notes (verified)

- `A.init` must resolve before `A.aladin(container, options)`.
- The package ships a single 2.61 MB ESM bundle; **the WASM core is embedded as a `data:` URI**, so no
  `.wasm` path or MIME configuration is required on static hosts.
- Aladin rewrites the host element to `position: relative`; the host therefore needs an explicit
  height (`height: 100%`), otherwise the canvas is 1 px tall.
- `setFrame()` accepts only `j2000d | j2000 | gal | icrs | equatorial` — there is no horizontal frame.
- Selection: a catalogue created with `onClick` resolves clicks to `source.data.id`; `selectObjects`
  highlights it. The ad-hoc `objectClicked` event also exists but is not needed.
- Horizon: `A.graphicOverlay` + `A.polyline` over inverse-transformed alt-az points; shapes can only
  be added after the overlay is attached (`addOverlay`), because `add` calls `view.requestRedraw()`.
- `destroy()` is called on unmount; no `resize()` exists in the public API, so the adapter re-emits a
  window `resize` event from a `ResizeObserver` on the host.

## State and data flow

Single source of truth in `App`:

| State                                             | Owner                  | Updated by                                              |
| ------------------------------------------------- | ---------------------- | ------------------------------------------------------- |
| `observer: ObserverLocation`                      | App                    | default, `ObserverDialog` (manual place or geolocation) |
| `selectedId: string \| null`                      | App                    | renderer callback, featured list, panel close           |
| `now: Date`                                       | `useAstronomicalClock` | 30 s interval; paused when `document.hidden`            |
| renderer lifecycle (`status`, `support`, `error`) | `useSkyRenderer`       | mount promise, adapter callbacks                        |
| dialog open                                       | App                    | header chip, hero button                                |
| panel position (alt/az)                           | derived in App         | `equatorialToHorizontal(selected, observer, now)`       |

Derivations, not duplicates: the local/UTC clock, the alt/az readout and the horizon ring are all
computed from `observer` + `now`. There is no second copy of the time anywhere.

Effect discipline in `useSkyRenderer`:

1. **Mount once** per container/support. Observer and time changes are pushed into the adapter, never
   into a remount — remounting would discard tiles and leak a WebGL context.
2. A ref holds the latest `onObjectSelected` so the engine callback never forces a remount.
3. `status` is derived (“loading” when a container exists and nothing has happened yet) rather than
   written from an effect, which also avoids cascading renders.

## Error and fallback handling

| Situation                                            | Behaviour                                                                                                           |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| No WebGL2                                            | `detectWebglSupport()` → `unsupported`; `SkyFallback` draws a static sky; the featured list and panels keep working |
| WebGL1 only                                          | Same fallback, with a distinct reason                                                                               |
| Engine import or init throws                         | `status = 'error'`, message surfaced in the fallback, page otherwise intact                                         |
| Geolocation denied/timeout/unavailable               | Message in the dialog, observer unchanged, manual list available                                                    |
| Object has no image / no distance / no constellation | `Not recorded`, never a guess                                                                                       |
| Tiles fail to load                                   | Engine keeps going; the status chip still reads “Live sky”; a re-mount is the escape hatch                          |

## Why this is replaceable

A Stellarium or WWT adapter would implement the same interface with `horizontalProjection: true`,
and the UI would keep working unchanged: the panel consumes `CelestialObject`, the list emits ids, the
header consumes `ObserverLocation`. The only adapter-specific code today is
`src/features/sky/adapters/aladin/aladin-renderer.ts` (about 170 lines).
