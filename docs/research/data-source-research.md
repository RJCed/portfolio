# Astronomical data & image sources — verified 2026-12-11 (UTC)

All claims below come from HTTP calls made on **2026-12-11** (UTC). Nothing is from memory.
Companion file: `catalogue.json` (10 objects, every number from a real SIMBAD query).

## ⚠️ Two findings that change the plan

1. **CDS Strasbourg is down for astronomy services.** `https://simbad.cds.unistra.fr/` now serves a notice: _"CDS is experiencing a cybersecurity incident within its network of servers located in Strasbourg… access to SIMBAD, VizieR, Aladin image surveys, X-Match and other services hosted on our main site cds.unistra.fr is currently degraded."_ Every service path on that host returns **404** (`/simbad/sim-tap`, `/simbad/sim-id`, `/simbad/sim-script`); `tapvizier.cds.unistra.fr` fails to connect (**000**). The same page lists official mirrors — **use those**.
2. **The legacy APOD API is already dead.** `https://api.nasa.gov/planetary/apod` returned **503** on 3/3 attempts (`upstream connect error… connection termination`), including with a demo key. Today is past the 2026-12-01 retirement date. Only the new WP endpoint works.

## Part 1 — object metadata: CORS test and verdict

Test: `curl -sI -H "Origin: https://example.com" …`. "ACAO" = `access-control-allow-origin` response header.

| Source                        | Exact endpoint                                                                  | ACAO                                           | Browser-live?         | Build-time?         |
| ----------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------- | --------------------- | ------------------- |
| SIMBAD TAP (CfA mirror)       | `https://simbad.cfa.harvard.edu/simbad/sim-tap/sync`                            | `*`                                            | **yes**               | yes                 |
| SIMBAD TAP (IDIA mirror)      | `https://simbad.idia.ac.za/simbad/sim-tap/sync`                                 | `*`                                            | **yes**               | yes                 |
| SIMBAD TAP (Strasbourg)       | `https://simbad.cds.unistra.fr/simbad/sim-tap/sync`                             | —                                              | **404 (down)**        | no                  |
| SIMBAD sim-id (mirror)        | `https://simbad.cfa.harvard.edu/simbad/sim-id?Ident=Sirius&output.format=ASCII` | `*`                                            | **yes**               | yes                 |
| VizieR ASU (CfA mirror)       | `https://vizier.cfa.harvard.edu/viz-bin/asu-tsv`                                | `*` (+`access-control-allow-headers`)          | **yes**               | yes                 |
| VizieR TAP                    | `https://tapvizier.cds.unistra.fr/TAPVizieR/tap/sync`                           | —                                              | **unreachable (000)** | no                  |
| ESA Gaia TAP                  | `https://gea.esac.esa.int/tap-server/tap/sync`                                  | **absent**; preflight OPTIONS → **403**        | **no — CORS-blocked** | **yes, build only** |
| NASA science.nasa.gov WP REST | `https://science.nasa.gov/wp-json/wp/v2/…`                                      | **echoes the Origin** (tested 3, incl. `null`) | yes                   | yes                 |

**Mirror → rule:** SIMBAD/VizieR must be called **build-time** in the shipped design (CDS is in incident mode and mirror data lags: Harvard mirror content _"ingested up to 2026-10-14"_). They _can_ run live (ACAO `*`), so a live path is technically possible — but a degraded upstream would break the UI, so bake a snapshot at build and treat live queries as optional enhancement. **Gaia cannot be live at all.**

### SIMBAD detail

