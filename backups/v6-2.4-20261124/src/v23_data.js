/* ================= PHARM MASTER 2.3 — data additions =================
   New dedicated profiles (ATI focus + review-deck gaps), remaining review-deck safety corrections,
   references. All new drug facts checked against the references listed in REFS (accessed 2026-11-22). */
Object.assign(REFS, {
  cdcVarPink: { t: "CDC Pink Book, Ch. 22 Varicella — contraindications and precautions", u: "https://www.cdc.gov/pinkbook/hcp/table-of-contents/chapter-22-varicella.html" },
  cdcVarRec: { t: "CDC — Varicella vaccine recommendations (HCP)", u: "https://www.cdc.gov/vaccines/vpd/varicella/hcp/recommendations.html" },
  fdaCodeine: { t: "FDA Drug Safety Communication (Jan 11, 2018) — prescription opioid cough/cold products limited to adults 18+", u: "https://www.fda.gov/drugs/drug-safety-and-availability/fda-drug-safety-communication-fda-requires-labeling-changes-prescription-opioid-cough-and-cold" },
  itraLabel: { t: "Sporanox (itraconazole) capsules prescribing information, 2024 — boxed CHF warning; capsules and solution not interchangeable", u: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/020083s070lbl.pdf" },
  ketoLabel: { t: "Ketorolac tromethamine prescribing information (Drugs.com) — contraindicated in labor & delivery; caution in nursing women; ≤5 days total", u: "https://www.drugs.com/pro/ketorolac.html" },
  ketoLact: { t: "LactMed via Drugs.com — Ketorolac use while breastfeeding (low milk levels with usual oral doses)", u: "https://www.drugs.com/breastfeeding/ketorolac.html" },
  cochraneTx: { t: "Cochrane CD007539 — pre-transfusion medication does not reduce allergic/febrile non-hemolytic reactions", u: "https://www.cochrane.org/evidence/CD007539_pre-transfusion-drugs-preventing-side-effects-blood-transfusions" },
  uspstfCx: { t: "USPSTF — Cervical cancer screening recommendation (interval-based, not annual)", u: "https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/cervical-cancer-screening" },
  naloxLabel: { t: "Naloxone HCl injection prescribing information (Pfizer) — repeat dosing; duration shorter than many opioids", u: "https://labeling.pfizer.com/showlabeling.aspx?id=4542" },
  elsevierWP: { t: "Elsevier — Scientific Evidence for Elsevier HESI PN Exams (2023 white paper), Table 1", u: "https://evolve.elsevier.com/education/wp-content/uploads/sites/2/2023/10/23-NHPlholl-0400-HESI_PN_2023_White_Paper_HR.pdf" },
  ncsbn26: { t: "NCSBN — 2026 NCLEX-PN Test Plan (effective April 2026)", u: "https://www.ncsbn.org/public-files/2026_pn_test-plan.pdf" }
});
SRC.ATI = "ATI Pharmacology report (Nov 22, 2026) — topic list only";

/* ---- dedicated profiles ---- */
DRUGS.push(
  LQD("enalapril", "Enalapril", "Vasotec (IV form: enalaprilat)", "ACE inhibitor (-pril)", ["cardio"], 1, {
    moa: "Blocks angiotensin-converting enzyme → less angiotensin II (vessels relax) and less aldosterone; bradykinin builds up.",
    chain: ["Less angiotensin II and aldosterone", "Vasodilation; less sodium and water retention", "Lower BP; less heart-failure strain"],
    ind: "Hypertension; heart failure; asymptomatic left-ventricular dysfunction", out: "BP at goal; fewer heart-failure symptoms",
    ae: "Dry nonproductive cough, dizziness/orthostatic hypotension (first dose), headache", sae: "Angioedema (face, lips, tongue, airway) — can occur after years of use; hyperkalemia; acute kidney injury; fetal toxicity",
    ci: "History of ACE-inhibitor angioedema; pregnancy (boxed warning: stop when pregnancy is detected); use with aliskiren in diabetes",
    ix: "Potassium supplements, salt substitutes, potassium-sparing diuretics → hyperkalemia; NSAIDs → less effect + kidney risk; diuretics → first-dose hypotension; lithium levels rise",
    mon: "BP (incl. orthostatic), K⁺, creatinine/BUN, swelling of face/lips/tongue, cough",
    nur: "Check BP and the ordered hold parameter before each dose; check K⁺ and creatinine trends; first dose at bedtime / fall precautions, especially with diuretics or volume depletion.",
    teach: "Rise slowly; no potassium salt substitutes unless prescribed; report swelling of face/lips/tongue or trouble breathing immediately (emergency); report persistent dry cough; report pregnancy; don't stop abruptly without the prescriber.",
    anti: "", exam: "Cough = annoying, report. Swollen tongue/lips = airway emergency: stop the drug, call for help, stay with the client.",
    aid: "-PRIL = 'PRILL' cough and K⁺ up; enalapril 'E for Edema of the face — emergency'.", src: ["LQ", "PDF pp. 2–9 (ACE inhibitors)"], v: "S",
    ie: "ATI focus topic: cough vs angioedema, hyperkalemia, BP, renal function, pregnancy.", iesrc: "ATI topic 11 · PDF pp. 2–9", fu: "Facial/tongue swelling or stridor; K⁺ above range; SBP below parameter; rising creatinine with low urine output", cj: "Two answers often look right: 'hold and report cough' vs 'stop drug and call rapid response for lip swelling' — airway always wins."
  }),
  LQD("varicella", "Varicella vaccine (live)", "Varivax; MMRV: ProQuad", "Live attenuated viral vaccine", ["infect", "peds"], 1, {
    moa: "Live weakened varicella-zoster virus stimulates immunity without causing typical chickenpox in an immunocompetent person.",
    chain: ["Live attenuated virus replicates briefly", "Antibody and cell-mediated immunity develop", "Protection against chickenpox"],
    ind: "Children 12 months and older, and susceptible adolescents/adults without evidence of immunity (2 doses)", out: "Immunity — no varicella after exposure",
    ae: "Injection-site soreness/redness, fever, mild varicella-like rash", sae: "Anaphylaxis (rare); disseminated vaccine-strain infection in an immunocompromised person",
    ci: "Severe allergic reaction to a component or a prior dose; pregnancy (or planning pregnancy — avoid pregnancy for 1 month after); significant immunosuppression (leukemia, lymphoma, generalized malignancy, immunodeficiency, immunosuppressive therapy); family history of congenital/hereditary immunodeficiency unless the recipient's immunity is verified",
    ix: "Antibody-containing blood products (wait 3–11 months); acyclovir/famciclovir/valacyclovir within 24 h before (avoid for 14 days after if possible); salicylates — avoid for 6 weeks after (Reye syndrome concern)",
    mon: "Screen before giving: pregnancy, immune status and medications, allergies, recent blood products, acute illness; observe for allergic reaction after",
    nur: "Screen for contraindications before administering; give subcutaneously per product label; document lot and VIS given. Low-dose steroids are not a contraindication — use the CDC/Pink Book guidance and ask the provider when unsure.",
    teach: "Avoid pregnancy for 1 month; avoid aspirin/salicylates for 6 weeks; a mild rash can occur — if a rash develops, avoid contact with immunocompromised people and pregnant people without immunity until it crusts.",
    anti: "", exam: "LIVE vaccine → not in pregnancy, not in severe immunosuppression.", aid: "Live = 'Leave out the Immunosuppressed and the Very pregnant'.", src: null, v: "R",
    ie: "ATI focus topic: live-vaccine contraindications.", iesrc: "ATI topic 1 · CDC Pink Book Ch. 22", fu: "Pregnancy reported at screening; chemotherapy/high-dose immunosuppressive therapy; anaphylaxis to a prior dose", cj: "Precaution ≠ contraindication: recent blood products and acute moderate illness delay the vaccine; pregnancy and severe immunosuppression rule it out."
  }),
  LQD("tetracycline", "Tetracycline (and doxycycline)", "Sumycin (doxycycline: Vibramycin, Doryx)", "Tetracycline antibiotic", ["infect"], 2, {
    moa: "Binds the bacterial 30S ribosome and stops protein synthesis (bacteriostatic).",
    chain: ["Bacterial protein synthesis blocked", "Bacteria stop multiplying", "Infection controlled (acne, Lyme, chlamydia, etc.)"],
    ind: "Acne, rickettsial infections, Lyme disease (doxycycline), chlamydia, some respiratory infections", out: "Infection resolves",
    ae: "Nausea, diarrhea, photosensitivity (sunburn easily), esophageal irritation", sae: "C. difficile diarrhea; tooth discoloration/enamel effects in young children and with fetal exposure; intracranial hypertension; severe skin reactions",
    ci: "Allergy to tetracyclines; generally avoided in pregnancy and in children under 8 for non-urgent uses (doxycycline is used short-term for some serious infections, e.g., rickettsial disease, per guidelines)",
    ix: "Calcium, magnesium, aluminum, iron, zinc (dairy, antacids, supplements) bind tetracycline and reduce absorption — separate per product label; warfarin effect may increase. (Per CDC contraceptive guidance, only rifampin/rifabutin among antibiotics clearly reduce combined hormonal contraceptive effect.)",
    mon: "Infection response, diarrhea, skin after sun exposure",
    nur: "Check the specific product's food guidance: tetracycline is best taken on an empty stomach with water; doxycycline can be taken with food if GI upset (but still separate from cation supplements). Give with a full glass of water and keep upright to prevent esophageal irritation.",
    teach: "Use sunscreen/protective clothing; take with a full glass of water and don't lie down for 30 minutes; separate from dairy, antacids, iron and calcium as the label directs; finish the course; report severe diarrhea.",
    anti: "", exam: "Tetracycline + milk/antacid/iron = less absorbed. Teeth + sun + upright.", aid: "TETRA-cycline: Teeth, Esophagus, Tan (sun), Remove dairy/antacids.", src: null, v: "R",
    ie: "ATI focus topic: photosensitivity, formulation-specific food and cation separation, pregnancy/age considerations.", iesrc: "ATI topic 16", fu: "Severe watery diarrhea; severe headache with vision changes; blistering rash", cj: "Food rules differ by drug: don't apply the tetracycline empty-stomach rule to every drug in the class."
  }),
  LQD("diphenhydramine", "Diphenhydramine", "Benadryl", "First-generation antihistamine (H1 blocker)", ["blood", "resp"], 2, {
    moa: "Blocks histamine H1 receptors; also strongly anticholinergic and sedating.",
    chain: ["H1 receptors blocked", "Less itching, hives, rhinorrhea", "Relief of mild allergic symptoms"],
    ind: "Mild allergic reactions (itching, hives), motion sickness, short-term insomnia; adjunct (not replacement) after epinephrine in anaphylaxis", out: "Itching/hives subside",
    ae: "Drowsiness, dry mouth, urinary retention, constipation, blurred vision", sae: "Confusion/falls in older adults; paradoxical excitation in children; respiratory depression in overdose",
    ci: "Neonates; use caution with narrow-angle glaucoma, urinary retention/BPH, older adults (Beers list)",
    ix: "Additive sedation with opioids, benzodiazepines, alcohol; additive anticholinergic effects",
    mon: "Sedation, fall risk, urinary retention, effect on itching/hives",
    nur: "Before giving for a 'reaction', assess airway/breathing/circulation — if anaphylaxis is suspected, epinephrine is the first-line drug, not diphenhydramine. Fall precautions after a dose.",
    teach: "Avoid driving and alcohol; may cause dry mouth and trouble urinating; older adults are at higher risk for confusion.",
    anti: "", exam: "Antihistamine = symptom relief only. Stridor, wheeze, hypotension → epinephrine IM per protocol.", aid: "Benadryl 'dries and drowses'.", src: ["LQ", "PDF p. 18"], v: "S",
    ie: "Transfusion slide: diphenhydramine before transfusion only when prescribed (history of reactions).", iesrc: "PDF p. 18", fu: "Stridor, wheezing, hypotension (anaphylaxis); new confusion in an older adult", cj: "In a reaction question, the nurse stops the cause and assesses airway before giving an antihistamine."
  })
);

/* ---- remaining review-deck corrections (2.3) ---- */
LQ_DISC.push(
  { t: "Diphenhydramine before every transfusion", o: "Diphenhydramine may be given before a blood transfusion to prevent allergic reactions… Administer 30 minutes before transfusion, if prescribed.", s: "PDF p. 18", w: "Premedication is ordered for specific patients (e.g., prior allergic reactions); evidence does not show it prevents reactions, and it can mask early signs.", v: "Give premedication only when ordered. It is not routine prevention. Still monitor closely (first 15 minutes), and for any suspected reaction: stop, keep the line open with normal saline, notify.", r: ["cochraneTx"], c: "Diphenhydramine profile + transfusion questions say 'if ordered'; no scored item treats premedication as routine." },
  { t: "Opioid cough products and children", o: "Do not use in children <12 years old (risk of respiratory depression).", s: "PDF p. 25", w: "Since 2018, FDA labeling limits prescription codeine/hydrocodone cough and cold products to adults 18 and older.", v: "Prescription opioid cough/cold products: adults 18+ only. Codeine for pain in children under 12 is also contraindicated. Dextromethorphan alone is not an opioid and has its own age labeling.", r: ["fdaCodeine"], c: "Codeine profile updated; questions use 'under 18' for prescription opioid cough products." },
  { t: "Codeine and breastfeeding", o: "Codeine can cause… trouble breastfeeding, or limpness in breastfed infants.", s: "PDF p. 23", w: "Kept — this is accurate and important (ultra-rapid metabolizers).", v: "Breastfeeding is not recommended during codeine use; infants can develop sedation and breathing problems.", r: ["fdaCodeine"], c: "Kept as written; added to the codeine profile." },
  { t: "Loop diuretics and sodium", o: "Loop diuretic side effects: hypernatremia, hypokalemia, dizziness/dehydration.", s: "PDF p. 29 (diuretics table, image slide)", w: "Loop diuretics usually lower sodium (hyponatremia) along with K⁺, Mg²⁺ and Ca²⁺; high sodium can happen with severe free-water loss but is not the expected pattern.", v: "Loop diuretics: watch K⁺, Na⁺, Mg²⁺ (often LOW), volume depletion, orthostasis, ototoxicity (rapid IV / high dose).", r: [], c: "Scored items never use 'hypernatremia' as the expected loop effect." },
  { t: "Potassium-sparing diuretics", o: "Side effects: hypo/hyperkalemia… Do not use with sulfonamides.", s: "PDF p. 29", w: "The key danger is HYPERkalemia, especially with ACE inhibitors/ARBs, potassium supplements or kidney disease. The sulfonamide line could not be verified for this class.", v: "Spironolactone, eplerenone, triamterene, amiloride → monitor K⁺ (risk HIGH), avoid potassium supplements/salt substitutes unless ordered. Sulfonamide statement: Needs review — not used in scored items.", r: [], c: "Class entries for triamterene, amiloride and eplerenone link to the spironolactone card." },
  { t: "Potassium-rich foods with every diuretic", o: "Diuretic teaching to eat potassium-rich foods (course notes).", s: "PDF pp. 29–31", w: "Only appropriate for potassium-WASTING diuretics, and only when kidney function and the ordered diet allow.", v: "Loop/thiazide: potassium foods may be encouraged if ordered. K-sparing or CKD: avoid extra potassium unless prescribed.", r: [], c: "ATI furosemide micro-lesson teaches the context." },
  { t: "Itraconazole absorption", o: "Take itraconazole with food for better absorption and avoid antacids.", s: "PDF p. 50", w: "True for capsules, but the capsules and oral solution are not interchangeable; acid suppressants reduce capsule absorption. The label carries a boxed warning for heart failure.", v: "Capsules: after a full meal; separate antacids ≥2 h. Oral solution: different instructions (empty stomach). Boxed warning: don't use for onychomycosis with heart failure; report edema/dyspnea; serious CYP3A4 interactions.", r: ["itraLabel"], c: "Itraconazole profile updated with formulation and boxed warning." },
  { t: "'IM gentamicin' infused over 30 minutes", o: "IM Gentamicin… Administer over 30 minutes to prevent phlebitis at the injection site.", s: "PDF p. 51", w: "A 30-minute infusion describes IV administration; an IM injection is not infused. Peak/trough targets depend on the dosing strategy (traditional vs extended-interval).", v: "IV gentamicin is commonly infused over about 30–60 minutes per the order/pharmacy; draw levels at the times ordered. 'Do not mix with nephrotoxic drugs' means use together increases risk and needs monitoring — not an absolute ban.", r: [], c: "Gentamicin items specify IV route and 'per the ordered dosing strategy'." },
  { t: "Ketorolac and breastfeeding (resolved)", o: "Do not give while breastfeeding.", s: "PDF p. 53", w: "Labels differ by manufacturer/formulation: some list nursing as a contraindication, current generic labeling says to exercise caution; LactMed reports low milk levels with usual oral doses.", v: "Follow the specific product label and prescriber. What is firm on every label: contraindicated in labor and delivery; total therapy ≤5 days; kidney/GI bleeding risk.", r: ["ketoLabel", "ketoLact"], c: "Changed from 'Needs review' to 'product-specific'. No scored item asks for a breastfeeding rule." },
  { t: "Lactulose effectiveness", o: "Monitor ammonia levels to evaluate the effectiveness in hepatic encephalopathy.", s: "PDF p. 57", w: "Ammonia levels correlate poorly with symptoms; response is judged mainly by mental status and stool pattern.", v: "Best evidence of effect: improved mental status (orientation, less asterixis) with the targeted soft stools (often 2–3/day per order). Watch for dehydration/hypokalemia from excessive diarrhea.", r: [], c: "Lactulose evaluation items key on mental status, not an ammonia number." },
  { t: "Filgrastim and infection risk", o: "Assess for fever… as Neupogen can increase the risk of infection despite increased WBC counts.", s: "PDF p. 63", w: "Filgrastim lowers infection risk by raising neutrophils; it does not cause infection. Fever in a neutropenic patient is still an emergency.", v: "Expected: bone pain. Report: fever (possible neutropenic infection), left-upper-quadrant/shoulder pain (splenic rupture), dyspnea.", r: [], c: "Filgrastim emphasis updated." },
  { t: "Naloxone trigger and follow-up", o: "Naloxone is administered if there are signs of opioid overdose (e.g., RR <10, cyanosis).", s: "PDF p. 64", w: "No single respiratory rate is the trigger — decide on responsiveness, breathing quality, SpO₂ and the protocol. Support ventilation; naloxone can wear off before the opioid.", v: "Stimulate, support breathing (bag-valve-mask/oxygen), give naloxone per protocol, call for help, monitor for recurrent respiratory depression and withdrawal; repeat doses may be needed.", r: ["naloxLabel"], c: "Naloxone items use the whole picture, not 'RR <10' alone." },
  { t: "Annual Pap test during hormone therapy", o: "Recommend a yearly mammogram and Pap smear during therapy.", s: "PDF p. 66", w: "Cervical screening intervals are set by age/test (e.g., every 3 or 5 years), not 'yearly because of HRT'; mammography intervals are individualized.", v: "Hormone therapy: individualized risk review (VTE, stroke, breast and endometrial cancer); follow current screening guidelines for Pap/HPV and mammography.", r: ["uspstfCx"], c: "Estrogen profile teaching updated." }
);
(() => {
  const set = (id, k, v) => { if (DRUG_PRE[id]) DRUG_PRE[id][k] = v; };
  const DRUG_PRE = Object.fromEntries(DRUGS.map(d => [d.id, d]));
  set("itraconazole", "teach", "Capsules: take after a full meal, swallow whole; keep antacids at least 2 hours apart. The oral solution has different instructions — the two forms are not interchangeable. Report swelling, shortness of breath (heart failure — boxed warning), dark urine or yellow skin.");
  set("itraconazole", "sae", "Heart failure (boxed warning); hepatotoxicity; dangerous CYP3A4 interactions (boxed warning)");
  set("codeine", "ci", "Children and adolescents under 18 for prescription opioid cough/cold products (FDA 2018); respiratory depression; breastfeeding not recommended");
  set("estrogen", "teach", "Report leg pain/swelling, chest pain, sudden vision or speech changes, abnormal vaginal bleeding, breast lumps. Screening (Pap/HPV, mammogram) follows current guidelines for age and history — not automatically yearly.");
  set("filgrastim", "ie", "Expected bone pain; check CBC/ANC; fever is still urgent (neutropenic infection); LUQ or shoulder pain → splenic rupture.");
  set("ketorolac", "flag", "");
  set("ketorolac", "ci", "Labor and delivery; active GI bleeding; advanced kidney disease or volume depletion; before CABG; bleeding risk; total course >5 days. Breastfeeding: labels differ by product — follow the specific label/prescriber.");
})();

/* ---- review-deck & ATI-list adjudication (coverage aliases) ----
   term → [cardId, status, note]. status: complete | partial | class-only | duplicate/alias | historical */
const COVER_ALIAS = {
  "amikacin": ["gentamicin", "class-only", "Aminoglycoside — same ototoxicity/nephrotoxicity monitoring; levels per its own order."],
  "tobramycin": ["gentamicin", "class-only", "Aminoglycoside (IV, inhaled, ophthalmic forms) — monitoring per formulation."],
  "streptomycin": ["gentamicin", "class-only", "Aminoglycoside used in some TB regimens; ototoxicity (vestibular)."],
  "neomycin": ["gentamicin", "class-only", "Aminoglycoside used orally/topically (poorly absorbed orally); still ototoxic/nephrotoxic if absorbed."],
  "amiloride": ["spironolactone", "class-only", "Potassium-sparing diuretic (ENaC blocker) — hyperkalemia risk."],
  "triamterene": ["spironolactone", "class-only", "Potassium-sparing diuretic, often combined with HCTZ — hyperkalemia risk."],
  "eplerenone": ["spironolactone", "class-only", "Aldosterone antagonist — less gynecomastia than spironolactone; hyperkalemia risk."],
  "bumetanide": ["furosemide", "class-only", "Loop diuretic — much more potent per mg than furosemide; same electrolyte/volume monitoring."],
  "torsemide": ["furosemide", "class-only", "Loop diuretic — longer acting; same monitoring."],
  "chlorthalidone": ["hctz", "class-only", "Thiazide-like diuretic — longer acting; hypokalemia, hyperuricemia."],
  "indapamide": ["hctz", "class-only", "Thiazide-like diuretic."],
  "benazepril": ["enalapril", "class-only", "ACE inhibitor (-pril)."],
  "captopril": ["enalapril", "class-only", "ACE inhibitor — shorter acting; taken on an empty stomach per label."],
  "ramipril": ["enalapril", "class-only", "ACE inhibitor (-pril)."],
  "enalapril": ["enalapril", "complete", "Dedicated profile added in 2.3 (ATI focus)."],
  "fluvastatin": ["atorvastatin", "class-only", "Statin."], "lovastatin": ["atorvastatin", "class-only", "Statin — take with evening meal per label; grapefruit interaction."],
  "pitavastatin": ["atorvastatin", "class-only", "Statin."], "pravastatin": ["atorvastatin", "class-only", "Statin — fewer CYP3A4 interactions."],
  "rosuvastatin": ["atorvastatin", "class-only", "Statin."], "simvastatin": ["atorvastatin", "class-only", "Statin — grapefruit and CYP3A4 interactions; myopathy risk."],
  "atorvastatin": ["atorvastatin", "complete", "Class card."],
  "insulin aspart": ["lispro", "class-only", "Rapid-acting insulin (NovoLog) — taught in the Insulin Lab chart and mixing gate."],
  "insulin glulisine": ["lispro", "class-only", "Rapid-acting insulin (Apidra)."],
  "insulin detemir": ["glargine", "historical", "Levemir — discontinued in the U.S. (end of 2024); recognition only."],
  "imipramine": ["amitriptyline", "class-only", "Tricyclic antidepressant — anticholinergic effects; overdose cardiotoxicity."],
  "nortriptyline": ["amitriptyline", "class-only", "Tricyclic antidepressant."],
  "flavoxate": ["oxybutynin", "class-only", "Urinary antispasmodic — anticholinergic effects."],
  "tolterodine": ["oxybutynin", "class-only", "Antimuscarinic for overactive bladder — dry mouth, retention."],
  "meloxicam": ["ibuprofen", "class-only", "NSAID — GI bleeding, kidney, CV risk."],
  "indomethacin": ["ibuprofen", "class-only", "NSAID — also used for acute gout; GI/CNS effects."],
  "febuxostat": ["allopurinol", "class-only", "Xanthine oxidase inhibitor — boxed CV-death warning; flares when starting."],
  "mineral oil": ["bisacodyl", "class-only", "Lubricant laxative — aspiration risk; don't take with fat-soluble vitamins long-term."],
  "hydrogen peroxide": ["carbamide", "class-only", "Ear cerumen softener — not with perforated eardrum or ear tubes."],
  "chlorpheniramine": ["diphenhydramine", "class-only", "First-generation antihistamine — sedation, anticholinergic."],
  "diphenhydramine": ["diphenhydramine", "complete", "Dedicated profile added in 2.3."],
  "levofloxacin": ["ciprofloxacin", "class-only", "Fluoroquinolone — tendon rupture, QT, dysglycemia, separate from cations."],
  "esomeprazole": ["pantoprazole", "duplicate/alias", "PPI listed on the pantoprazole card."],
  "peg 3350 with electrolytes": ["peg", "complete", "Bowel prep card."],
  "coal tar": ["salicylic", "duplicate/alias", "Listed on the keratolytics card."],
  "calcium carbonate": ["antacid", "duplicate/alias", "Listed on the antacids card."],
  "sodium bicarbonate": ["antacid", "duplicate/alias", "Listed on the antacids card."],
  "dextromethorphan": ["codeine", "partial", "Covered with the codeine combination product; plain dextromethorphan is non-opioid."],
  "fluticasone/salmeterol": ["advair", "complete", "Dedicated card."],
  "varicella vaccine": ["varicella", "complete", "Dedicated profile added in 2.3 (ATI focus)."],
  "tetracycline": ["tetracycline", "complete", "Dedicated profile added in 2.3 (ATI focus)."]
};
