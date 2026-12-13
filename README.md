# PHARM MASTER

Nursing pharmacology study app (single-file HTML) for HESI PN Exit prep. **Version 3.0** — see `CHANGELOG-3.0.md` and `coverage/COVERAGE-3.0.md`.

What's inside: 158 medication cards plus 436 class/quick entries, universal search (`/` or Ctrl/⌘+K), Clinical Judgment Studio, mechanism diagrams, MED Math, Insulin Learning Lab, Lab Values Master Lab, HESI mock exams, Pharm Challenge, ATI Focused Review and a source-coverage audit.

- `pharm-master.html` — the built app; open it in a browser.
- `src/` — source files. Run `python3 build.py` to rebuild the HTML from `src/`.
- `test*.py`, `tests/`, `check.js`, `audit/` — automated tests (Playwright / Node).
- `backups/` — earlier versions of the app.
- `coverage/` — 3.0 source audit report and per-term CSV.
- `index.html` + `manifest.webmanifest` + `service-worker.js` — GitHub Pages / iPhone home-screen (offline) version.

For education only — not for real-time medication administration decisions.