- **Query language:** ADQL over TAP 1.0: `GET {base}/sync?request=doQuery&lang=adql&format=json&query=<ADQL>`. Verified `format=json`; TAP standard also offers votable/csv (not tested).
- **Path:** TAP lives at `/simbad/sim-tap/` (trailing slash, **not** the bare `/simbad/sim-tap` used in older docs — bare form 404s).
- **Schema:** 31 tables in schema `public`: `basic, ident, ids, allfluxes, alltypes, flux, mesDistance, mesDiameter, mesSpType, mesPLX, mesOtype, otypes, otypedef, ref, biblio, …`.
- **Fields it can supply:** `basic.main_id, otype, otype_txt, ra, dec, coo_bibcode, sp_type, plx_value/plx_err/plx_bibcode, morph_type`; **angular size** `galdim_majaxis/minaxis` — unit `arcmin`, confirmed from `TAP_SCHEMA.columns.unit`, plus `galdim_angle` in `deg`; **V magnitude** `allfluxes.V` (+`B`); **distance** `mesDistance(dist, unit, minus_err, plus_err, method, bibcode, qual)`; diameter `mesDiameter`; **aliases** `ident.id` / `ids.ids` (Sirius returned 63 identifiers incl. `HD  48915`, `HIP 32349`, `HR  2491`).
- **Constellation: NOT available.** Verified three ways — `TAP_SCHEMA.columns` has no constellation column, `sim-id` ASCII has none, the HTML view has none. Only indirect: a star's `main_id` Bayer designation encodes it (`* alf CMa` → CMa). `catalogue.json` sets `constellation: null` and explains this per entry.
- **Rate limits / fair use:** `/capabilities` advertises `<executionDuration>`, `<outputLimit>`, `<uploadLimit>` elements, but values are nested and I could not extract them — **treat as unknown**. `SELECT TOP 200000` returned rows with no cap error. No published per-IP quota found.
- **Licence/attribution:** the CDS licence page (`https://cds.unistra.fr/vizier-org/licences_vizier.html`, advertised as `rights_uri` in VizieR output) returned **404 "Page unavailable"** during the incident — **not verified**; keep an "acknowledge CDS/SIMBAD" line and re-check when CDS recovers.

### VizieR detail

- **TAP is unusable today**; use the **ASU URL protocol** on the mirror: `-source=I/239/hip_main&-c=<ra> <dec>&-c.u=deg&-out=HIP,RAICRS,DEICRS,Vmag&-out.max=3`.
- Response `text/tab-separated-values`, header lines documented in-band (`#INFO server_software=VizieR/7.6.1`, `#INFO publisher=CDS`, catalogue `rights_uri`).
- Can supply catalogue-native ids, positions, magnitudes, cluster membership; **no descriptions**, catalogue-specific schemas only.
- **`VI/42`** = _Identification of a Constellation From Position (Roman 1987)_ — table columns `RA_low, RA_up, DE_low, const` (B1875). **`VI/49/constbnd`** = boundary data. Both retrievable, but the position→constellation **algorithm must be implemented correctly** — I tried and failed to validate it (8/10 objects returned no match), so I did **not** ship derived constellation values.

### ESA Gaia detail

- **Fields verified** in `gaiadr3.gaia_source`: `source_id, ra (deg), dec (deg), parallax, phot_g_mean_mag`.
- **No ACAO header; OPTIONS preflight 403** ⇒ unreachable from a browser page. Build-time only.
- **Credit:** `https://www.cosmos.esa.int/web/gaia-users/credits` — per-Data-Release acknowledgement + citation instructions, plus a "Gaia Data License" link. Read the DR-specific page; I did not verify licence wording.

## Part 2 — imagery

| API                        | Endpoint                                                                              | ACAO                 | Key?     | Licence / credit field                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------- | -------------------- | -------- | -------------------------------------------------------------------------------------------------- |
| NASA Image & Video Library | `https://images-api.nasa.gov/search?q=…&media_type=image&page_size=8`                 | `*`                  | **none** | no `rights` field in search results                                                                |
| ↳ asset list               | `https://images-api.nasa.gov/asset/{nasa_id}`                                         | —                    | none     | returns `~orig`, `~small`, `~thumb`, `metadata.json` (**returned as `http://`, rewrite to https**) |
| ↳ real metadata            | `https://images-assets.nasa.gov/image/{nasa_id}/metadata.json`                        | **none (0 headers)** | none     | **`XMP:Credit`**, `AVAIL:SecondaryCreator`, `AVAIL:Photographer`                                   |
| ESA/Hubble                 | `https://esahubble.org/images/{id}/` + `https://esahubble.org/images/feed/` (RSS 2.0) | `*`                  | none     | **CC BY 4.0 + MANDATORY credit line**                                                              |
| NASA APOD (new)            | `https://science.nasa.gov/wp-json/wp/v2/apod-basic?per_page=2`                        | **echoes Origin**    | **none** | `credit` and `copyright` (both HTML)                                                               |
| ↳ by date                  | `https://science.nasa.gov/wp-json/wp/v2/apod-basic/260610`                            | same                 | none     | single object                                                                                      |
| APOD legacy                | `https://api.nasa.gov/planetary/apod`                                                 | —                    | —        | **503 — retired**                                                                                  |

