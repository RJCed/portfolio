# ADR 0001 — Sky renderer: Aladin Lite v3

- Date: 2026-12-11
- Status: accepted for the MVP; revisit in phase 2
- Deciders: project owner (pending sign-off), implementation

## Context

The portfolio's defining feature is a real, location- and time-aware sky with selectable objects.
Four credible web engines were evaluated against npm metadata, repository contents and live browser
behaviour (`docs/ENGINE_EVALUATION.md`). The hard requirements: real sky content, an observer
latitude/longitude, a timestamp, the sky for that place and time, and object selection that resolves
to an identity. A second-order requirement: the renderer must be replaceable.

Findings:

- Stellarium Web Engine is the only native alt-az planetarium, but it is AGPL-3.0 (or commercial),
  has no npm package, no releases and no committed WASM; building it needs Emscripten + SCons and
  hosted sky data.
- Aladin Lite v3 is a maintained, WebGL2 HiPS atlas with a verified click API, but **no horizontal
  frame and no constellations**.
- WWT is MIT and has alt-az, but exposes no object-selection API.
- D3-Celestial has the right data model (geopos, horizon, planets) but its last release was 2020 and
  it draws a chart, not a sky.

## Decision

Use **Aladin Lite 3.9.5** behind a `SkyRenderer` interface, and supply the missing local-sky
semantics ourselves:

- centre the view on the observer's zenith (RA = local sidereal time, Dec = latitude);
- draw a computed horizon ring (alt 0) as an equatorial polyline;
- compute alt/az for the panel from our own tested functions;
- report the missing capabilities honestly (`horizontalProjection: false`, `constellationLines:
false`, `planets: 'none'`).

## Consequences

Positive: photographic sky, real object picking verified in a browser, active maintenance, simple
static deployment, no AGPL exposure, small application bundle (the engine is lazy-loaded).

Negative: not a ground-and-horizon planetarium; no constellations or planets in the MVP; 844 kB gzip
engine chunk; a third-party startup log to CDS that needs mitigation; LGPL notice obligations.

## Alternatives and evidence that would change the decision

- If a true horizon/atmosphere view becomes mandatory: re-evaluate Stellarium Web Engine, costing the
  AGPL/commercial licence and a self-hosted build. Evidence needed: a working `make js` build and a
  documented observer setter (the current `observer._call('set', …)` path is inferred).
- If a light 2D chart is sufficient: D3-Celestial with a maintained fork or vendored copy; evidence
  needed: a passing picking implementation and a decision on the stale d3 v3 dependency.
- If MIT is mandatory: WWT with bespoke hit-testing; evidence needed: object picking against its
  rendered scene graph.
