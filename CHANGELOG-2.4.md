# PHARM MASTER 2.4 — Lab Values Master Lab (2026-11-24)

Backups were made before any change: `backups/v8-20261124/` (HTML, bundle, sources, locker) and `backups/db-20261124/` (cloud progress, version 410). Existing features and progress are untouched; the progress format only gains an `S.labs` section (additive).

## Added — Labs tab (bottom bar) · also linked from Home
- **70 lab cards in 9 categories:** CBC, electrolytes, kidney, liver, coagulation, glucose & endocrine, ABGs, cardiac & high-yield, and drug levels.
  - Each card has a 10-second quick glance with a range graphic. Low, normal and high are shown with colour, words and icons.
  - Sections on every card: what it is, what's normal, low, high, which medications affect it (linked to your medication cards), what the nurse does, a HESI scenario, and a memory aid.
  - Every value is labelled with what kind of number it is: teaching range, lab-specific, therapeutic drug target, or patient goal.
  - Source table on every card: course file plus page or section, with current references marked as "not course text".
  - **Where your sources disagree, the card says so:**
    - Calcium: 8.5 vs 9.0 lower limit
    - Magnesium: 1.7–2.4 vs 1.5–2.5
    - Bicarbonate: 22–26 vs 21–28
    - SaO₂: 92 vs 95% lower limit
    - aPTT on heparin: 1.5–2.5× vs 1.5–2× control
    - Lithium: 0.6–1.2 vs 0.4–1.3
    - ANC: course "normal" 3,000–7,000 vs the < 1,500 neutropenia definition
    - Theophylline: 10–20 vs 5–15
    - Gentamicin and vancomycin: course peak/trough vs current protocol-based dosing
    - A1c: three different course "normal" ranges
- **High vs. low:** 12 priority labs side by side, with the physiology behind each and a scenario question.
- **Medications & labs:** 48 medications, each with required lab monitoring, expected changes, dangerous findings and patient teaching.
  - The same panel now appears on each medication card.
  - Where routine labs aren't needed, the panel says so (acetaminophen at usual doses, enoxaparin anti-Xa, PT/INR for DOACs).
- **Critical lab challenge:** 6 unfolding cases at four levels (Beginner → HESI Expert). Each case runs abnormal → explain → drug → assess → act → evaluate, with trend graphs.
- **Question bank:**
  - 88 original items: 52 standalone plus 36 case steps.
  - Formats: single best answer, select-all, prioritization, matrix and bow-tie.
  - 146 generated variants:
    - 135 "flag the value" drills, each judged only against the interval printed in the item
    - 6 urine-output calculations
    - 5 ANC calculations
  - Every rationale names why the answer is best, why the runner-up is less appropriate, the cue, the lab result that changes the priority, the medication link and what improvement looks like.
- **LAB HESI exam:** 10, 20, 30 or 50 items, timed exam mode, resumable, weighted to your ATI weak areas. History is saved.
- **Flashcards:** 199 cards.
  - You must type an attempt and pick a confidence level before the answer reveals.
  - Correct, partly, missed and confidence are tracked separately.
  - Review boxes run 1 → 3 → 7 → 14 → 30 days. A missed card returns in about 10 minutes with a different example.
  - Opening a card never counts toward mastery.
- **Quick sheet:** printable, mobile-friendly, with a Top-20 filter, a hide-values memory mode and chips marking values that vary.
- **ABG step-by-step:** type any ABG and the interpretation builds step by step (ROME rule, compensation, mixed disorders). Includes a practice mode.
- **ATI remediation:** 9 targeted lessons (cardio monitoring, electrolytes, kidney/toxicity, glucose/insulin, anticoagulants, drug levels, antibiotics, danger cues, evaluating outcomes). ATI scores are shown as guidance, not prediction.
- **Dashboard:** six learning options, 5/10/20-minute sessions, mastery by category, due cards, missed-question history and recent exam scores.

## Changed
- The bottom bar has six areas (Home, Learn, MED Math, **Labs**, Exams, Progress).
- Quiz feedback now shows the structured six-part rationale whenever an item has one.

## Tests (this build)
| Suite | Result |
|---|---|
| test_lab.py (new) | 46/46 |
| test_chal.py | 52/52 |
| test_lq.py | 77/77 |
| test_mm.py | 62/62 |
| test_ins.py | 58/58 |
| test_v2.py | 39/39 (nav check updated from 5 to 6 areas) |
| test.py | 21/21 reached checks |
| lock/test_lock.py | 11/11 |
| tests/mm.test.js | 149,189 checks |
| tests/parse_ins.test.js | 38/38 |
| check.js | no data errors |

- test_lab.py checks:
  - Every lab has a range, kind, source and nursing actions; all requested tests exist.
  - All 70 cards render with their citations.
  - Lab ↔ medication links work in both directions.
  - Flag drills match their own interval; urine-output and ANC math is recalculated in Python.
  - ABG interpreter (including the matrix item's key).
  - A full 6-step case run scores 100%.
  - Exam score equals the expected score and is saved.
  - Flashcards: gating, separate tallies, reload persistence and mastery rules.
  - Quick-sheet filters, sessions, levels and remediation.
  - No horizontal scroll at 375/430/768/1280, axe light and dark, and no page errors.

## Known limits
- Compact lab facts marked "Current reference" weren't in the course files searched. Verify them with your drug guide or lab manual.
- Project packets have no page markers. Except for the renal master (pp. 7–8) and the PHARM slides (page numbers), citations are section-level.
- Six course files have no text copy this session (see Source coverage), so lab values in them may be missing here.
- These are original practice items, not HESI items. Scores aren't on Elsevier's scale.
