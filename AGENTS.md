# Project instructions

A static React + Vite portfolio whose centrepiece is a real, location-aware star map. Read this
before changing code; the architecture depends on a small number of deliberate constraints.

## Commands

```bash
npm run dev        # dev server
npm run verify     # typecheck + lint + test + build (run before saying "done")
npm run poc:build  # renderer spike, not shipped
```

## Layout

- `src/App.tsx` — composition root and the only place that owns observer / selection / clock state.
- `src/features/astronomy/` — pure functions (sidereal time, zenith, alt/az, zoned formatting) plus
  geolocation. **No engine imports here.** Unit-tested.
- `src/features/sky/` — `types.ts` defines the `SkyRenderer` interface; `adapters/aladin/` is the only
  engine-aware module; `components/` and `hooks/` never import `aladin-lite`.
- `src/features/portfolio/` — sections and all personal content (`data/profile.ts`).
- `src/data/celestial-objects/featured.json` — verified catalogue; do not hand-edit numbers.
- `docs/` — decisions and evidence. Update the matching doc when behaviour changes.

## Invariants — do not break these

1. **The engine stays behind the adapter.** UI imports `SkyRenderer` and `CelestialObject`, never
   Aladin types. A new engine means a new adapter, not a UI rewrite.
2. **The engine is lazy-loaded.** `import('aladin-lite')` happens inside `mount()`. Keep the initial
   bundle small.
3. **One renderer instance.** Observer/time changes are pushed via `setObserver`/`setTime`; never
   remount the engine on data changes (it leaks WebGL contexts and re-downloads tiles).
4. **The sky container needs an explicit height.** Aladin rewrites its host to `position: relative`;
   the host uses `height: 100%`. Without it the canvas is 1 px tall.
5. **One selection path.** Canvas clicks and the featured list both go through `onObjectSelected` →
   `App.setSelectedId`.
6. **No invented data.** Missing values are `null` and render as “Not recorded”. Positions come from
   SIMBAD queries recorded in `provenance`; imagery needs a credit and a rights classification.
7. **No fabricated personal content.** `profile.ts` placeholders are explicit; do not replace them
   with guesses.
8. **Attribution stays visible**: Aladin's own logo/link, the footer credits, image credits and the
   provenance footer.
9. **Accessibility is not optional**: keep the featured list as the non-canvas path, keep
   `aria-pressed`, keep the panel's focus/Escape behaviour.
10. **No backend, no analytics, no coordinate persistence.** Geolocation only from an explicit user
    action, rounded to two decimals.

## Conventions

- TypeScript strict; no `any` outside `adapters/` (the engine is untyped there on purpose).
- Prettier: single quotes, semicolons, 100 columns.
- CSS: tokens only (`var(--…)`); no magic colours, no radii above 10 px, no glows at rest.
- Tests: Vitest + Testing Library; test behaviour, not implementation. Astronomy tests use known
  worked examples.
- Commits: conventional-ish subject lines, imperative mood. Do not commit or push without being asked.

## Local environment note

This checkout is on an exFAT volume (no symlinks), so `npm install --no-bin-links` is required and
`node_modules/.bin` shims are created manually. Not a project property; see `README.md`.

## Known gaps

Object descriptions are `null`; constellation values are `null` (SIMBAD has no such column); focus is
not returned to the trigger when the object panel closes; CI/deployment is not configured. See
`docs/REQUIREMENTS.md` and `docs/IMPLEMENTATION_ROADMAP.md`.
