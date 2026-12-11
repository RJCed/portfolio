# Data sources and attribution

Verified 2026-12-11 (UTC) by live HTTP calls; raw notes and the full query list per object are in
[`research/data-source-research.md`](research/data-source-research.md) and
[`research/catalogue-verified.json`](research/catalogue-verified.json). The shipped catalogue is
`src/data/celestial-objects/featured.json`; its provenance block per object records the endpoint, the
coordinate bibcode and the retrieval date.

## Situation on 2026-12-11

- **CDS Strasbourg is degraded** by a cybersecurity incident. `simbad.cds.unistra.fr` and
  `tapvizier.cds.unistra.fr` returned 404 / connection failure for every service path. Official
  mirrors were used: **`https://simbad.cfa.harvard.edu/simbad/sim-tap/sync`** and
  **`https://vizier.cfa.harvard.edu/viz-bin/asu-tsv`**. Mirror content is ingested up to
  **2026-10-14**, so values may lag Strasbourg.
- **The legacy APOD endpoint is dead**: `https://api.nasa.gov/planetary/apod` returned 503 on three
  attempts. The replacement `https://science.nasa.gov/wp-json/wp/v2/apod-basic` works, needs no key,
  and reflects any `Origin` back.

## Object metadata

| Source                   | Endpoint                                                                   | Browser CORS                     | Use                                           |
| ------------------------ | -------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------- |
| SIMBAD TAP (CfA mirror)  | `https://simbad.cfa.harvard.edu/simbad/sim-tap/sync`                       | `access-control-allow-origin: *` | **build-time snapshot** (live possible)       |
| SIMBAD TAP (IDIA mirror) | `https://simbad.idia.ac.za/simbad/sim-tap/sync`                            | `*`                              | fallback                                      |
| SIMBAD sim-id (mirror)   | `https://simbad.cfa.harvard.edu/simbad/sim-id?Ident=…&output.format=ASCII` | `*`                              | single-object lookup                          |
| VizieR ASU (CfA mirror)  | `https://vizier.cfa.harvard.edu/viz-bin/asu-tsv`                           | `*`                              | constellation boundaries (`VI/42`), Hipparcos |
| ESA Gaia TAP             | `https://gea.esac.esa.int/tap-server/tap/sync`                             | **none; preflight 403**          | build-time only                               |
| NASA WP REST             | `https://science.nasa.gov/wp-json/wp/v2/…`                                 | echoes `Origin`                  | APOD-adjacent content                         |

**Query form (SIMBAD):** `GET {base}/sync?request=doQuery&lang=adql&format=json&query=<ADQL>`; the TAP
path is `/simbad/sim-tap/` **with the trailing slash** (the bare form 404s).

**Fields available:** `basic.main_id, otype, otype_txt, ra, dec, coo_bibcode, sp_type,
plx_value/plx_err/plx_bibcode`; angular size `galdim_majaxis/minaxis` (arcmin); V/B magnitudes
`allfluxes`; distance `mesDistance`; diameter `mesDiameter`; aliases `ident.id` / `ids.ids`.

**Not available:** **constellation**. Checked `TAP_SCHEMA.columns`, `sim-id` ASCII and the HTML view —
there is no constellation column. `featured.json` stores `constellation: null`, and the UI renders
“Not recorded”. Deriving it requires the `VI/42` (Roman 1987) boundary table plus a correct
implementation; an attempt during research failed validation and was discarded rather than shipped.

**Rate limits:** not published. `/capabilities` advertises execution/output limits whose values could
not be extracted; `SELECT TOP 200000` returned without a cap error. Treat as unknown and keep queries
small. The shipped design bakes a snapshot, so the site never queries SIMBAD at runtime.

**Licence/attribution:** CDS/VizieR licence pages were **unavailable (404)** during the incident, so
the exact wording is **not verified**. Keep a visible “data from SIMBAD (CDS)” acknowledgement and
re-check `https://cds.unistra.fr/vizier-org/licences_vizier.html` when CDS recovers. Do not present
CDS terms as settled until then.

## Imagery

| Source                     | Endpoint                                                       | CORS            | Key  | Rights                                                |
| -------------------------- | -------------------------------------------------------------- | --------------- | ---- | ----------------------------------------------------- |
| NASA Image & Video Library | `https://images-api.nasa.gov/search?q=…&media_type=image`      | `*`             | none | NASA media guidelines; **no rights field** in results |
| ↳ asset metadata           | `https://images-assets.nasa.gov/image/{id}/metadata.json`      | **none**        | none | `XMP:Credit`, `AVAIL:SecondaryCreator`                |
| ESA/Hubble                 | `https://esahubble.org/images/{id}/` and `/images/feed/` (RSS) | `*`             | none | **CC BY 4.0 + mandatory visible credit line**         |
| NASA APOD (new)            | `https://science.nasa.gov/wp-json/wp/v2/apod-basic`            | echoes `Origin` | none | per-image: `credit` may contain third-party copyright |
| APOD legacy                | `https://api.nasa.gov/planetary/apod`                          | —               | —    | **503, retired**                                      |