**NASA Image & Video Library shape** — `collection{version,href,metadata{total_hits},items[],links[]}`; each item `{href, data[0]{center,date_created,description,description_508,keywords,media_type,nasa_id,secondary_creator,title}, links[]}`. Note `https://images-api.nasa.gov/metadata/{id}` returns **only** `{"location": …}` — the `AVAIL:*` block (13 keys: Album, Center, DateCreated, Description, Description508, Keywords, Location, MediaType, NASAID, Owner, Photographer, SecondaryCreator, Title) is at the `images-assets` URL. **There is no `AVAIL:License`/`AVAIL:Rights` key** in the record I inspected, and `XMP:Rights` was absent.

**Licence (NASA, verbatim)** — `https://www.nasa.gov/nasa-brand-center/images-and-media/`: _"NASA content … generally are not subject to copyright in the United States… NASA should be acknowledged as the source of the material. NASA occasionally uses copyright-protected material of third parties with permission… Those images will be marked identified as copyright protected with the name of the copyright holder. NASA's use does not convey any rights to others to use the same material."_

**ESA/Hubble (verbatim)** — `https://esahubble.org/copyright/`: _"ESA/Hubble images, videos and web texts are released under the Creative Commons Attribution 4.0 International license and may on a non-exclusive basis be reproduced without fee provided they are clearly and visibly credited."_ Image pages add: _"Crediting this image with the full credit line, in a visible way is MANDATORY, if you want to use it without paying a fee."_ Example credit (`/images/heic1501a/`, Eagle Nebula): `NASA, ESA/Hubble and the Hubble Heritage Team`. **No JSON API** (`/api/` → 404; `?format=json` → HTML): only HTML + RSS, so ESA/Hubble is scrape-only and best pre-baked at build time.

**APOD (verbatim)** — `https://apod.nasa.gov/apod/lib/about_apod.html` **301 →** `https://science.nasa.gov/apod/apod-about/`: _"Some of the images are copyrighted and to use these pictures publicly or commercially one must write to the owners for permission. For the copyrighted images, the copyright owner is identified in the APOD credit line… NASA images are in the public domain… Neither NASA nor APOD can grant per[mission]…"_ ⇒ **third-party exclusion is real and per-image.** The reliable discriminator is whether `credit`/`copyright` contains `Copyright:` (e.g. `Image Credit & Copyright: Davide Coverta` = all rights reserved) vs a pure `Credit: NASA, ESA, …`.

**Gotcha for a WebGL/three.js portfolio:** `images-assets.nasa.gov` sends **no ACAO**, so those JPEGs cannot be `fetch()`ed or used as textures with `crossOrigin="anonymous"` — the canvas would taint. `assets.science.nasa.gov` (APOD `hdurl` host) **does** send `ACAO: *`. ⇒ **rehost NASA-library images in the build output**, or prefer APOD `hdurl` URLs.

## Part 3 — catalogue (`catalogue.json`)

Every value from SIMBAD via the CfA mirror; distances either a chosen `mesDistance` row (with bibcode + method) or explicitly marked `DERIVED` from parallax (`d = 1000/plx`).

