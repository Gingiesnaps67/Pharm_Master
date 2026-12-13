# PHARM MASTER 2.3 — ATI remediation, source coverage, HESI-style Challenge Mode (2026-11-22)

## Added
- **ATI Focused Review** (Exams → ATI Focused Review; also linked from Home and the Practice exam page)
  - 21 topics from the ATI Pharmacology report. Each topic has a micro-lesson: cues → mechanism → pre-dose assessment and best action → follow-up and teaching, plus a memory cue.
  - 63 original application items (3 per topic). Each has a rationale for every option and a "closest distractor" explanation.
  - Mastery requires 3 correct first attempts on different items over at least 2 days. Confidence mismatches are flagged (sure but wrong, or guessed right).
  - 10/20/30-minute sessions (6/12/18 unseen items), ordered cardio → endocrine → neuro, then safety, renal, antibiotics and calculations. Within each group, topics are weighted by missed points × harm.
  - Six-skill clinical-judgment dashboard with sample sizes (a percent shows only once a skill has 5+ attempts).
  - ATI baseline is shown in a collapsed panel with scores only. There is no HESI conversion and no pass prediction.
- **Challenge Mode — HESI PHARM**
  - Form A and Form B are both complete and use disjoint items. Each has 60 items: 42 scored traditional, 2 hidden unscored pilots, 12 unfolding case items and 4 standalone NGN items.
  - Both forms match the blueprint: 14 cardio, 12 endo, 8 neuro/psych, 7 antimicrobial, 6 renal, 4 resp, 3 GI, 3 pain/MSK, 3 maternal/peds/repro/skin.
  - Form A: 38 ATI-linked items and 6 calculations. Form B: 37 ATI-linked items and 6 calculations. In both forms 100% of items are application level or higher.
  - Form B cases: B1 renal impairment with vancomycin/gentamicin toxicity; B2 anticholinergic delirium in Parkinson disease (haloperidol contraindication; carbidopa-levodopa timing).
  - Exam behavior:
    - 130-minute timer (adjustable). It pauses while the app is hidden, saves every 10 s and auto-submits at 0.
    - Resume after reload; case steps unfold in order and lock after you move on; double-submit guard.
    - Options are randomized per attempt for MC, SATA, bow-tie and (new) cloze, with keys remapped.
  - Scoring:
    - Normalized score out of 58; pilots are excluded.
    - NGN multiple response uses ±1 per choice with a floor of 0. Traditional SATA is all-or-nothing.
    - Matrix, cloze and bow-tie earn partial credit. Raw NGN points and strict accuracy are shown separately.
  - Results:
    - Per-system and per-skill breakdowns, time per item, high-risk misses and error-reason tags.
    - "New question on this concept" follow-ups and spaced recall at 1/3/7/14 days.
  - Also included: a 25-item rapid drill and 50-item focused practice, both labeled as not the HESI format.
- **Source coverage center** (Exams → Source coverage)
  - 186 entries: 143 cards plus 43 linked class/alias entries.
  - Columns: generic, brand, class, route, systems, source file/pages, review flag, ATI flag, card, status, notes. Includes filters and CSV export.
  - Review deck: 87/87 pages audited. 2 rows are still pending: p. 53 (label check) and "course review" (source not provided).
  - Gap terms: 60 review-deck terms and 8 ATI drugs, 68/68 resolved to a card or class entry.

## Content
- 4 new cards: enalapril, varicella vaccine, tetracycline, diphenhydramine. Total cards: 139 → 143.
- 13 accuracy corrections that show the course text next to the current reference: transfusion premed, pediatric codeine, codeine and breastfeeding, loop diuretic sodium, K-sparing diuretics, K⁺ foods, itraconazole, IM gentamicin, ketorolac, lactulose, filgrastim, naloxone, annual Pap.
- Near-duplicate card names fixed (PTU, omeprazole).

## Fixed
- ATI items used body-system keys that don't exist ("renal", "safety"). This crashed the Practice exam results screen whenever an ATI item was drawn. They are now mapped to real systems, and the results screen ignores unknown keys.
- ATI item sources now use the standard source format, so they show correctly in feedback.
- Cloze blanks are now randomized. Form A's correct option was always listed first.
- The mobile tab bar is now opaque, which fixes a dark-mode contrast failure.
- The ATI step indicator now uses valid list markup.

## Tests (all run on this build)
| Suite | Result |
|---|---|
| test_chal.py (new) | 42/42 |
| test_lq.py | 77/77 |
| test_mm.py | 62/62 |
| test_ins.py | 58/58 |
| test_v2.py | 39/39 |
| test.py | 21/21 reached checks pass |
| lock/test_lock.py | 11/11 |
| tests/mm.test.js | 149,189 checks pass (20,250 generated problems) |
| tests/parse_ins.test.js | 38/38 |
| check.js | no data errors |

- test_chal.py covers:
  - Form completeness, blueprint, disjointness, ATI/math/Bloom quotas, and key, rationale and remediation integrity.
  - Scoring for every format, including the NGN floor and pilot exclusion.
  - Double-submit, randomization, case order and locking, reload/resume, timer, and a full UI run of Form B with remapped keys (100%).
  - Review reasons and follow-ups, drill and practice, and ATI mastery across 2 days, confidence mismatch, sessions and topic drills.
  - Coverage filters, CSV export and card links.
  - No horizontal scroll at 375/430/768/1280, axe serious/critical in light and dark, and no page errors.
- test.py now waits for async navigation after submitting an exam or finishing a session. These were timing races in the test, not app bugs.

## Known limits
- The 428-term screening CSV mentioned in the request wasn't attached, so it isn't reconciled.
- Project-packet text has no page markers, so coverage locations are file-level (plus the page cited on each card).
- 10 cards are reference-sourced, meaning they weren't found in the course files searched.
- The Challenge forms are original practice items. They are not Elsevier items, and the scores aren't on Elsevier's scale.