**NASA licensing (verbatim, nasa.gov brand centre):** NASA content “generally are not subject to
copyright in the United States… NASA should be acknowledged as the source”. NASA occasionally uses
**third-party copyright material**; those images are marked with the copyright holder, and “NASA's use
does not convey any rights to others to use the same material.” ⇒ verify per asset; this is why two
objects below have **no** image.

**CORS consequence for a WebGL portfolio:** `images-assets.nasa.gov` sends no ACAO, so those JPEGs
cannot be fetched or used as canvas textures with `crossOrigin="anonymous"` (the canvas would taint).
They are used here only as plain `<img>` elements. If the sky ever needs them as textures, rehost them
in the build output. APOD's `hdurl` host (`assets.science.nasa.gov`) does send `ACAO: *`.

**ESA/Hubble** is HTML/RSS only (no JSON API) and requires a full, visible credit line. It is not used
in the current catalogue; when it is, credit must be rendered next to the image, not in a footer.

## Featured catalogue (10 objects)

Every position is a SIMBAD `basic.ra/dec` (J2000), not a remembered coordinate.

| Object                 | SIMBAD id         | `otype`   | V     | Distance                                                        | Angular size   |
| ---------------------- | ----------------- | --------- | ----- | --------------------------------------------------------------- | -------------- |
| Sirius                 | `* alf CMa`       | `SB*`     | −1.46 | 2.64 pc, derived from parallax 379.21 mas (2007A&A...474..653V) | —              |
| Betelgeuse             | `* alf Ori`       | `s*r`     | 0.42  | 152.67 pc, derived from parallax 6.55 mas                       | —              |
| Polaris                | `* alf UMi`       | `cC*`     | 2.02  | 132.63 pc, derived from parallax 7.54 mas                       | —              |
| Vega                   | `* alf Lyr`       | `dS*`     | 0.03  | 7.68 pc, derived from parallax 130.23 mas                       | —              |
| Orion Nebula (M42)     | `M  42`           | `HII`     | —     | 433 pc (parallax, 2020A&A...633A..51Z)                          | 66′ × 66′      |
| Andromeda Galaxy (M31) | `M  31`           | **`AGN`** | 3.44  | 761 kpc (2021ApJ...920...84L)                                   | 199.5′ × 70.8′ |
| Pleiades (M45)         | `Cl Melotte   22` | `OpC`     | —     | 135.4 pc (2022ApJ...939...94M)                                  | 76.9′          |
| Eagle Nebula (M16)     | `M  16`           | `OpC`     | —     | 1582 pc (2021MNRAS.504..356D)                                   | 80′            |
| Crab Nebula (M1)       | `M   1`           | `SNR`     | —     | 2 kpc (1973PASP...85..579T — single measure)                    | 7′ × 5′        |
| Lagoon Nebula (M8)     | `M   8`           | `OpC`     | —     | 1272 pc (2020A&A...633A..51Z)                                   | —              |

Notes that must not be lost:

- **`otype` is shown verbatim.** M31's SIMBAD type is `AGN` (its nucleus), not “galaxy”; the UI keeps
  the raw type and applies a local presentation mapping for grouping only.
- Distances are **catalogue measures**, sometimes heterogeneous. Parallax-derived values are marked
  `derived`; extended objects use a chosen `mesDistance` row with its bibcode. M1 rests on a single
  1973 measure and is the weakest number in the set.
- Two V magnitudes are absent; the panel shows “Not recorded”.

### Images and credit (8 of 10)

| Object           | NASA id  | Credit as returned                                                                                            |
| ---------------- | -------- | ------------------------------------------------------------------------------------------------------------- |
| Betelgeuse       | PIA16680 | `ESA/Herschel/PACS/L. Decin et al.` — **third-party named; confirm before republishing** (UI shows a warning) |
| Vega             | PIA16610 | `NASA/JPL-Caltech` — **artist's concept**, labelled in the title                                              |
| Orion Nebula     | PIA04227 | `NASA and the Hubble Heritage Team STScI/AURA`                                                                |
| Andromeda Galaxy | PIA04921 | `NASA/JPL/California Institute of Technology`                                                                 |
| Pleiades         | PIA09262 | `NASA/JPL-Caltech`                                                                                            |
| Eagle Nebula     | PIA09109 | `NASA/JPL-Caltech/STScI/Institut d'Astrophysique Spatiale`                                                    |
| Crab Nebula      | PIA03606 | `NASA/ESA/JPL/Arizona State Univ.`                                                                            |
| Lagoon Nebula    | PIA14728 | `NASA/JPL-Caltech`                                                                                            |

**Sirius and Polaris have `image: null` on purpose.** No NASA-library asset carried a usable credit,
and the only APOD Polaris entry is `Image Credit & Copyright: Davide Coverta` — third-party copyright,
excluded rather than assumed.

## Where each credit appears in the UI

- Image title + credit + link to the source page: object panel figure caption.
- Simbad + retrieval date + coordinate bibcode: object panel footer.
- Aladin Lite link, CDS HiPS imagery, SIMBAD, NASA: site footer.
- Aladin's own attribution link is left visible inside the sky (required by the project's licence
  notes).

## Known gaps

- Curated descriptions (`description: null`).
- Constellation values (see above).
- SIMBAD/VizieR licence wording unverified during the CDS incident.
- Portrait/illustration rights for any future star images not checked.
