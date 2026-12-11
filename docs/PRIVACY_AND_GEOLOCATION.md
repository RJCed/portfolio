# Privacy and geolocation

## Summary

- No backend, no accounts, no analytics, no cookies, no localStorage of location.
- The sky works without location permission; the default is a fixed place (Greenwich, London).
- Geolocation is requested **only** after an explicit button press, with the reason stated first.
- Coordinates are rounded to ~1 km and kept in React state for the session only.
- The page still makes third-party requests (sky tiles, and one engine log). They are listed below.

## Location flow

```
first visit
   │
   ├─ default observer (Greenwich 51.4779, −0.0015, Europe/London)
   │     no permission prompt, no request
   │
   ├─ header chip / “Change location”
   │     └─ <dialog> explains why latitude and longitude matter
   │           ├─ “Use my location”  → navigator.geolocation.getCurrentPosition
   │           └─ “Or choose a place” → 13 fixed cities, each with its IANA time zone
   │
   └─ scroll: sky stays the same; no further prompts
```

### Permission handling

| Result                 | Behaviour                                                                                 |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| Success                | Observer set to rounded coordinates; label “Your location”; time zone from `Intl`         |
| `PERMISSION_DENIED`    | “Location permission was declined. You can pick a place instead.” Place list stays usable |
| `TIMEOUT` (10 s)       | “The location request timed out. You can pick a place instead.”                           |
| `POSITION_UNAVAILABLE` | “Your location is not available right now. You can pick a place instead.”                 |
| No geolocation API     | “This browser does not expose a location service.”                                        |

The dialog is a native `<dialog>`: focus is trapped by the platform, Escape closes it, and the rest of
the page is inert while it is open.

### Precision and retention

- Raw coordinates never leave `requestBrowserLocation`; it returns `Math.round(value * 100) / 100`,
  i.e. **two decimals (~1.1 km)** — enough for a sky view, far less identifying than device GPS.
- No storage of any kind: no cookie, no `localStorage`, no IndexedDB, no URL parameter. A reload
  returns to the default place.
- No transmission: coordinates are used only for local trigonometry (`zenith`, `alt/az`).
- `-0` is normalised to `0` so displays never show “−0.00”.

### Time zones

The displayed local time is the **observing location's** zone (`ObserverLocation.timeZone`), formatted
with `Intl.DateTimeFormat('en-GB', { timeZone })`; UTC is shown next to it. This is deliberately not
the browser's zone, so choosing Tokyo keeps London's browser in London while the clock reads 14:21
Asia/Tokyo.

Caveat: for a **geolocated** visitor the time zone is taken from the browser
(`Intl.DateTimeFormat().resolvedOptions().timeZone`), because the position API returns coordinates
only. A visitor running a VPN or a spoofed zone can therefore see a mismatched clock; the manual place
list is exact. A future improvement is a coordinate→time-zone lookup (e.g. `tz-lookup`) at build time.

## Third-party requests

| Request                                                                 | When                                             | What is sent                                                                                        | Notes                                                                                    |
| ----------------------------------------------------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `alasky.cds.unistra.fr/DSS/DSSColor/...` (HiPS tiles, MOC, properties)  | when the sky mounts, then on pan/zoom            | tile indices for the current view                                                                   | CDS image survey; the sky cannot work without it                                         |
| `alasky.cds.unistra.fr/cgi/JSONProxy`                                   | only if Simbad/NED catalogue lookups are enabled | object name/position                                                                                | not used by this app                                                                     |
| `alasky.unistra.fr/cgi/AladinLiteLogger/log.py?action=startup&params=…` | once, when Aladin initialises                    | survey id, FOV, **target RA/Dec** (which is derived from the observer location) and display options | **no user identifier**; returns 404 today, but the request is still made. See mitigation |
| `images-assets.nasa.gov/...`                                            | when an object panel with an image opens         | the image URL                                                                                       | no cookies needed; no CORS header                                                        |
| `simbad.cds.unistra.fr`                                                 | never at runtime (links only)                    | —                                                                                                   | the catalogue is a build-time snapshot                                                   |
| Fonts                                                                   | never                                            | —                                                                                                   | three OFL families are self-hosted (`@fontsource-variable`)                              |

### Mitigating the engine's startup log

Aladin Lite's bundle calls a CDS logger with the initial target coordinates. The request carries no
identifier, but the target is the observer's zenith, and RA/Dec plus a timestamp is a weak proxy for
latitude/longitude. Options, in order of preference:

1. **CSP `connect-src`** that allows the tile hosts but not `alasky.unistra.fr/cgi` — the request is
   blocked by the browser, tiles still load. (Recommended before launch; not yet configured.)
2. Self-host a patched `aladin.js` with the logger call removed (LGPL allows modification; publish the
   patch).
3. Accept and disclose it, as this document does.

## Accessibility and consent wording

The dialog states the reason before the prompt:

> “The sky depends on latitude and longitude. Choosing a place changes the view; it is not sent
> anywhere. The site stores no coordinates and has no backend.”

“Use my location” is a normal button, keyboard reachable, with `aria-describedby` pointing at the
status line that reports the outcome.

## What would change this document

- Adding analytics, error reporting, or a backend.
- Persisting the observer between visits (`localStorage`) — would need a consent toggle and a “reset”
  control.
- Loading NASA images as canvas textures (requires rehosting; see
  `DATA_SOURCES_AND_ATTRIBUTION.md`).
- Adding APOD or any live catalogue query.
