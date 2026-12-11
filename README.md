# Interactive sky portfolio

A developer portfolio built around a real star map: the sky above a chosen place at the current
instant, with catalogue objects you can open and read.

> **Status: foundation.** The scaffold, the astronomy layer, the renderer adapter and a verified
> 10-object catalogue are in place. Portfolio copy, object descriptions and deployment are next — see
> [`docs/IMPLEMENTATION_ROADMAP.md`](docs/IMPLEMENTATION_ROADMAP.md).

## Stack

- **Vite 8** + **React 19** + **TypeScript 5.9** (strict)
- **Aladin Lite 3.9.5** (LGPL-3.0-or-later) as the sky renderer, behind an adapter interface
- Plain CSS with tokens (no UI framework, no CSS-in-JS)
- **Vitest** + Testing Library; ESLint 10 flat config; Prettier
- Static output — no backend, no secrets, no analytics

## Getting started

Requirements: Node ≥ 20.19 (developed on 26.13.1) and npm.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command                           | What it does                                   |
| --------------------------------- | ---------------------------------------------- |
| `npm run dev`                     | Dev server with HMR                            |
| `npm run build`                   | Type-check, then production build into `dist/` |
| `npm run preview`                 | Serve the production build                     |
| `npm run typecheck`               | `tsc -b`                                       |
| `npm run lint` / `lint:fix`       | ESLint over the repo                           |
| `npm run format` / `format:check` | Prettier                                       |
| `npm run test` / `test:watch`     | Vitest                                         |
| `npm run verify`                  | typecheck → lint → test → build                |
| `npm run poc:build`               | Build the discarded renderer spike in `poc/`   |

There are **no environment variables** at runtime. The only build-time input is the optional base
path for subpath hosting:

```bash
VITE_BASE_PATH=/portfolio/ npm run build
```

### Local environment note

This working copy lives on an exFAT volume, which cannot store symbolic links, so npm's `.bin` shims
cannot be created. Install with `npm install --no-bin-links` and create the shims once (the commands
above then work normally):

```bash
mkdir -p node_modules/.bin
node -e 'const fs=require("fs");const m={vite:"vite/bin/vite.js",tsc:"typescript/bin/tsc",eslint:"eslint/bin/eslint.js",prettier:"prettier/bin/prettier.cjs",vitest:"vitest/vitest.mjs"};for(const[n,t]of Object.entries(m)){const p="node_modules/.bin/"+n;fs.writeFileSync(p,`#!/bin/sh\nexec node "$(dirname "$0")/../${t}" "$@"\n`);fs.chmodSync(p,0o755)}'
```

On a normal filesystem this is unnecessary.

## What you see

- **Hero** — the sky for the observing location, with the site owner's introduction and a featured
  object list.
- **Object panel** — catalogue ids, RA/Dec (J2000), magnitude, distance, angular size, spectral type,
  image with credit, current altitude/azimuth, and the data provenance.
- **Sections** — About, Projects, Skills, Experience, Contact. All content lives in
  `src/features/portfolio/data/profile.ts`.
- **Location dialog** — “Use my location” (explicit consent, no persistence) or 13 fixed places, each
  with its own time zone.

## Project structure

```
src/
  App.tsx                  state: observer, selection, sky lifecycle
  components/layout/       header, section shell, footer
  data/celestial-objects/  featured.json (verified catalogue)
  features/
    astronomy/             coordinate math, observer + geolocation, time formatting
    portfolio/             page sections and all content
    sky/                   adapter interface, Aladin adapter, panels, fallback
  styles/                  tokens, base, layout, sky, components
poc/                       renderer feasibility spike (not part of the app build)
docs/                      requirements, architecture, engine evaluation, data, design, roadmap…
```

## Editing content

1. **Personal content** — `src/features/portfolio/data/profile.ts`. Placeholders are rendered with
   explicit “placeholder” affordances; replace them and they disappear.
2. **Featured objects** — `src/data/celestial-objects/featured.json`. Do not hand-edit positions:
   re-run the SIMBAD query recorded in each `provenance` block. See
   `docs/DATA_SOURCES_AND_ATTRIBUTION.md`.
3. **Design tokens** — `src/styles/tokens.css`; the documented system is
   `docs/DESIGN_SYSTEM.md`.

## Deployment

Static hosting; `dist/` is the artifact.

- **GitHub Pages (project site):** build with `VITE_BASE_PATH=/<repo>/`. The engine's WASM is embedded
  as a `data:` URI, so there is no `.wasm` MIME configuration to worry about.
- **Vercel / Netlify:** build command `npm run build`, output `dist`. Single page with hash links, so
  no SPA rewrite is required.
- **Caching:** immutable for hashed assets, short for `index.html`.

## Licence and attribution

The application code is currently Apache-2.0 (see `LICENSE`) — verify that this is what you intend
before publishing, because the repository licence and a “all rights reserved” portfolio cannot both
be true. The sky renderer is LGPL-3.0-or-later, fonts are OFL, catalogue data is from SIMBAD/CDS, and
photographs are from NASA with per-image credits. Details:
[`docs/LICENSES.md`](docs/LICENSES.md) and
[`docs/DATA_SOURCES_AND_ATTRIBUTION.md`](docs/DATA_SOURCES_AND_ATTRIBUTION.md).

## Documentation

| File                                                                             | Contents                                                        |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| [`docs/PROJECT_OVERVIEW.md`](docs/PROJECT_OVERVIEW.md)                           | Concept, scope, visitor experience, content checklist           |
| [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md)                                   | Functional and non-functional requirements with status          |
| [`docs/ENGINE_EVALUATION.md`](docs/ENGINE_EVALUATION.md)                         | Engine comparison, licensing, feasibility results               |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)                                   | Boundary, data flow, state, error handling                      |
| [`docs/DATA_SOURCES_AND_ATTRIBUTION.md`](docs/DATA_SOURCES_AND_ATTRIBUTION.md)   | Endpoints, licences, catalogue, credits                         |
| [`docs/PRIVACY_AND_GEOLOCATION.md`](docs/PRIVACY_AND_GEOLOCATION.md)             | Consent flow, retention, third-party requests                   |
| [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md)                                 | Tokens, type, layout, components, motion                        |
| [`docs/PERFORMANCE_AND_ACCESSIBILITY.md`](docs/PERFORMANCE_AND_ACCESSIBILITY.md) | Budgets, WebGL limits, a11y model                               |
| [`docs/IMPLEMENTATION_ROADMAP.md`](docs/IMPLEMENTATION_ROADMAP.md)               | Phases, tasks, acceptance criteria                              |
| [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md)                                         | Automated coverage, manual matrix, executed evidence            |
| [`docs/LICENSES.md`](docs/LICENSES.md)                                           | Dependency licences and obligations                             |
| [`docs/decisions/`](docs/decisions/)                                             | Architecture decision records                                   |
| [`docs/research/`](docs/research/)                                               | Raw engine/data/design research and the verified catalogue JSON |
