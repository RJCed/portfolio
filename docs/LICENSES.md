# Third-party software licences

This file covers **software**. Data and imagery obligations are in
`DATA_SOURCES_AND_ATTRIBUTION.md`; both must be kept in sync with what actually ships.

Generated from the installed tree on 2026-12-11. This is an inventory, not legal advice.

## Runtime dependencies

| Package                               | Version | Licence               | Repository                               | Notes                       |
| ------------------------------------- | ------- | --------------------- | ---------------------------------------- | --------------------------- |
| `react`                               | 19.3.1  | MIT                   | https://github.com/facebook/react        | —                           |
| `react-dom`                           | 19.3.1  | MIT                   | https://github.com/facebook/react        | —                           |
| `aladin-lite`                         | 3.9.5   | **LGPL-3.0-or-later** | https://github.com/cds-astro/aladin-lite | See obligations below       |
| `@fontsource-variable/inter`          | 5.3.x   | OFL-1.1               | https://github.com/fontsource/fontsource | Inter, SIL OFL 1.1          |
| `@fontsource-variable/newsreader`     | 5.3.x   | OFL-1.1               | https://github.com/fontsource/fontsource | Newsreader, SIL OFL 1.1     |
| `@fontsource-variable/jetbrains-mono` | 5.3.x   | OFL-1.1               | https://github.com/fontsource/fontsource | JetBrains Mono, SIL OFL 1.1 |

### Aladin Lite obligations (LGPL-3.0-or-later)

- **Notice:** the licence text ships in `node_modules/aladin-lite/LICENSE`; the built bundle must be
  accompanied by the licence and a statement that the library is used unmodified.
- **Attribution request:** the project README asks that the Aladin logo and link stay intact. The app
  leaves the engine's own “Powered by Aladin Lite” link in the sky and links to Aladin Lite in the
  footer. Do not hide it with CSS.
- **Relinking:** LGPL requires that a user can replace the library. Because the bundle is minified and
  the engine is imported as an ES module, keep `aladin-lite` as a normal npm dependency (not vendored
  and inlined) and document the version, so a replaced build is possible. If the bundle is ever
  patched (e.g. to remove the startup logger), publish the patch and the modified source.
- **No warranty:** as-is; the licence disclaims it.

## Build and test dependencies

| Package                       | Version | Licence    |
| ----------------------------- | ------- | ---------- |
| `vite`                        | 8.4.1   | MIT        |
| `@vitejs/plugin-react`        | 6.3.1   | MIT        |
| `typescript`                  | 5.9.3   | Apache-2.0 |
| `typescript-eslint`           | 8.75.0  | MIT        |
| `eslint`                      | 10.16.0 | MIT        |
| `@eslint/js`                  | 9.39.5  | MIT        |
| `eslint-plugin-react-hooks`   | 7.1.1   | MIT        |
| `eslint-plugin-react-refresh` | 0.5.8   | MIT        |
| `eslint-config-prettier`      | 10.1.9  | MIT        |
| `globals`                     | 17.15.0 | MIT        |
| `prettier`                    | 3.10.2  | MIT        |
| `vitest`                      | 5.1.2   | MIT        |
| `jsdom`                       | 31.0.1  | MIT        |
| `@testing-library/react`      | 16.3.3  | MIT        |
| `@testing-library/dom`        | 10.4.2  | MIT        |
| `@testing-library/user-event` | 14.6.14 | MIT        |
| `@testing-library/jest-dom`   | 8.0.0   | MIT        |
| `@types/node`                 | 26.6.11 | MIT        |
| `@types/react`                | 19.3.3  | MIT        |
| `@types/react-dom`            | 19.3.0  | MIT        |

Transitive dependencies carry their own licences (MIT/ISC/Apache-2.0/BSD in practice). Producing a
complete `THIRD_PARTY_NOTICES` file is a release task: `npx license-checker --production --summary`
or `npm sbom` can generate the inventory at deploy time.

## This project

Originally Apache-2.0 (`LICENSE` at the repository root). **Decision needed:** shipping an
LGPL-3.0-or-later library does not force the application to be LGPL, but a GitHub-hosted portfolio
that links to AGPL code (if Stellarium were adopted later) would need its own source published. If
the intent is “all rights reserved”, record that choice in `README.md`; if the intent is open source,
add the matching licence text. Do not leave the repository licence and the deployment claim
inconsistent.

## Research artifacts (not shipped)

The `poc/` spike imports the same Aladin Lite build under the same licence. Its screenshots are
evidence, not assets.

## Deliberately excluded licences

| Candidate                  | Licence                  | Why excluded                                                       |
| -------------------------- | ------------------------ | ------------------------------------------------------------------ |
| Stellarium Web Engine      | AGPL-3.0 (or commercial) | Network copyleft over the whole served app; no distributable build |
| WorldWide Telescope engine | MIT                      | MIT is fine; no object-selection API, high integration cost        |
| D3-Celestial               | BSD-3-Clause             | Fine; unmaintained since 2020, chart rendering                     |
| VirtualSky                 | **none found**           | Unlicensed — do not copy code from it                              |
