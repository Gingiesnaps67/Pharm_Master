/* ================= PHARM MASTER 3.0 — Clinical Judgment Studio + mechanism diagrams =================
   Six-step cases modelled on the NCSBN Clinical Judgment Measurement Model (recognize cues → analyze cues →
   prioritize hypotheses → generate solutions → take action → evaluate outcomes). Built for the two weakest ATI
   clinical-judgment areas (recognize cues, evaluate outcomes). Content uses only facts already on the linked cards
   and lab values; follow your facility's protocol and the actual orders. Scoring: multi-select items use +/- scoring
   (one point per correct choice, minus one per wrong choice, floor 0), as NGN items do. */
const CJ_STEPS = [["recognize", "Recognize cues", "What matters in this chart?"], ["analyze", "Analyze cues", "What do the cues point to?"], ["prioritize", "Prioritize hypotheses", "What is the biggest risk right now?"], ["generate", "Generate solutions", "What should the plan include?"], ["act", "Take action", "What do you do first?"], ["evaluate", "Evaluate outcomes", "Did it work?"]];
const CJQ = (step, prompt, opts, ans, why, multi) => ({ step, prompt, opts, ans: [].concat(ans), why, multi: !!multi });
const CJ_CASES = [
  { id: "dig", t: "Digoxin + furosemide: the slow pulse", sys: "cardio", drugs: ["digoxin", "furosemide", "kcl", "digifab"], labs: ["dig", "k"],
    pt: "78-year-old with heart failure and atrial fibrillation. Takes digoxin daily and furosemide twice daily.",
    chart: { Notes: "Day 3. Client says food “tastes off”, has been nauseated since breakfast, and asks why the lights have yellow-green halos.", Vitals: "Apical HR 50, irregular · BP 108/64 · RR 18 · SpO₂ 95% RA", Labs: "K⁺ 3.1 mEq/L · Digoxin 2.6 ng/mL · Creatinine 1.6 mg/dL", MAR: "Digoxin 0.25 mg PO daily — due 0900 · Furosemide 40 mg PO BID — due 0900" },
    q: [
      CJQ("recognize", "Select ALL findings that require follow-up.", ["Apical HR 50", "Nausea and food tasting off", "Yellow-green halos around lights", "K⁺ 3.1 mEq/L", "Digoxin level 2.6 ng/mL", "SpO₂ 95% on room air"], [0, 1, 2, 3, 4], "Bradycardia, GI upset and visual halos are classic digoxin-toxicity cues; the level is above 2.0 ng/mL; low potassium makes toxicity more likely. SpO₂ 95% is acceptable.", true),
      CJQ("analyze", "The cues are most consistent with…", ["Digoxin toxicity made worse by low potassium", "Expected digoxin effect", "Dehydration from the diuretic only", "Viral gastroenteritis"], 0, "Low K⁺ (from furosemide) lets digoxin bind more strongly to the heart. Reduced kidney function (creatinine 1.6) also slows digoxin clearance."),
      CJQ("prioritize", "Which complication is the priority concern?", ["A life-threatening dysrhythmia", "Falls from dizziness", "Poor appetite and weight loss", "Medication nonadherence"], 0, "Digoxin toxicity plus hypokalemia can cause dangerous dysrhythmias — that is the threat to life."),
      CJQ("generate", "Select ALL actions that belong in the plan.", ["Hold the 0900 digoxin", "Notify the provider with the HR, K⁺ and digoxin level", "Continuous cardiac monitoring as ordered", "Give the digoxin with food to reduce nausea", "Anticipate potassium replacement per order", "Have digoxin immune fab available if a severe dysrhythmia develops"], [0, 1, 2, 4, 5], "Hold and report. Replace K⁺ per order. Digoxin immune fab is the antidote for life-threatening toxicity. Giving the dose with food would add more digoxin.", true),
      CJQ("act", "What should the nurse do FIRST?", ["Hold digoxin and report the findings to the provider", "Give the furosemide as scheduled", "Recheck the apical pulse in 4 hours", "Teach about foods high in potassium"], 0, "Stop the source of harm and escalate. Giving furosemide would lower K⁺ further; teaching can wait."),
      CJQ("evaluate", "Select ALL findings that show the plan is working.", ["Apical HR 68, regular rate on monitor", "K⁺ 4.2 mEq/L", "Halos resolved; appetite returning", "Digoxin level 2.9 ng/mL", "Client says “I'll double the dose if I miss one”"], [0, 1, 2], "Improving rate, normal K⁺ and resolved symptoms show improvement. A rising level and unsafe dosing beliefs do not.", true)
    ] },
  { id: "hep", t: "Heparin day 6: the falling platelets", sys: "blood", drugs: ["heparin", "enoxaparin", "protamine"], labs: ["plt", "aptt"],
    pt: "64-year-old on a continuous heparin infusion for a pulmonary embolism, now hospital day 6.",
    chart: { Notes: "New pain and swelling in the right calf. Platelets were 245,000/mm³ on admission.", Vitals: "HR 96 · BP 132/80 · RR 20 · SpO₂ 95% · T 37.1 °C", Labs: "Platelets 98,000/mm³ · aPTT within goal per protocol", MAR: "Heparin infusion per weight-based protocol · Heparin flush 10 units/mL to IV lines PRN" },
    q: [
      CJQ("recognize", "Select ALL findings that require follow-up.", ["Platelets fell from 245,000 to 98,000", "New right calf pain and swelling", "aPTT within goal", "Day 6 of heparin", "Temperature 37.1 °C"], [0, 1, 3], "A platelet drop of more than half, appearing 5–10 days into heparin, with a new clot is the HIT pattern. aPTT in range and a normal temperature are not the problem.", true),
      CJQ("analyze", "The cues are most consistent with…", ["Heparin-induced thrombocytopenia (HIT) with a new clot", "Heparin overdose", "Expected lab variation", "Vitamin K deficiency"], 0, "HIT is immune-mediated: platelets fall while the client clots, not bleeds."),
      CJQ("prioritize", "Which is the priority concern?", ["New or extending blood clots", "Bleeding from the IV site", "Pain control", "Anxiety about the hospital stay"], 0, "In HIT the danger is thrombosis — limb- and life-threatening clots."),
      CJQ("generate", "Select ALL actions that belong in the plan.", ["Stop the heparin infusion", "Stop heparin flushes too", "Switch to enoxaparin", "Notify the provider and anticipate a non-heparin anticoagulant", "Give protamine sulfate", "Document heparin sensitivity on the allergy record"], [0, 1, 3, 5], "Remove ALL heparin, including flushes. Low-molecular-weight heparin cross-reacts and is avoided. Protamine reverses heparin bleeding — it does not treat HIT.", true),
      CJQ("act", "What should the nurse do FIRST?", ["Stop the heparin and notify the provider", "Elevate and massage the calf", "Increase the heparin rate", "Recheck platelets tomorrow"], 0, "Stop the trigger, then escalate. Never massage a suspected DVT."),
      CJQ("evaluate", "Select ALL findings that show improvement.", ["Platelets rising toward 150,000/mm³", "Calf swelling decreasing, pedal pulses present", "No new chest pain or shortness of breath", "Heparin flush given to keep the line open"], [0, 1, 2], "Recovering platelets and no new clot signs mean the plan is working. Any heparin exposure is a failure of the plan.", true)
    ] },
  { id: "warf", t: "Warfarin: the INR of 5.2", sys: "blood", drugs: ["warfarin", "vitk"], labs: ["inr", "pt"],
    pt: "70-year-old taking warfarin for atrial fibrillation. Recently started eating less and taking a new antibiotic.",
    chart: { Notes: "Gums bleed when brushing; several new bruises on the forearms. No black stools reported.", Vitals: "HR 84 · BP 128/76", Labs: "INR 5.2 (goal 2–3) · Hgb 12.6 g/dL", MAR: "Warfarin 5 mg PO daily at 1700" },
    q: [
      CJQ("recognize", "Select ALL findings that require follow-up.", ["INR 5.2", "Bleeding gums", "New bruises", "Hgb 12.6 g/dL", "New antibiotic"], [0, 1, 2, 4], "An INR well above goal with bleeding signs needs action; many antibiotics raise warfarin's effect. Hgb 12.6 is within range for now but should be trended.", true),
      CJQ("analyze", "The cues point to…", ["Over-anticoagulation from a drug and diet interaction", "Expected therapeutic effect", "Heparin-induced thrombocytopenia", "Iron deficiency"], 0, "Less vitamin K in the diet plus an interacting antibiotic pushes the INR up."),
      CJQ("prioritize", "Which is the priority concern?", ["Hemorrhage, including intracranial bleeding", "Skin bruising appearance", "Food preferences", "Missed dose"], 0, "Bleeding — especially hidden or intracranial — is the life threat."),
      CJQ("generate", "Select ALL actions that belong in the plan.", ["Hold the 1700 warfarin dose", "Notify the provider with the INR and bleeding signs", "Anticipate vitamin K per order", "Give protamine sulfate", "Assess for headache, black stools and blood in urine", "Teach a consistent vitamin K intake"], [0, 1, 2, 4, 5], "Vitamin K reverses warfarin; protamine is the heparin antidote. Assess for hidden bleeding and teach consistency, not avoidance, of vitamin K foods.", true),
      CJQ("act", "What should the nurse do FIRST?", ["Hold warfarin and notify the provider", "Give warfarin and recheck INR tomorrow", "Apply ice to the bruises", "Teach the client to switch to a hard toothbrush"], 0, "Stop the drug, escalate. A soft toothbrush, not a hard one."),
      CJQ("evaluate", "Select ALL findings that show improvement.", ["INR 2.6", "No new bruising; gums no longer bleeding", "Client names leafy greens as foods to keep consistent", "INR 4.8 with new headache"], [0, 1, 2], "INR back in goal, no bleeding, and correct teaching. A new headache with a high INR is an emergency.", true)
    ] },
  { id: "opioid", t: "Post-op PCA: hard to wake", sys: "pain", drugs: ["morphine", "naloxone"], labs: [],
    pt: "58-year-old, 1 day after abdominal surgery, using a morphine PCA. Has obstructive sleep apnea.",
    chart: { Notes: "Family pressed the PCA button “so she wouldn't hurt” while she slept. Client rouses to a loud voice, then drifts off mid-sentence.", Vitals: "RR 8, shallow · SpO₂ 87% on 2 L · HR 62 · BP 102/60", Labs: "—", MAR: "Morphine PCA · Naloxone 0.4 mg IV PRN respiratory depression (per protocol)" },
    q: [
      CJQ("recognize", "Select ALL findings that require follow-up.", ["RR 8, shallow", "SpO₂ 87% on oxygen", "Falls asleep mid-sentence", "Family pressing the PCA button", "Obstructive sleep apnea", "BP 102/60"], [0, 1, 2, 3, 4], "Sedation comes before respiratory depression — falling asleep mid-sentence is a warning cue. PCA-by-proxy and sleep apnea raise risk. The BP is acceptable.", true),
      CJQ("analyze", "The cues are most consistent with…", ["Opioid-induced sedation and respiratory depression", "Expected post-op sleepiness", "Pulmonary embolism", "Hypoglycemia"], 0, "Low RR + low SpO₂ + excessive sedation on an opioid = opioid toxicity."),
      CJQ("prioritize", "Which is the priority?", ["Breathing", "Pain control", "Family education", "Mobility"], 0, "Airway and breathing first."),
      CJQ("generate", "Select ALL actions that belong in the plan.", ["Stop the PCA", "Stimulate the client and support the airway", "Give naloxone per order", "Raise the PCA dose for better rest", "Monitor closely after naloxone — sedation can return", "Teach the family that only the client presses the button"], [0, 1, 2, 4, 5], "Naloxone wears off sooner than many opioids, so sedation can return. PCA is safe because only the client presses it.", true),
      CJQ("act", "What should the nurse do FIRST?", ["Stop the PCA and stimulate the client; support breathing", "Call the surgeon's office", "Document the findings", "Teach the family about PCA safety"], 0, "Stop the source and support breathing at the bedside, then give naloxone per order and escalate."),
      CJQ("evaluate", "Select ALL findings that show the treatment worked.", ["RR 14, deeper", "SpO₂ 95%", "Awake and answering questions", "Sleeping again 45 minutes later with RR 9"], [0, 1, 2], "Recovered breathing and alertness. Re-sedation with a falling RR means the opioid outlasted the naloxone — act again.", true)
    ] },
  { id: "hypo", t: "Lispro given, lunch late", sys: "endo", drugs: ["lispro", "glucagon"], labs: ["rglu"],
    pt: "45-year-old with type 1 diabetes. Lispro was given at 1145; the lunch tray is delayed.",
    chart: { Notes: "At 1215: shaky, sweaty, irritable, says “I feel weird.” Alert and able to swallow.", Vitals: "HR 108 · BP 138/82", Labs: "Point-of-care glucose 54 mg/dL", MAR: "Insulin lispro per carb ratio with meals · Glucagon 1 mg IM PRN if unable to swallow" },
    q: [
      CJQ("recognize", "Select ALL findings that require follow-up.", ["Glucose 54 mg/dL", "Shaky and sweaty", "HR 108", "Alert and able to swallow", "Lunch tray delayed after lispro"], [0, 1, 2, 4], "Low glucose with adrenergic signs, and rapid-acting insulin given without food. Being alert and able to swallow is a cue that guides the route of treatment — it doesn't need fixing.", true),
      CJQ("analyze", "The cues are most consistent with…", ["Hypoglycemia from insulin without food", "Diabetic ketoacidosis", "Anxiety attack", "Hyperglycemia"], 0, "Lispro starts working in about 15 minutes; without food, glucose falls."),
      CJQ("prioritize", "Which is the priority concern?", ["Glucose falling further, leading to seizures or loss of consciousness", "Missing lunch", "Insulin storage", "Weight gain"], 0, "Brain glucose is the immediate threat."),
      CJQ("generate", "Select ALL actions that belong in the plan.", ["Give 15 g of fast-acting carbohydrate", "Recheck glucose in 15 minutes", "Give glucagon IM now", "Once glucose is above 70, give a snack or the meal", "Hold all future insulin doses"], [0, 1, 3], "Rule of 15 for a client who can swallow. Glucagon is for a client who can't swallow safely. Insulin is not stopped permanently.", true),
      CJQ("act", "What should the nurse do FIRST?", ["Give 4 oz of juice or glucose tablets (15 g)", "Call the provider", "Give glucagon", "Wait for the tray"], 0, "Treat first — the client can swallow."),
      CJQ("evaluate", "Select ALL findings that show the treatment worked.", ["Recheck glucose 92 mg/dL", "Sweating and tremor resolved", "Ate the lunch tray", "Glucose 62 mg/dL at 15 minutes"], [0, 1, 2], "62 mg/dL means repeat the 15 g and recheck.", true)
    ] },
  { id: "lith", t: "Lithium + vomiting: coarse tremor", sys: "psych", drugs: ["lithium", "hctz", "ibuprofen"], labs: ["lith", "na"],
    pt: "34-year-old with bipolar disorder, stable on lithium. Two days of vomiting and diarrhea; took ibuprofen for cramps.",
    chart: { Notes: "Coarse hand tremor, unsteady gait, slurred speech, says she “can't think straight.”", Vitals: "HR 98 · BP 104/62 · dry mucous membranes", Labs: "Lithium 2.1 mEq/L · Na⁺ 131 mEq/L · Creatinine 1.4 mg/dL", MAR: "Lithium carbonate 300 mg PO TID" },
    q: [
      CJQ("recognize", "Select ALL findings that require follow-up.", ["Lithium 2.1 mEq/L", "Coarse tremor and unsteady gait", "Vomiting and diarrhea for 2 days", "Na⁺ 131 mEq/L", "Took ibuprofen", "Stable mood history"], [0, 1, 2, 3, 4], "The level is above the toxic threshold of 1.5; fluid and sodium loss and NSAIDs raise lithium levels.", true),
      CJQ("analyze", "The cues are most consistent with…", ["Lithium toxicity from dehydration, low sodium and an NSAID", "A manic episode", "Expected fine tremor", "Serotonin syndrome"], 0, "A fine tremor is an expected side effect; a coarse tremor, ataxia and confusion signal toxicity."),
      CJQ("prioritize", "Which is the priority concern?", ["Neurologic toxicity progressing to seizures", "Weight gain", "Thirst", "Mood relapse"], 0, "Toxicity can progress to seizures and dysrhythmias."),
      CJQ("generate", "Select ALL actions that belong in the plan.", ["Hold the next lithium dose", "Notify the provider with the level and symptoms", "Anticipate IV fluids per order", "Encourage a low-sodium diet", "Teach to avoid NSAIDs unless approved", "Teach steady fluid and salt intake, especially when sick"], [0, 1, 2, 4, 5], "Low sodium makes the kidneys hold lithium — a low-sodium diet would make it worse.", true),
      CJQ("act", "What should the nurse do FIRST?", ["Hold lithium and notify the provider", "Give the scheduled dose with food", "Give ibuprofen for cramps", "Restrict fluids"], 0, "Stop the drug and escalate."),
      CJQ("evaluate", "Select ALL findings that show improvement.", ["Lithium 1.0 mEq/L", "Tremor fine, gait steady", "Na⁺ 138 mEq/L", "Lithium 1.9 mEq/L with confusion"], [0, 1, 2], "Back in the therapeutic range (0.6–1.2) with resolved neuro signs.", true)
    ] },
  { id: "mag", t: "Magnesium sulfate: absent reflexes", sys: "mat", drugs: ["magsulfate", "cagluc"], labs: ["mg"],
    pt: "26-year-old at 35 weeks with preeclampsia with severe features, on a magnesium sulfate infusion.",
    chart: { Notes: "Very drowsy. Patellar reflexes absent (were 2+). Foley urine 20 mL in the past hour.", Vitals: "RR 10 · BP 150/96 · SpO₂ 94% · FHR 140 with moderate variability", Labs: "Magnesium level elevated above the ordered therapeutic range", MAR: "Magnesium sulfate infusion per protocol · Calcium gluconate 1 g IV at the bedside" },
    q: [
      CJQ("recognize", "Select ALL findings that require follow-up.", ["RR 10", "Absent patellar reflexes", "Urine 20 mL/hour", "BP 150/96", "FHR 140 with moderate variability"], [0, 1, 2, 3], "RR under 12, lost reflexes and urine output under 30 mL/hour are magnesium toxicity cues (magnesium is cleared by the kidneys). BP still needs management. The fetal heart rate is reassuring.", true),
      CJQ("analyze", "The cues are most consistent with…", ["Magnesium toxicity", "An eclamptic seizure", "Normal magnesium effect", "Postpartum hemorrhage"], 0, "Loss of deep tendon reflexes comes first, then respiratory depression."),
      CJQ("prioritize", "Which is the priority concern?", ["Respiratory depression and arrest", "Hypertension", "Fetal heart rate", "Urinary retention"], 0, "Breathing is the immediate threat."),
      CJQ("generate", "Select ALL actions that belong in the plan.", ["Stop the magnesium infusion", "Notify the provider", "Give calcium gluconate per order", "Increase the infusion to prevent seizures", "Monitor RR, reflexes, urine output and level"], [0, 1, 2, 4], "Calcium gluconate is the antidote for magnesium toxicity.", true),
      CJQ("act", "What should the nurse do FIRST?", ["Stop the magnesium infusion", "Recheck reflexes in 1 hour", "Increase IV fluids", "Turn to the right side"], 0, "Remove the source first, then escalate and give the antidote per order."),
      CJQ("evaluate", "Select ALL findings that show improvement.", ["RR 16", "Patellar reflexes 1+ and returning", "Urine 45 mL/hour", "RR 9 and difficult to rouse"], [0, 1, 2], "Breathing, reflexes and kidney output recovering.", true)
    ] },
  { id: "ace", t: "Lisinopril: the swollen lip", sys: "cardio", drugs: ["lisinopril", "losartan", "epinephrine"], labs: ["k"],
    pt: "52-year-old started on lisinopril 3 weeks ago for hypertension.",
    chart: { Notes: "Woke with a swollen upper lip; now says the tongue feels thick and the voice sounds “muffled.”", Vitals: "RR 22 · SpO₂ 96% · HR 104 · BP 146/90", Labs: "K⁺ 4.9 mEq/L", MAR: "Lisinopril 10 mg PO daily — due 0900" },
    q: [
      CJQ("recognize", "Select ALL findings that require follow-up.", ["Swollen lip", "Tongue feels thick", "Muffled voice", "K⁺ 4.9 mEq/L", "Started an ACE inhibitor recently"], [0, 1, 2, 4], "Lip, tongue and voice changes signal angioedema that can close the airway. K⁺ 4.9 is high-normal — trend it, but it is not the emergency.", true),
      CJQ("analyze", "The cues are most consistent with…", ["ACE inhibitor angioedema", "Expected dry cough", "Hyperkalemia", "Orthostatic hypotension"], 0, "Angioedema can occur even after weeks or months on an ACE inhibitor."),
      CJQ("prioritize", "Which is the priority?", ["Airway", "Blood pressure control", "Potassium level", "Medication teaching"], 0, "A muffled voice means the airway is threatened."),
      CJQ("generate", "Select ALL actions that belong in the plan.", ["Hold the lisinopril", "Call the rapid response team / provider", "Keep the client upright and monitor the airway closely", "Give the 0900 dose with water", "Document an ACE inhibitor allergy", "Teach that future ACE inhibitors must be avoided"], [0, 1, 2, 4, 5], "Hold, escalate, protect the airway, document. ACE-inhibitor angioedema means no ACE inhibitors again.", true),
      CJQ("act", "What should the nurse do FIRST?", ["Assess the airway and call for help", "Give the morning dose", "Apply ice and reassess in an hour", "Check the potassium again"], 0, "Airway first; escalate immediately."),
      CJQ("evaluate", "Select ALL findings that show improvement.", ["Voice clear; no stridor", "Lip swelling decreasing", "Client can say why lisinopril must be avoided", "New stridor"], [0, 1, 2], "Stridor is an airway emergency.", true)
    ] }
];
const CJ = { cur: null, i: 0, picks: [], done: [] };
function cjScore(q, pick) {
  if (!q.multi) return { got: pick.length === 1 && q.ans.includes(pick[0]) ? 1 : 0, max: 1 };
  let g = 0; pick.forEach(p => g += q.ans.includes(p) ? 1 : -1); return { got: Math.max(0, g), max: q.ans.length };
}
function cjsStats() {
  const st = Object.fromEntries(CJ_STEPS.map(([k]) => [k, { g: 0, m: 0 }]));
  Object.values(S.cj || {}).forEach(r => (r.last || []).forEach(x => { if (st[x.step]) { st[x.step].g += x.got; st[x.step].m += x.max; } }));
  return st;
}
function cjChart(c) {
  return `<div class="cj-chart card"><div class="cj-pt"><span class="label">Client</span><p>${esc(c.pt)}</p></div><div class="cj-tabs" role="tablist" aria-label="Chart sections">${Object.keys(c.chart).map((k, i) => `<button role="tab" id="cjt-${i}" aria-controls="cjp" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}" data-cjt="${i}">${esc(k)}</button>`).join("")}</div><div id="cjp" class="cj-pane" role="tabpanel" aria-labelledby="cjt-0" tabindex="0">${esc(Object.values(c.chart)[0])}</div></div>`;
}
function vCJ(el, arg) {
  S.cj = S.cj || {};
  if (arg === "diagrams") return cjDiagrams(el);
  const c = arg && CJ_CASES.find(x => x.id === arg);
  if (!c) return cjHome(el);
  if (CJ.cur !== c.id) { CJ.cur = c.id; CJ.i = 0; CJ.done = []; }
  cjRun(el, c);
}
function cjHome(el) {
  const st = cjsStats();
  el.innerHTML = `<div class="head"><span class="label">Exams · Clinical Judgment Studio</span><h1>Clinical Judgment Studio</h1><p>Medication cases in the six NCSBN clinical-judgment steps. Your ATI report showed <b>recognize cues</b> and <b>evaluate outcomes</b> as the weakest areas, so every case starts and ends with those.</p></div>
   <div class="cj-steps-ov card"><div class="label">The six steps — mnemonic: <b>“Really Amazing Pharm Grads Take Exams”</b></div><ol class="cj-ol">${CJ_STEPS.map(([k, n, h], i) => { const s = st[k]; return `<li class="cj-s cj-s${i}"><b>${n}</b><span class="small muted">${h}</span><span class="xs mono">${s.m ? Math.round(100 * s.g / s.m) + "% of points" : "not tried yet"}</span></li>`; }).join("")}</ol></div>
   <div class="grid g2 cj-grid">${CJ_CASES.map(c => { const r = S.cj[c.id]; return `<a class="cj-case card" href="#cj/${c.id}"><span class="sys-dot" style="background:${(SYS[c.sys] || { c: "#888" }).c}"></span><b>${esc(c.t)}</b><span class="small muted">${esc(c.pt)}</span><span class="xs">${r ? `Best ${r.best}% · ${r.n} attempt${r.n > 1 ? "s" : ""}` : "New"}</span></a>`; }).join("")}</div>
   <a class="card cj-diag-link" href="#cj/diagrams"><b>${ico("bulb", 18)} Mechanism diagrams</b><span class="small muted">Where diuretics act on the nephron · where anticoagulants hit the clotting cascade · which receptors autonomic drugs target.</span></a>
   <p class="xs muted">Scoring: select-all items use +/- scoring like NGN — a wrong choice cancels a right one (never below zero). Cases are practice built from the linked cards; follow actual orders and protocols.</p>${foot()}`;
}
function cjRun(el, c) {
  const q = c.q[CJ.i], step = CJ_STEPS.find(s => s[0] === q.step), done = CJ.done[CJ.i];
  el.innerHTML = `<div class="head"><span class="label">Clinical Judgment Studio · case ${CJ_CASES.indexOf(c) + 1} of ${CJ_CASES.length}</span><h1>${esc(c.t)}</h1></div>
   <ol class="cj-prog" aria-label="Case progress">${c.q.map((x, i) => { const s = CJ_STEPS.find(y => y[0] === x.step); return `<li class="${i === CJ.i ? "on" : CJ.done[i] ? "ok" : ""}" ${i === CJ.i ? 'aria-current="step"' : ""}><span>${i + 1}</span><b>${s[1]}</b></li>`; }).join("")}</ol>
   ${cjChart(c)}
   <div class="card stack cj-q" ${done ? "" : ""}><div class="label">Step ${CJ.i + 1} · ${step[1]} <span class="muted">— ${step[2]}</span></div>
    <fieldset class="cj-fs"><legend class="cj-prompt"><b>${esc(q.prompt)}</b>${q.multi ? ' <span class="xs muted">(select all that apply)</span>' : ""}</legend>
    ${q.opts.map((o, i) => { const sel = done ? done.pick.includes(i) : false, right = q.ans.includes(i); const cls = done ? (right && sel ? "ok" : right ? "miss" : sel ? "bad" : "") : ""; return `<label class="cj-opt ${cls}"><input type="${q.multi ? "checkbox" : "radio"}" name="cjo" value="${i}" ${sel ? "checked" : ""} ${done ? "disabled" : ""}><span>${esc(o)}</span>${done ? `<span class="cj-mark xs">${right && sel ? "✓ correct" : right ? "missed" : sel ? "✗ not indicated" : ""}</span>` : ""}</label>`; }).join("")}</fieldset>
    ${done ? `<div class="cj-why ${done.got === done.max ? "ok" : ""}" role="status"><b>${done.got}/${done.max} point${done.max > 1 ? "s" : ""}.</b> ${esc(q.why)}</div>
      <div class="row between"><span class="xs muted">Linked: ${c.drugs.filter(d => DRUG[d]).map(d => `<a href="#library/${d}">${esc(DRUG[d].g)}</a>`).join(" · ")}${c.labs.filter(l => typeof LAB !== "undefined" && LAB[l]).map(l => ` · <a href="#labs/card/${l}">${esc(LAB[l].n)}</a>`).join("")}</span>${CJ.i < c.q.length - 1 ? `<button class="btn primary" id="cjNext">Next: ${CJ_STEPS.find(s => s[0] === c.q[CJ.i + 1].step)[1]} ${ico("arrow", 16)}</button>` : `<button class="btn primary" id="cjEnd">See case results ${ico("arrow", 16)}</button>`}</div>`
      : `<div class="row"><button class="btn primary" id="cjSub">Submit</button></div>`}
   </div>${CJ.i === c.q.length && 0 ? "" : ""}${foot()}`;
  const tabs = $$("[data-cjt]", el), pane = $("#cjp", el), vals = Object.values(c.chart);
  const selT = i => { tabs.forEach((b, j) => { b.setAttribute("aria-selected", j === i); b.tabIndex = j === i ? 0 : -1; }); pane.textContent = vals[i]; pane.setAttribute("aria-labelledby", "cjt-" + i); };
  tabs.forEach((b, i) => { b.onclick = () => selT(i); b.onkeydown = e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); const n = (i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length; selT(n); tabs[n].focus(); } }; });
  const sub = $("#cjSub", el);
  if (sub) sub.onclick = () => {
    const pick = $$("input[name=cjo]:checked", el).map(x => +x.value);
    if (!pick.length) { sub.insertAdjacentHTML("afterend", `<span class="xs muted" role="status"> Choose at least one answer.</span>`); return; }
    CJ.done[CJ.i] = Object.assign({ pick, step: q.step }, cjScore(q, pick)); cjRun(el, c); const w = $(".cj-why", el); w && w.focus && (w.tabIndex = -1, w.focus({ preventScroll: false }));
  };
  const nx = $("#cjNext", el); if (nx) nx.onclick = () => { CJ.i++; cjRun(el, c); const h = $(".cj-q .label", el); h && h.scrollIntoView && h.scrollIntoView({ block: "nearest" }); };
  const end = $("#cjEnd", el); if (end) end.onclick = () => cjResult(el, c);
}
function cjResult(el, c) {
  const g = CJ.done.reduce((a, x) => a + x.got, 0), m = CJ.done.reduce((a, x) => a + x.max, 0), p = Math.round(100 * g / m);
  const r = S.cj[c.id] || { n: 0, best: 0 }; r.n++; r.best = Math.max(r.best, p); r.last = CJ.done.map(x => ({ step: x.step, got: x.got, max: x.max })); if (!r.first) r.first = r.last; r.t = Date.now(); S.cj[c.id] = r; save();
  const nxt = CJ_CASES[(CJ_CASES.indexOf(c) + 1) % CJ_CASES.length];
  el.innerHTML = `<div class="head"><span class="label">Clinical Judgment Studio · results</span><h1>${esc(c.t)}: ${p}%</h1><p>${g} of ${m} points. ${p >= 80 ? "Strong clinical judgment on this case." : "Review the rationale for the steps you missed, then try the case again."}</p></div>
   <div class="card"><ol class="cj-res">${CJ.done.map((x, i) => `<li><b>${CJ_STEPS.find(s => s[0] === x.step)[1]}</b> <span class="mono">${x.got}/${x.max}</span><div class="bar ${x.got === x.max ? "ok" : ""}"><i style="width:${Math.round(100 * x.got / x.max)}%"></i></div></li>`).join("")}</ol></div>
   <div class="row"><button class="btn" id="cjAgain">Try again</button><a class="btn primary" href="#cj/${nxt.id}">Next case: ${esc(nxt.t)}</a><a class="btn" href="#cj">All cases</a></div>${foot()}`;
  CJ.cur = null; $("#cjAgain", el).onclick = () => { CJ.cur = null; vCJ(el, c.id); };
}
/* ---------- mechanism diagrams (SVG + text equivalents) ---------- */
function cjDiagrams(el) {
  const T = (x, y, s, cls, anchor) => `<text x="${x}" y="${y}" class="${cls || "dg-t"}" text-anchor="${anchor || "middle"}">${s}</text>`;
  const neph = `<svg viewBox="0 0 640 330" role="img" aria-labelledby="dg1t dg1d" class="dg"><title id="dg1t">Where diuretics act on the nephron</title><desc id="dg1d">Glomerulus filters blood. Proximal tubule: carbonic anhydrase inhibitors and osmotic diuretics. Thick ascending loop of Henle: loop diuretics, the strongest, potassium wasting. Distal tubule: thiazides, potassium wasting. Collecting duct: potassium-sparing diuretics such as spironolactone.</desc>
    <path d="M70 70 C 70 40, 130 40, 130 70 C 130 100, 70 100, 70 70 Z" class="dg-glom"/>${T(100, 125, "Glomerulus")}${T(100, 140, "filters blood", "dg-s")}
    <path d="M130 70 L 240 70 Q 270 70 270 100 L 270 250 Q 270 290 310 290 Q 350 290 350 250 L 350 100 Q 350 70 380 70 L 470 70 Q 500 70 500 100 L 500 300" class="dg-tube"/>
    <circle cx="200" cy="70" r="11" class="dg-c1"/>${T(200, 52, "1  Proximal tubule", "dg-b")}${T(200, 100, "acetazolamide · mannitol", "dg-s")}
    <circle cx="350" cy="190" r="11" class="dg-c2"/>${T(255, 186, "2  Loop of Henle (ascending)", "dg-b", "end")}${T(255, 202, "furosemide (Lasix) — strongest", "dg-s", "end")}${T(255, 217, "K⁺ ↓ · ototoxic at high/fast IV doses", "dg-s", "end")}
    <circle cx="430" cy="70" r="11" class="dg-c3"/>${T(430, 52, "3  Distal tubule", "dg-b")}${T(430, 100, "HCTZ (thiazides) · K⁺ ↓", "dg-s")}
    <circle cx="500" cy="230" r="11" class="dg-c4"/>${T(518, 226, "4  Collecting duct", "dg-b", "start")}${T(518, 242, "spironolactone", "dg-s", "start")}${T(518, 257, "K⁺ ↑ (sparing)", "dg-s", "start")}${T(500, 318, "urine")}
  </svg>`;
  const coag = `<svg viewBox="0 0 640 330" role="img" aria-labelledby="dg2t dg2d" class="dg"><title id="dg2t">Where anticoagulants act</title><desc id="dg2d">Warfarin blocks the liver from making vitamin K-dependent factors 2, 7, 9 and 10; monitor PT and INR; antidote vitamin K. Heparin, with antithrombin, inactivates thrombin and factor Xa; monitor aPTT; antidote protamine. Enoxaparin acts mainly on factor Xa. Apixaban blocks factor Xa directly. Dabigatran blocks thrombin directly; antidote idarucizumab. Thrombin turns fibrinogen into fibrin, the clot. Aspirin blocks platelets. Alteplase dissolves fibrin.</desc>
    <rect x="30" y="30" width="170" height="56" rx="12" class="dg-box dg-k"/>${T(115, 54, "Liver makes II, VII, IX, X", "dg-b")}${T(115, 72, "(needs vitamin K)", "dg-s")}
    <rect x="250" y="30" width="120" height="56" rx="12" class="dg-box"/>${T(310, 63, "Factor Xa", "dg-b")}
    <rect x="250" y="140" width="120" height="56" rx="12" class="dg-box"/>${T(310, 166, "Thrombin (IIa)", "dg-b")}${T(310, 183, "fibrinogen → fibrin", "dg-s")}
    <rect x="250" y="250" width="120" height="56" rx="12" class="dg-box dg-clot"/>${T(310, 283, "CLOT", "dg-b")}
    <path d="M200 58 H250 M310 86 V140 M310 196 V250" class="dg-arrow"/>
    <rect x="20" y="120" width="190" height="62" rx="10" class="dg-drug dg-w"/>${T(115, 143, "WARFARIN ✕ synthesis", "dg-b")}${T(115, 160, "PT/INR · goal 2–3", "dg-s")}${T(115, 175, "antidote: vitamin K", "dg-s")}
    <path d="M115 120 V86" class="dg-block"/>
    <rect x="420" y="20" width="200" height="62" rx="10" class="dg-drug dg-h"/>${T(520, 42, "HEPARIN (+antithrombin)", "dg-b")}${T(520, 59, "✕ Xa and thrombin · aPTT", "dg-s")}${T(520, 74, "antidote: protamine", "dg-s")}
    <rect x="420" y="98" width="200" height="44" rx="10" class="dg-drug dg-x"/>${T(520, 118, "ENOXAPARIN · APIXABAN", "dg-b")}${T(520, 134, "mainly ✕ factor Xa", "dg-s")}
    <rect x="420" y="156" width="200" height="56" rx="10" class="dg-drug dg-d"/>${T(520, 178, "DABIGATRAN ✕ thrombin", "dg-b")}${T(520, 196, "antidote: idarucizumab", "dg-s")}
    <path d="M420 51 L370 58 M420 120 L370 70 M420 184 L370 168" class="dg-block"/>
    <rect x="420" y="232" width="200" height="74" rx="10" class="dg-drug dg-p"/>${T(520, 254, "ASPIRIN ✕ platelets", "dg-b")}${T(520, 272, "ALTEPLASE dissolves fibrin", "dg-b")}${T(520, 290, "bleeding precautions for all", "dg-s")}
    <path d="M420 270 L370 278" class="dg-block"/>
  </svg>`;
  const ans = `<svg viewBox="0 0 640 330" role="img" aria-labelledby="dg3t dg3d" class="dg"><title id="dg3t">Autonomic receptors and the drugs that target them</title><desc id="dg3d">Sympathetic fight or flight. Alpha-1 on blood vessels and prostate: constriction; blockers such as tamsulosin cause orthostatic hypotension. Beta-1 on the heart, one heart: rate and force; blockers such as metoprolol, check apical pulse. Beta-2 on the lungs, two lungs: bronchodilation; agonist albuterol; nonselective blockers such as propranolol and timolol can cause bronchospasm. Parasympathetic rest and digest, muscarinic receptors: anticholinergics such as atropine, oxybutynin, benztropine and ipratropium dry everything up; cholinergics such as bethanechol, pyridostigmine and pilocarpine make things wet and moving.</desc>
    <rect x="20" y="20" width="290" height="290" rx="16" class="dg-sym"/>${T(165, 48, "SYMPATHETIC — fight or flight", "dg-b")}
    <rect x="40" y="66" width="250" height="66" rx="10" class="dg-box"/>${T(165, 88, "α1 — vessels, prostate", "dg-b")}${T(165, 105, "constrict ↑BP · blockers: tamsulosin", "dg-s")}${T(165, 121, "→ rise slowly (orthostasis)", "dg-s")}
    <rect x="40" y="144" width="250" height="66" rx="10" class="dg-box"/>${T(165, 166, "β1 — HEART (1 heart)", "dg-b")}${T(165, 183, "↑ rate & force · blocker: metoprolol", "dg-s")}${T(165, 199, "→ apical pulse before giving", "dg-s")}
    <rect x="40" y="222" width="250" height="72" rx="10" class="dg-box"/>${T(165, 244, "β2 — LUNGS (2 lungs)", "dg-b")}${T(165, 261, "bronchodilate · agonist: albuterol", "dg-s")}${T(165, 277, "nonselective blockers (propranolol,", "dg-s")}${T(165, 290, "timolol) → bronchospasm risk", "dg-s")}
    <rect x="330" y="20" width="290" height="290" rx="16" class="dg-para"/>${T(475, 48, "PARASYMPATHETIC — rest & digest", "dg-b")}
    <rect x="350" y="66" width="250" height="110" rx="10" class="dg-box"/>${T(475, 88, "Muscarinic BLOCKERS (anticholinergic)", "dg-b")}${T(475, 106, "atropine · oxybutynin · benztropine", "dg-s")}${T(475, 122, "ipratropium · diphenhydramine", "dg-s")}${T(475, 142, "“can't see, pee, spit or poop”", "dg-s")}${T(475, 160, "dry mouth · retention · constipation", "dg-s")}
    <rect x="350" y="190" width="250" height="104" rx="10" class="dg-box"/>${T(475, 212, "Cholinergic AGONISTS", "dg-b")}${T(475, 230, "bethanechol · pyridostigmine", "dg-s")}${T(475, 246, "pilocarpine (eye) · donepezil", "dg-s")}${T(475, 266, "SLUDGE: salivation, lacrimation,", "dg-s")}${T(475, 282, "urination, defecation, GI, emesis", "dg-s")}
  </svg>`;
  el.innerHTML = `<div class="head"><span class="label">Clinical Judgment Studio · diagrams</span><h1>Mechanism diagrams</h1><p>Three pictures that answer a lot of HESI questions. Each has a text version under it.</p></div>
   <div class="stack">
    <section class="card dg-card"><h2 class="h3">1 · Diuretics along the nephron</h2>${neph}<p class="small"><b>Analogy:</b> the nephron is a water slide with four lifeguard stations that pull salt (and water follows salt) back into the body. Block a station that normally pulls a lot of salt and a lot of water leaves as urine. The loop station pulls about a quarter of all filtered sodium, so loop diuretics are the strongest; thiazides block a smaller share; spironolactone the smallest. Only the last station <b>keeps</b> potassium: <i>“Spiro Saves potassium.”</i></p>
     <details><summary class="small">Text version</summary><ol class="small"><li>Proximal tubule — acetazolamide; mannitol (osmotic).</li><li>Loop of Henle — furosemide: strongest; low K⁺; ototoxic with high or rapid IV doses.</li><li>Distal tubule — HCTZ: low K⁺ and Na⁺, raises glucose and uric acid.</li><li>Collecting duct — spironolactone: potassium-sparing, so watch for HIGH K⁺.</li></ol><p class="xs muted">Links: <a href="#library/furosemide">furosemide</a> · <a href="#library/hctz">HCTZ</a> · <a href="#library/spironolactone">spironolactone</a> · <a href="#library/mannitol">mannitol</a> · <a href="#labs/card/k">potassium</a></p></details></section>
    <section class="card dg-card"><h2 class="h3">2 · Anticoagulants on the clotting cascade</h2>${coag}<p class="small"><b>Mnemonics:</b> <i>“War-PT, Hep-aPTT”</i> (warfarin → PT/INR; heparin → aPTT). <i>“Protamine for Heparin, K for Coumadin.”</i> Warfarin is slow because the liver must use up factors it already made — that is why heparin overlaps it at the start.</p>
     <details><summary class="small">Text version</summary><ul class="small"><li>Warfarin — blocks the liver from making vitamin K-dependent factors II, VII, IX, X. PT/INR (goal usually 2–3). Antidote: vitamin K.</li><li>Heparin — with antithrombin, inactivates thrombin and Xa. aPTT. Antidote: protamine.</li><li>Enoxaparin — mainly factor Xa; routine aPTT not needed.</li><li>Apixaban — direct factor Xa inhibitor.</li><li>Dabigatran — direct thrombin inhibitor. Antidote: idarucizumab.</li><li>Aspirin — platelets. Alteplase — dissolves the fibrin clot.</li></ul><p class="xs muted">Links: <a href="#library/warfarin">warfarin</a> · <a href="#library/heparin">heparin</a> · <a href="#library/enoxaparin">enoxaparin</a> · <a href="#library/apixaban">apixaban</a> · <a href="#library/dabigatran">dabigatran</a> · <a href="#labs/card/inr">INR</a> · <a href="#labs/card/aptt">aPTT</a></p></details></section>
    <section class="card dg-card"><h2 class="h3">3 · Autonomic receptors</h2>${ans}<p class="small"><b>Mnemonic:</b> <i>“You have 1 heart and 2 lungs”</i> — β1 = heart, β2 = lungs. A selective β1 blocker (metoprolol) is safer in asthma than a nonselective one (propranolol, timolol drops).</p>
     <details><summary class="small">Text version</summary><ul class="small"><li>α1 — blood vessels and prostate; blockers (tamsulosin) cause orthostatic hypotension.</li><li>β1 — heart rate and force; blockers (metoprolol): check apical pulse.</li><li>β2 — bronchodilation; agonist albuterol; nonselective blockers can cause bronchospasm.</li><li>Muscarinic blockers — atropine, oxybutynin, benztropine, ipratropium: dry mouth, urinary retention, constipation, blurred vision.</li><li>Cholinergic agonists — bethanechol, pyridostigmine, pilocarpine: SLUDGE effects.</li></ul><p class="xs muted">Links: <a href="#library/metoprolol">metoprolol</a> · <a href="#library/albuterol">albuterol</a> · <a href="#library/timolol">timolol</a> · <a href="#library/tamsulosin">tamsulosin</a> · <a href="#library/oxybutynin">oxybutynin</a> · <a href="#library/bethanechol">bethanechol</a> · <a href="#library/pilocarpine">pilocarpine</a></p></details></section>
   </div><p><a class="btn" href="#cj">${ico("back", 16)} All cases</a></p>${foot()}`;
}
