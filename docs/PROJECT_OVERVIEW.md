# Project overview

## What this is

A personal developer portfolio whose visual identity and main interactive feature is a **real
astronomical sky**: not a decorative starfield, but a survey image of the sky above a chosen place at
the current instant, with real catalogue objects that can be selected and read.

The visitor should feel they are inside a small planetarium while they read about the site owner.
The sky is the centrepiece; the portfolio is layered over it.

## Objectives

1. A sky that is **astronomically real** — real survey imagery, real J2000 positions, real
   altitude/azimuth computed for the observer and time.
2. **Location- and time-aware without requiring location access**: a sensible default, a manual
   place chooser, and opt-in geolocation.
3. **Interactive objects**: selecting a star, nebula or galaxy opens a record with positions,
   magnitude, distance, size, imagery, credits and provenance.
4. A **portfolio that reads well**: clear sections, real typography, no fabricated claims.
5. A **replaceable renderer**: the UI consumes a normalised object model, never Aladin types.
6. Honest **licensing and attribution**, including imagery that is not ours.

## Scope of this phase (foundation)

Delivered here:

- Repository, toolchain, lint/format/type-check/test/build, driven by the `project-bootstrap`
  workflow.
- A working application shell: header, hero, six sections, footer, object panel, observer dialog.
- The sky integration boundary plus a **validated** Aladin Lite adapter, lazy-loaded, with a
  non-WebGL fallback and a keyboard-accessible object list.
- The astronomy layer: sidereal time, zenith, equatorial↔horizontal conversions, zoned time
  formatting, with unit tests.
- A curated 10-object catalogue with verified SIMBAD data and NASA imagery, including a provenance
  block per record.
- Research and decisions: engine evaluation, data-source audit, licensing, privacy, design system,
  performance/accessibility plan, roadmap, test plan.

Explicitly **not** delivered (see `REQUIREMENTS.md` and `IMPLEMENTATION_ROADMAP.md`):

- Curated prose for each object, constellations, planets, search, time travel, fullscreen, share.
- Final portfolio copy, real projects, CV, screenshots.
- Deployment configuration for GitHub Pages/Vercel/Netlify beyond the Vite base-path hook.

## Intended visitor experience

1. The page opens on the live sky for the default observing location (Greenwich, London) at the
   current instant, with the site owner's name and a short introduction in a glass panel.
2. The visitor drags and zooms the sky. A horizon ring is drawn; the local sidereal time and UTC
   clock are visible in the header, together with the observing location.
3. A featured-object list (ten objects) is always available. Choosing one pans the sky and opens its
   record: catalogue identifiers, RA/Dec, magnitude, distance, angular size, an image with credit,
   and the current altitude/azimuth.
4. Scrolling moves through About, Projects, Skills, Experience and Contact over a darkened sky.
5. The location can be changed at any time; the sky re-centres on the new zenith and all times switch
   to that place's time zone.

## Content that must be supplied before publication

The scaffold ships with placeholders on purpose. Nothing in `src/features/portfolio/data/profile.ts`
is a claim about a real person.

- [ ] Name, role, tagline, introduction, availability.
- [ ] Email, GitHub, LinkedIn, CV link (currently placeholders, rendered as "link pending").
- [ ] About paragraphs, education, interests.
- [ ] Two or more real projects with descriptions, stack, repository and live links, screenshots.
- [ ] Skill groups.
- [ ] Experience entries and certifications.
- [ ] Contact copy.
- [ ] Object descriptions (currently `null` → "A curated description has not been written…").
- [ ] Constellation values (see `DATA_SOURCES_AND_ATTRIBUTION.md`).

## Principles

- Do not invent astronomical values, and do not invent a biography.
- Prefer a small verified catalogue over a large unverified one.
- Keep the engine replaceable; keep the astronomy layer independent of it.
- Ship no undisclosed third-party requests; keep attribution visible.
