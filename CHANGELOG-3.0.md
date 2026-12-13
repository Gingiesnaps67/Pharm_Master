# PHARM MASTER 3.0 — Complete Source Audit, Medication Coverage, Search and Clinical Judgment

Release date: 2026-12-13. This is an upgrade of 2.4, not a new app. All 2.4 features, MED Math, the Insulin Learning Lab, the Lab Values Master Lab, HESI mock exams, the Pharm Challenge and saved progress are kept. Progress uses the same storage key (`pharm-master-v1`), so nothing is reset or re-uploaded. A byte-identical copy of 2.4 is in `backups/v6-2.4-20261124/`.

## Source audit
- Medication names were matched page by page across 17 indexed sources (the course PDFs and docs, the PHARM HESI REVIEW slides, the ATI report and the course review notes). Five more docs were read in session and checked with project search.
- **697 medication terms** found; **696 resolve** to a card, alias or entry. The one left is benzyl alcohol, a preservative.
- New in-app panel: **Exams → Source coverage → Source audit 3.0**. It shows the per-source inventory and a filterable table of every term with its status and source pages.
- Each medication card has a "Found in N course files" chip that lists the files and pages.
- Full report: `coverage/COVERAGE-3.0.md`. Per-term CSV: `coverage/source_coverage_3.0.csv`.

## Medication coverage
- **15 new full cards**, each checked against FDA/DailyMed labels or CDC guidance with linked references: timolol (ophthalmic), pilocarpine, RSV antibodies (nirsevimab/palivizumab), MMR/rubella vaccine, hepatitis B vaccine + HBIG, linezolid, sumatriptan, oxcarbazepine, cyclosporine/tacrolimus, cholestyramine, isosorbide mono/dinitrate, pancrelipase, bismuth subsalicylate, mesalamine/sulfasalazine and meclizine.
- **179 new quick entries** (class + one key nursing point, linked to the closest full card). These cover antiarrhythmics, antiplatelets, thrombolytics, -prils and -sartans, LABAs and inhaled steroids, antihistamines, antiepileptics, MS and Parkinson drugs, antipsychotics and antidepressants, laxatives, antiemetics, transplant and hepatitis drugs, HIV drugs, oncology agents, bisphosphonates, vaccines, reproductive and skin agents. They are labelled *verify* and never used in scored questions.
- Existing entries now point to the new cards (isosorbide, sulfasalazine, tacrolimus, hepatitis B vaccine).
- Wording: the remaining "lecture"/"instructor" phrases in the lab data were replaced.

## Universal search
- Search from any screen with the header **Search** button, the <kbd>/</kbd> key or <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>K</kbd>. The full results page is `#search/<query>`. The home search uses the same engine.
- It finds:
  - generic and brand names
  - 92 abbreviations and common names (HCTZ, NTG, tPA, MOM, Pepto, Synagis…)
  - misspellings, via sound-alike matching and typo distance ("furosimide" → furosemide, "did you mean")
  - classes and stems ("-pril", "statin", "beta blocker")
  - lab words ("hyperkalemia" → potassium)
  - adverse effects, indications and antidotes
  - study tools
- Results are grouped as medication cards, class/quick entries, lab values and tools, with keyboard navigation.

## Visual teaching layer
- A **Snapshot** sits at the top of every medication card in seven colour-coded tiles: what it does, check before giving, danger signs, labs (linked), teach, antidote, and memory hook. Below them are the audit chip and the checked references.
- **Mechanism diagrams** (Exams → Clinical Judgment → diagrams), each with an analogy or mnemonic and a text version:
  - diuretic sites on the nephron
  - anticoagulant targets on the clotting cascade
  - autonomic receptors

## Clinical Judgment Studio (new)
- Eight medication cases in the six NCSBN clinical-judgment steps, with a tabbed patient chart (notes, vitals, labs, MAR), NGN-style +/- scoring and a rationale for every step:
  - digoxin toxicity
  - heparin-induced thrombocytopenia
  - supratherapeutic INR
  - opioid respiratory depression
  - insulin hypoglycemia
  - lithium toxicity
  - magnesium toxicity
  - ACE-inhibitor angioedema
- Built around the ATI weak spots: every case starts with *recognize cues* and ends with *evaluate outcomes*. First attempts count toward the ATI Focused Review clinical-judgment stats.

## Fixes
- Lab-monitoring summary no longer nests a link inside the disclosure toggle (axe *nested-interactive*).
- The search dialog closes when you navigate.
- Offline cache bumped to `pharm-master-offline-v3`, so installed iPhone copies pick up 3.0.
- `lock/test_lock.py` no longer depends on a fixed folder path.

## Tests (all run on this build)
| Suite | Result |
|---|---|
| test_v30.py (new) | 43/43 |
| test_lab.py | 46/46 |
| test_chal.py | 52/52 |
| test_lq.py | 77/77 |
| test_mm.py | 62/62 |
| test_ins.py | 58/58 |
| test_v2.py | 39/39 |
| lock/test_lock.py | 11/11 |
| test.py | no failures |
| tests/mm.test.js | 149,189 passed |
| tests/parse_ins.test.js | 38 passed |
| check.js | no errors |

Accessibility: no serious or critical axe violations on the new screens in light and dark mode, and no horizontal scrolling at 375/430/768/1280 px.

For education only — not for real-time prescribing or medication administration decisions.