| Object        | SIMBAD `main_id`  | `otype`   | V     | Distance (provenance)                                         | Angular size                           |
| ------------- | ----------------- | --------- | ----- | ------------------------------------------------------------- | -------------------------------------- |
| Sirius        | `* alf CMa`       | `SB*`     | −1.46 | 2.64 pc **derived** from plx 379.21 mas (2007A&A...474..653V) | null                                   |
| Betelgeuse    | `* alf Ori`       | `s*r`     | 0.42  | 152.67 pc **derived** from plx 6.55 mas                       | null                                   |
| Polaris       | `* alf UMi`       | `cC*`     | 2.02  | 132.63 pc **derived** from plx 7.54 mas                       | null                                   |
| Vega          | `* alf Lyr`       | `dS*`     | 0.03  | 7.68 pc **derived** from plx 130.23 mas                       | null (diam. 3.77e6 km, interferometry) |
| M42 Orion     | `M  42`           | `HII`     | null  | 433 pc, plx, 2020A&A...633A..51Z (4 measures, 433–500)        | 66×66 arcmin                           |
| M31 Andromeda | `M  31`           | **`AGN`** | 3.44  | 761 kpc, 2021ApJ...920...84L (14 measures, 700–820 kpc)       | 199.53×70.79 arcmin                    |
| M45 Pleiades  | `Cl Melotte   22` | `OpC`     | null  | 135.4 pc, paral, 2022ApJ...939...94M (10 measures, 128–147)   | 76.86×76.86 arcmin                     |
| M16 Eagle     | `M  16`           | `OpC`     | null  | 1582 pc, paral, 2021MNRAS.504..356D (7, 1582–1800)            | 80×80 arcmin                           |
| M1 Crab       | `M   1`           | `SNR`     | null  | 2 kpc, 1973PASP...85..579T (**only 1 measure — weak**)        | 7×5 arcmin                             |
| M8 Lagoon     | `M   8`           | `OpC`     | null  | 1272 pc, plx, 2020A&A...633A..51Z                             | null                                   |

`otype` is returned verbatim: **M31 is classified `AGN`** (nucleus), M42 is `HII`, M1 is `SNR` — do not relabel these as "galaxy"/"nebula" without a mapping layer.

**Images (8/10)** — all confirmed HTTP 200 `image/jpeg`, credit read from `images-assets…/metadata.json`:
`Betelgeuse` PIA16680 (credit `ESA/Herschel/PACS/L. Decin et al.` — **third-party named, verify before use**), `Vega` PIA16610 (artist's concept — must be labelled), `M42` PIA04227, `M31` PIA04921, `M45` PIA09262, `M16` PIA09109, `M1` PIA03606, `M8` PIA14728.
**Sirius and Polaris are `null`:** no NASA-library asset has a usable credit (Sirius searches returned unrelated records; Polaris returned SOFIA observatory photos), and the only APOD Polaris entry (`apod-basic/250114`, "North Star: Polaris and Surrounding Dust") is `Image Credit & Copyright: Davide Coverta` — **third-party copyright, excluded on purpose**.

## Confidence and unknowns

**High confidence** (directly exercised): every CORS header, status code, JSON key list and credit string in the tables above; all SIMBAD numerics in `catalogue.json`; APOD legacy being 503; ESA/Hubble having no JSON API.

**Medium:** distance choices — SIMBAD stores many heterogeneous measures; I picked parallax-first then newest bibcode and recorded `all_measures_n` + `spread_pc` so the choice is auditable. M1 rests on a single 1973 measure.

**Not verified / open:**

- SIMBAD & VizieR **licence/attribution wording** — both CDS licence pages were unavailable (404) during the incident. Re-check `https://cds.unistra.fr/vizier-org/licences_vizier.html`.
- SIMBAD TAP **numeric** `outputLimit`/`executionDuration`; no published rate limit found for any source. NASA images-api rate limits undocumented in what I read.
- **No NASA-hosted written notice** of the APOD retirement was found (`api.nasa.gov` is a JS app; `nasa/api-docs` index.html fetch returned 14 bytes). Retirement is confirmed **empirically** (503), and a third-party writeup states the 2026-12-01 cutoff — treat the date as corroborated, not primary-sourced.
- **Constellation** for the 6 non-stellar objects is `null`: SIMBAD has none, and my VizieR VI/42 implementation failed validation. Derive at build time with a vetted library (e.g. astropy `get_constellation`) and re-verify.
- Mirror staleness: Harvard mirror data ingested to **2026-10-14**, so values may lag Strasbourg.
- ESA/Hubble per-image **third-party exclusions** beyond the mandatory-credit rule were not resolved; only `heic1501a` was inspected.
- Sirius/Polaris image rights for any alternative source not checked.
