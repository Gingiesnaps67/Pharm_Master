# 3.0 source-audit scripts

Re-run the medication source audit (paths inside point at the working folders used for the Dec 2026 audit; adjust them to where your course files are).

1. `extract.py` — pulls page/paragraph text from each course file into `pages.json` (not committed: it contains course text).
2. `scan.py` — matches medication names (`generics.py` lexicon + every app card, alias and entry) against every page.
3. `resolve3.py` — resolves each term against the built app (`covCSVResolve`, compact entries, search aliases) and adds terms noted from docs that could not be page-indexed.
4. `gen_cov.py` — writes `coverage/source_coverage_3.0.csv` and `src/v30_cover_data.js`.
