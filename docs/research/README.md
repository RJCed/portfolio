# Research notes

Raw research produced for this phase, kept verbatim so the conclusions can be audited rather than
trusted. Retrieved **2026-12-11 (UTC)**; claims about upstream services are only true as of that date.

| File                      | What it is                                                                                               |
| ------------------------- | -------------------------------------------------------------------------------------------------------- |
| `engine-research.md`      | Engine comparison with per-engine notes, licences, maintenance data and verified API snippets            |
| `data-source-research.md` | SIMBAD/VizieR/Gaia/NASA/ESA endpoint tests, CORS results, licence wording, catalogue summary             |
| `design-research.md`      | Visual system research, computed contrast ratios, layout and component specs, font licences              |
| `catalogue-verified.json` | The raw 10-object catalogue (every value from a SIMBAD query, with per-object query list and provenance) |

These files are inputs, not ship copy. The decisions they support are in
[`../ENGINE_EVALUATION.md`](../ENGINE_EVALUATION.md),
[`../DATA_SOURCES_AND_ATTRIBUTION.md`](../DATA_SOURCES_AND_ATTRIBUTION.md) and
[`../DESIGN_SYSTEM.md`](../DESIGN_SYSTEM.md).

Two findings worth re-checking before launch:

1. **CDS Strasbourg was degraded** during this research (cybersecurity incident). SIMBAD/VizieR calls
   used the Harvard mirrors; licence pages were unreachable and remain unverified.
2. **The legacy NASA APOD endpoint returned 503** (retired), while
   `science.nasa.gov/wp-json/wp/v2/apod-basic` worked without a key.
