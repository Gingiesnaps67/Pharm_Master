/* ================= HESI PHARM — CHALLENGE MODE engine (Exams → Pharm Challenge) =================
   Scoring (documented in-app): 58 scored items, each normalized to 0–1.
   - Single best answer, numeric, traditional SATA (all-or-nothing): 0 or 1.
   - NGN multiple response (case/standalone): +1 per correct selection, −1 per incorrect selection, floor 0, ÷ number of keys.
   - Matrix / cloze: 1 point per correct row/blank ÷ rows/blanks.  - Bow-tie: 5 points (1 condition, 2 actions, 2 parameters) ÷ 5.
   Educational score = Σ normalized ÷ 58. Pilot items are excluded from numerator and denominator. */
const CH_FORMS = { A: () => CH_A, B: () => (typeof CH_B !== "undefined" ? CH_B : []) };
const CH_REQ = { total: 60, t: 42, p: 2, c: 12, n: 4 };
const CHV = { view: null, rv: "all", res: null };
function chS() { if (!S.chal) S.chal = {}; const d = { active: null, attempts: [], seen: {}, review: {}, opts: { lock: true, mins: 130 } }; for (const k in d) if (S.chal[k] === undefined) S.chal[k] = d[k]; return S.chal; }
const chQ = id => { for (const f in CH_FORMS) { const q = CH_FORMS[f]().find(x => x.id === id); if (q) return q; } return null; };
function chFormStatus(f) {
  const it = CH_FORMS[f](), c = s => it.filter(q => q.sec === s).length;
  const counts = { total: it.length, t: c("t"), p: c("p"), c: c("c"), n: c("n") };
  const ok = Object.keys(CH_REQ).every(k => counts[k] === CH_REQ[k]);
  return { counts, ok };
}
/* ---------- scoring ---------- */
function chScore(q, a) {
  const ngn = q.sec === "c" || q.sec === "n";
  if (q.ty === "mc") { const e = a === q.k ? 1 : 0; return { earned: e, max: 1, norm: e, full: !!e }; }
  if (q.ty === "num") { const v = MM.parseNum(a); const e = !isNaN(v) && Math.abs(v - q.ans) <= (q.tol || 0) ? 1 : 0; return { earned: e, max: 1, norm: e, full: !!e }; }
  if (q.ty === "sata") {
    const sel = new Set(a || []), key = new Set(q.k), good = [...sel].filter(i => key.has(i)).length, bad = sel.size - good;
    const full = good === key.size && bad === 0;
    if (!ngn) return { earned: full ? 1 : 0, max: 1, norm: full ? 1 : 0, full };
    const e = Math.max(0, good - bad); return { earned: e, max: key.size, norm: e / key.size, full };
  }
  if (q.ty === "matrix") { const e = q.k.filter((k, r) => (a || [])[r] === k).length; return { earned: e, max: q.k.length, norm: e / q.k.length, full: e === q.k.length }; }
  if (q.ty === "cloze") { const e = q.bl2.filter((b, i) => (a || [])[i] === b.k).length; return { earned: e, max: q.bl2.length, norm: e / q.bl2.length, full: e === q.bl2.length }; }
  if (q.ty === "bowtie") { const A = a || {}; let e = A.c === q.cond.k ? 1 : 0; e += (A.a || []).filter(i => q.act.k.includes(i)).length; e += (A.m || []).filter(i => q.mon.k.includes(i)).length; return { earned: e, max: 5, norm: e / 5, full: e === 5 }; }
  return { earned: 0, max: 1, norm: 0, full: false };
}
const chAnswered = (q, a) => q.ty === "mc" ? a != null : q.ty === "num" ? !!String(a || "").trim() : q.ty === "sata" ? (a || []).length > 0 : q.ty === "matrix" ? (a || []).filter(x => x != null).length === q.rows.length : q.ty === "cloze" ? (a || []).filter(x => x != null).length === q.bl2.length : q.ty === "bowtie" ? (a && a.c != null && (a.a || []).length === 2 && (a.m || []).length === 2) : false;
/* ---------- attempt lifecycle ---------- */
function chBuildOrder(f) {
  const items = CH_FORMS[f](), cases = [...new Set(items.filter(q => q.cs).map(q => q.cs))];
  const others = shuffle(items.filter(q => !q.cs).map(q => q.id));
  const slots = [Math.round(others.length * 0.3), Math.round(others.length * 0.68)];
  const out = []; let ci = 0;
  others.forEach((id, i) => { if (ci < cases.length && i === slots[ci]) { out.push(...items.filter(q => q.cs === cases[ci]).sort((a, b) => a.st - b.st).map(q => q.id)); ci++; } out.push(id); });
  while (ci < cases.length) { out.push(...items.filter(q => q.cs === cases[ci]).sort((a, b) => a.st - b.st).map(q => q.id)); ci++; }
  return out;
}
function chStart(f) {
  const s = chS(); if (s.active && !s.active.done) return;
  const order = chBuildOrder(f), perm = {};
  order.forEach(id => { const q = chQ(id); if (q.ty === "mc" || q.ty === "sata") perm[id] = shuffle(q.o.map((_, i) => i)); if (q.ty === "cloze") perm[id] = q.bl2.map(b => shuffle(b.o.map((_, i) => i))); if (q.ty === "bowtie") perm[id] = { c: shuffle(q.cond.o.map((_, i) => i)), a: shuffle(q.act.o.map((_, i) => i)), m: shuffle(q.mon.o.map((_, i) => i)) }; });
  s.active = { form: f, t0: Date.now(), mins: s.opts.mins, lock: s.opts.lock, el: 0, i: 0, order, perm, ans: {}, tpi: {}, flags: {}, locked: {}, reach: {}, done: false };
  save(); go("challenge", "run");
}
function chSubmit() {
  const s = chS(), A = s.active; if (!A || A.done || A.submitting) return null;
  A.submitting = true; A.done = true;
  const items = A.order.map(id => { const q = chQ(id), sc = chScore(q, A.ans[id]); const first = !(s.seen[id] > 0); return { id, sys: q.sys, cj: q.sk, sec: q.sec, norm: sc.norm, earned: sc.earned, max: sc.max, full: sc.full, first, secs: A.tpi[id] || 0, ans: A.ans[id] === undefined ? null : A.ans[id], rk: !!q.rk }; });
  items.forEach(it => { s.seen[it.id] = (s.seen[it.id] || 0) + 1; });
  const scored = items.filter(it => it.sec !== "p"), ngn = scored.filter(it => it.sec === "c" || it.sec === "n"), fa = scored.filter(it => it.first);
  const sum = scored.reduce((a, it) => a + it.norm, 0);
  const att = { form: A.form, t: Date.now(), mins: A.mins, secs: A.el, n: scored.length, pct: Math.round(1000 * sum / scored.length) / 10, strict: scored.filter(it => it.full).length,
    ngnE: ngn.reduce((a, it) => a + it.earned, 0), ngnM: ngn.reduce((a, it) => a + it.max, 0), faN: fa.length, faPct: fa.length ? Math.round(1000 * fa.reduce((a, it) => a + it.norm, 0) / fa.length) / 10 : null, items, reasons: {}, timedOut: A.el >= A.mins * 60 };
  s.attempts.push(att); if (s.attempts.length > 12) s.attempts.splice(0, s.attempts.length - 12);
  scored.filter(it => !it.full).forEach(it => (chQ(it.id).rem || []).forEach(c => { const r = s.review[c] || { n: 0 }; r.n++; r.due = Date.now() + DAY; r.box = 0; s.review[c] = r; }));
  s.active = null; save();
  CHV.res = s.attempts.length - 1; return att;
}
/* ---------- views ---------- */
let CH_TICK = null;
function vChal(el, arg) {
  const s = chS();
  if (CH_TICK) { clearInterval(CH_TICK); CH_TICK = null; }
  if (arg === "run") { if (s.active && !s.active.done) return chRun(el); arg = null; }
  if (arg && arg[0] === "r" && s.attempts[+arg.slice(1)]) return chResults(el, +arg.slice(1));
  const A = s.active, fa = chFormStatus("A"), fb = chFormStatus("B");
  const due = Object.entries(s.review).filter(([, r]) => r.due <= Date.now());
  const unseenPass = ["A", "B"].filter(f => { const first = s.attempts.find(a => a.form === f); return first && first.pct >= 80; });
  el.innerHTML = `<div class="head"><span class="label">Exams · exam readiness</span><h1>HESI PHARM — Challenge Mode</h1><p>Original, unofficial HESI-style pharmacology forms: 60 items (42 scored traditional, 2 hidden unscored pilot, 2 unfolding six-step cases, 4 standalone next-generation items). No hints or rationales until you submit.</p></div>
   ${A && !A.done ? `<div class="card row between resume"><div class="stack"><span class="label">${ico("play", 14)} Challenge in progress</span><b>Form ${A.form}</b><span class="small muted">Question ${A.i + 1} of ${A.order.length} · ${Math.floor(A.el / 60)} of ${A.mins} min used · ${Object.keys(A.ans).length} answered</span></div><button class="btn primary" id="chRes">Resume</button></div>` : ""}
   <div class="grid g2">${["A", "B"].map(f => { const st = f === "A" ? fa : fb, prev = s.attempts.filter(a => a.form === f); return `<div class="card stack"><div class="row between"><div class="label">Form ${f}</div>${st.ok ? `<span class="chip badge-S">Complete · ${st.counts.total} items</span>` : `<span class="chip badge-R">In progress · ${st.counts.total}/60</span>`}</div>
     <p class="small">${f === "A" ? "Cases: heart failure with polypharmacy; diabetes with basal/meal insulin and a beta blocker." : "Cases: renal impairment with antibiotic toxicity; altered cognition with neuro/psych medication changes."}</p>
     ${prev.length ? `<div class="small">Last: <b>${prev[prev.length - 1].pct}%</b> educational score · ${prev.length} attempt${prev.length > 1 ? "s" : ""}${prev.length > 1 ? " (retakes are not unseen forms)" : ""}</div>` : `<div class="small muted">Not attempted — this is an unseen form.</div>`}
     <button class="btn ${st.ok ? "primary" : ""}" data-start="${f}" ${st.ok && !(A && !A.done) ? "" : "disabled"}>${st.ok ? `Start Form ${f}` : "Form not complete yet"}</button></div>`; }).join("")}</div>
   <div class="card stack"><div class="label">Exam settings</div><div class="row"><div class="field" style="min-width:160px"><label for="chMins">Time limit</label><select id="chMins">${[60, 90, 110, 130, 150, 180].map(m => `<option value="${m}" ${s.opts.mins === m ? "selected" : ""}>${m} minutes${m === 130 ? " (default)" : ""}</option>`).join("")}</select></div>
     <label class="row small" style="gap:8px"><input type="checkbox" id="chLock" ${s.opts.lock ? "checked" : ""} style="width:22px;height:22px"> Lock earlier case answers after moving to the next case step (simulation)</label></div></div>
   <div class="grid g3"><a class="ins-card" href="#ati"><b>ATI Focused Review</b><span class="small muted">21 topics from your ATI report</span></a>
    <button class="ins-card" id="chDue" ${due.length ? "" : "disabled"}><b>Follow-up recall</b><span class="small muted">${due.length ? `${due.length} missed concept${due.length > 1 ? "s" : ""} due — new questions, not repeats` : "Nothing due"}</span></button>
    <a class="ins-card" href="#coverage"><b>Source coverage</b><span class="small muted">Audited course-source-to-app table</span></a></div>
   <div class="card stack"><div class="label">Targets</div><div class="small">Study target <b>80%</b>; stretch <b>85–90%</b> on two <i>unseen</i> forms. Unseen forms at 80%+: <b>${unseenPass.length}/2</b>. These are educational scores from original items — not Elsevier's scale, and not a prediction of your HESI result.</div>
    <div class="row"><button class="btn sm" id="chRapid">25-item rapid drill</button><button class="btn sm" id="chFocus">50-item focused practice</button></div><p class="xs muted">The drill and focused practice use the remediation bank (not the exam forms) and are not the HESI format.</p><div id="chPz"></div></div>
   ${s.attempts.length ? `<div class="card stack"><div class="label">Attempts</div>${s.attempts.map((a, i) => ({ a, i })).reverse().map(({ a, i }) => `<a class="row between small" href="#challenge/r${i}"><span>${fmtDate(a.t)} · Form ${a.form}</span><span class="mono"><b>${a.pct}%</b> · strict ${a.strict}/${a.n} · NGN ${a.ngnE}/${a.ngnM} pts</span></a>`).join("")}</div>` : ""}
   <details class="card"><summary><b>How scoring works</b></summary><div class="small stack" style="margin-top:8px"><p>58 scored items, each worth up to 1 normalized point. Single best answer, numeric and traditional select-all items: 0 or 1. Next-generation multiple response: +1 per correct choice, −1 per incorrect choice, minimum 0, divided by the number of correct choices. Matrix and cloze: share of rows/blanks correct. Bow-tie: 5 points (condition, 2 actions, 2 parameters) ÷ 5. The educational score is the sum of normalized points ÷ 58. Raw NGN points and strict whole-item accuracy are shown separately. The 2 pilot items are unscored and excluded from both numerator and denominator.</p><p>Format references: ${refA("elsevierWP")} (specialty format) and ${refA("ncsbn26")} — used separately. Public sources don't establish your school's live HESI pharmacology weights; the blueprint here is a personalized study blueprint: 14 cardio/blood, 12 endocrine, 8 neuro/psych, 7 antimicrobial/immunity, 6 renal/electrolyte, 4 respiratory, 3 GI, 3 pain/MSK, 3 maternal/peds/repro/skin.</p></div></details>${foot()}`;
  const st = f => el.querySelector(`[data-start="${f}"]`); ["A", "B"].forEach(f => { const b = st(f); if (b) b.onclick = () => { b.disabled = true; chStart(f); }; });
  const r = $("#chRes", el); if (r) r.onclick = () => go("challenge", "run");
  $("#chMins", el).onchange = e => { s.opts.mins = +e.target.value; save(); };
  $("#chLock", el).onchange = e => { s.opts.lock = e.target.checked; save(); };
  const d = $("#chDue", el); if (d && due.length) d.onclick = () => chRemQuiz($("#chPz", el), due.map(([c]) => c), 8, "Follow-up recall", true);
  $("#chRapid", el).onclick = () => { const pool = shuffle([...ATI_Q, ...LQ_Q.filter(q => q.fmt !== "order")]); Quiz($("#chPz", el), { items: [...pool.filter(q => !S.qs[q.id]), ...pool.filter(q => S.qs[q.id])].slice(0, 25), mode: "exam", title: "25-item rapid drill", again: () => route() }); };
  $("#chFocus", el).onclick = () => { const w = typeof weakTags === "function" ? weakTags().slice(0, 4).map(x => x.g) : []; const pool = [...ATI_Q, ...LQ_Q.filter(q => q.fmt !== "order")]; const pri = shuffle(pool.filter(q => (q.tags || []).some(t => w.includes(t)) && !S.qs[q.id])), rest = shuffle(pool.filter(q => !pri.includes(q))); Quiz($("#chPz", el), { items: [...pri, ...rest].slice(0, 50), mode: "tutor", conf: true, title: "50-item focused practice", again: () => route() }); };
}
function chRemPool(concept) {
  if (ATI_TOPICS.some(t => t.k === concept)) return atiPool(concept);
  return [...ATI_Q, ...LQ_Q, ...QUESTIONS.filter(q => !q.gen)].filter(q => q.drug === concept && (q.fmt === "mc" || q.fmt === "sata"));
}
function chRemQuiz(box, concepts, n, title, advance) {
  const out = [];
  for (let r = 0; out.length < n && r < 4; r++) concepts.forEach(c => { if (out.length >= n) return; const q = chRemPool(c).filter(q => !S.qs[q.id] && !out.includes(q))[0]; if (q) out.push(q); });
  if (!out.length) { box.innerHTML = `<div class="empty small">No unseen questions left for these concepts. Review the linked lessons instead — repeated questions don't measure new learning.</div>`; return; }
  Quiz(box, { items: out, mode: "tutor", conf: true, title, again: () => route(), onDone: () => { if (!advance) return; const s = chS(); concepts.forEach(c => { const r = s.review[c]; if (r) { r.box = (r.box || 0) + 1; r.due = Date.now() + [1, 3, 7, 14][Math.min(3, r.box)] * DAY; } }); save(); } });
  box.scrollIntoView({ behavior: "smooth", block: "start" });
}
/* ---------- running exam ---------- */
function chRun(el) {
  const s = chS(), A = s.active, q = chQ(A.order[A.i]), N = A.order.length, a = A.ans[q.id];
  const locked = !!A.locked[q.id];
  const left = Math.max(0, A.mins * 60 - A.el), mm = Math.floor(left / 60), ss = left % 60;
  const caseInfo = q.cs ? CH_CASES[q.cs] : null;
  el.innerHTML = `<div class="ch-top"><div class="row between"><span class="label">Form ${A.form} · Question ${A.i + 1} of ${N}</span><span class="mono ch-timer ${left < 600 ? "low" : ""}" id="chT" role="timer" aria-label="Time remaining">${mm}:${String(ss).padStart(2, "0")}</span></div><div class="progress-line"><i style="width:${(A.i + 1) / N * 100}%"></i></div></div>
   ${caseInfo ? `<div class="card stack ch-case"><div class="label">Unfolding case · step ${q.st} of 6</div><b>${esc(caseInfo.title)}</b><p class="small">${esc(caseInfo.intro)}</p>${caseInfo.stages.slice(0, q.st).map((sg, k) => `<details ${k === q.st - 1 ? "open" : ""}><summary class="small">${esc(sg.t)}</summary>${chEx(sg.ex)}</details>`).join("")}</div>` : ""}
   <div class="card q" id="chQ"><p class="q-stem">${esc(q.stem)}</p>${q.ex ? chEx(q.ex) : ""}${chBody(q, a, A.perm[q.id], locked)}${locked ? `<p class="xs muted">${ico("lock", 12)} Locked — this case step was completed.</p>` : ""}</div>
   <div class="row between"><button class="btn" id="chPrev" ${A.i === 0 ? "disabled" : ""}>Previous</button><button class="btn sm ghost" id="chFlag" aria-pressed="${!!A.flags[q.id]}">${A.flags[q.id] ? "Flagged" : "Flag for review"}</button>${A.i < N - 1 ? `<button class="btn primary" id="chNext">Next</button>` : `<button class="btn primary" id="chEnd">Review & submit</button>`}</div>
   <details class="card"><summary class="small"><b>Question map</b> · ${Object.keys(A.ans).filter(id => chAnswered(chQ(id), A.ans[id])).length} answered · ${Object.keys(A.flags).filter(k => A.flags[k]).length} flagged</summary><div class="ch-map">${A.order.map((id, k) => { const qq = chQ(id), ans = chAnswered(qq, A.ans[id]); return `<button data-jump="${k}" class="${k === A.i ? "cur" : ""} ${ans ? "ans" : ""} ${A.flags[id] ? "flag" : ""}" aria-label="Question ${k + 1}${ans ? ", answered" : ""}${A.flags[id] ? ", flagged" : ""}${qq.cs ? ", case step" : ""}">${k + 1}</button>`; }).join("")}</div></details>
   <div id="chSub"></div>`;
  const persist = () => save();
  const move = k => { if (k < 0 || k >= N) return; const cur = chQ(A.order[A.i]);
    if (k > A.i && cur.cs && A.lock) A.locked[cur.id] = true;
    const tgt = chQ(A.order[k]);
    if (tgt.cs) { const reached = A.reach[tgt.cs] || 0; if (tgt.st > reached + 1) { const first = A.order.findIndex(id => { const x = chQ(id); return x.cs === tgt.cs && x.st === reached + 1; }); k = first; toast("Case steps unfold in order — continue from the next step."); } }
    const t2 = chQ(A.order[k]); if (t2.cs) A.reach[t2.cs] = Math.max(A.reach[t2.cs] || 0, t2.st);
    A.i = k; persist(); chRun(el); window.scrollTo(0, 0); };
  if (q.cs) { A.reach[q.cs] = Math.max(A.reach[q.cs] || 0, q.st); }
  $("#chPrev", el).onclick = () => move(A.i - 1);
  const nx = $("#chNext", el); if (nx) nx.onclick = () => move(A.i + 1);
  $("#chFlag", el).onclick = () => { A.flags[q.id] = !A.flags[q.id]; persist(); chRun(el); };
  el.querySelector(".ch-map").onclick = e => { const b = e.target.closest("[data-jump]"); if (b) move(+b.dataset.jump); };
  const end = $("#chEnd", el); if (end) end.onclick = () => chConfirm(el);
  if (!locked) chWire($("#chQ", el), q, A, () => { persist(); });
  CH_TICK = setInterval(() => { if (!el.isConnected || !S.chal.active || S.chal.active !== A) { clearInterval(CH_TICK); CH_TICK = null; return; } if (document.visibilityState === "hidden") return; A.el++; A.tpi[q.id] = (A.tpi[q.id] || 0) + 1; const l = Math.max(0, A.mins * 60 - A.el); const t = $("#chT", el); if (t) { t.textContent = `${Math.floor(l / 60)}:${String(l % 60).padStart(2, "0")}`; t.classList.toggle("low", l < 600); } if (A.el % 10 === 0) save(); if (l <= 0) { clearInterval(CH_TICK); CH_TICK = null; toast("Time is up — the exam was submitted."); const r = chSubmit(); if (r) go("challenge", "r" + CHV.res); } }, 1000);
}
function chEx(ex) {
  if (!ex) return ""; if (typeof ex === "string") return `<p class="small ch-ex">${esc(ex)}</p>`;
  return `<div class="tbl ch-ex" tabindex="0" role="region" aria-label="Exhibit"><table><thead><tr>${ex.h.map(h => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${ex.r.map(r => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function chBody(q, a, perm, locked) {
  const dis = locked ? "disabled" : "";
  if (q.ty === "mc" || q.ty === "sata") { const sel = q.ty === "sata" ? new Set(a || []) : null; return `<div class="stack" role="${q.ty === "mc" ? "radiogroup" : "group"}" aria-label="Answer options">${q.ty === "sata" ? `<p class="xs muted">Select all that apply.</p>` : ""}${perm.map((oi, n) => { const on = q.ty === "mc" ? a === oi : sel.has(oi); return `<button class="opt ${q.ty === "sata" ? "sq" : ""}" data-o="${oi}" ${q.ty === "mc" ? `role="radio" aria-checked="${on}"` : `aria-pressed="${on}"`} ${dis}><span class="mk">${q.ty === "mc" ? "ABCDEFG"[n] : on ? "✓" : ""}</span><span>${esc(q.o[oi])}</span></button>`; }).join("")}</div>`; }
  if (q.ty === "num") return `<div class="mm-answer"><div class="field"><label for="chNum">Answer</label><input id="chNum" type="text" inputmode="decimal" autocomplete="off" value="${esc(a || "")}" ${dis}></div><div class="field"><label>Unit</label><div class="chip" style="min-height:44px">${esc(q.unit)}</div></div></div><p class="xs" id="chNumMsg" aria-live="polite"></p>`;
  if (q.ty === "matrix") return `<div class="tbl"><table class="mx"><thead><tr><th scope="col">Finding / action</th>${q.cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${q.rows.map((r, ri) => `<tr><th scope="row" style="white-space:normal">${esc(r)}</th>${q.cols.map((c, ci) => `<td><input type="radio" name="mx${ri}" data-r="${ri}" data-c="${ci}" aria-label="${esc(r)}: ${esc(c)}" ${(a || [])[ri] === ci ? "checked" : ""} ${dis}></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  if (q.ty === "cloze") { let i = 0; const html = esc(q.text).replace(/\{(\d)\}/g, (m, d) => { const b = q.bl2[+d], v = (a || [])[+d]; return `<select data-b="${d}" aria-label="Blank ${+d + 1}" ${dis}><option value="">Select…</option>${((Array.isArray(perm) && perm[+d]) || b.o.map((_, k) => k)).map(k => `<option value="${k}" ${v === k ? "selected" : ""}>${esc(b.o[k])}</option>`).join("")}</select>`; }); return `<p class="lead ch-cloze">${html}</p>`; }
  if (q.ty === "bowtie") { const A = a || { c: null, a: [], m: [] }; const col = (lab, part, key, multi) => `<div class="stack"><h4>${lab}</h4>${perm[part].map(oi => { const on = multi ? (A[part] || []).includes(oi) : A.c === oi; return `<button class="opt ${multi ? "sq" : ""}" data-bt="${part}" data-o="${oi}" aria-pressed="${on}" ${dis}><span class="mk">${on ? "✓" : ""}</span><span>${esc(q[key].o[oi])}</span></button>`; }).join("")}</div>`;
    return `<p class="xs muted">Choose 1 condition, 2 actions to take and 2 parameters to monitor.</p><div class="bow">${col("Actions to take (2)", "a", "act", true)}${col("Condition most likely (1)", "c", "cond", false)}${col("Parameters to monitor (2)", "m", "mon", true)}</div>`; }
  return "";
}
function chWire(box, q, A, persist) {
  const id = q.id;
  box.onclick = e => {
    const b = e.target.closest(".opt"); if (!b || b.disabled) return;
    const oi = +b.dataset.o;
    if (q.ty === "mc") A.ans[id] = oi;
    else if (q.ty === "sata") { const s = new Set(A.ans[id] || []); s.has(oi) ? s.delete(oi) : s.add(oi); A.ans[id] = [...s]; }
    else if (q.ty === "bowtie") { const v = A.ans[id] || { c: null, a: [], m: [] }; const p = b.dataset.bt; if (p === "c") v.c = oi; else { const arr = v[p] || []; const k = arr.indexOf(oi); if (k >= 0) arr.splice(k, 1); else { if (arr.length >= 2) arr.shift(); arr.push(oi); } v[p] = arr; } A.ans[id] = v; }
    persist(); const host = box; const perm = A.perm[id]; host.querySelector(".stack, .bow") && (host.innerHTML = `<p class="q-stem">${esc(q.stem)}</p>${q.ex ? chEx(q.ex) : ""}${chBody(q, A.ans[id], perm, false)}`); chWire(host, q, A, persist);
    const again = host.querySelector(`[data-o="${oi}"]${b.dataset.bt ? `[data-bt="${b.dataset.bt}"]` : ""}`); again && again.focus();
  };
  box.onchange = e => {
    const r = e.target.closest("[data-r]"); if (r) { const v = (A.ans[id] || q.rows.map(() => null)).slice(); v[+r.dataset.r] = +r.dataset.c; A.ans[id] = v; persist(); }
    const s = e.target.closest("[data-b]"); if (s) { const v = (A.ans[id] || q.bl2.map(() => null)).slice(); v[+s.dataset.b] = s.value === "" ? null : +s.value; A.ans[id] = v; persist(); }
  };
  const n = box.querySelector("#chNum"); if (n) n.oninput = () => { A.ans[id] = n.value; const iss = n.value.trim() ? MM.numIssue(n.value) : ""; const m = box.querySelector("#chNumMsg"); if (m) { m.textContent = iss; m.className = "xs " + (iss ? "err-text" : ""); } persist(); };
}
function chConfirm(el) {
  const A = chS().active, un = A.order.filter(id => !chAnswered(chQ(id), A.ans[id])).length, fl = A.order.filter(id => A.flags[id]).length;
  const bad = A.order.filter(id => chQ(id).ty === "num" && String(A.ans[id] || "").trim() && MM.numIssue(A.ans[id])).length;
  $("#chSub", el).innerHTML = `<div class="inline-confirm"><b>Submit Form ${A.form}?</b><span class="small">${un} unanswered · ${fl} flagged${bad ? ` · ${bad} numeric answer${bad > 1 ? "s" : ""} not in a valid number format (will score 0)` : ""}. You can't change answers after submitting.</span><div class="row"><button class="btn primary" id="chDoSub">Submit exam</button><button class="btn ghost" id="chNo">Keep working</button></div></div>`;
  $("#chNo", el).onclick = () => { $("#chSub", el).innerHTML = ""; };
  $("#chDoSub", el).onclick = e => { e.currentTarget.disabled = true; const r = chSubmit(); if (r) go("challenge", "r" + CHV.res); };
  $("#chSub", el).scrollIntoView({ behavior: "smooth", block: "center" });
}
/* ---------- results & review ---------- */
const ERR_REASONS = [["", "Why did I miss it?"], ["knowledge", "Didn't know the content"], ["cue", "Missed a cue in the stem/exhibit"], ["priority", "Chose a reasonable but lower-priority action"], ["misread", "Misread the question"], ["calc", "Calculation/unit error"], ["changed", "Changed from right to wrong"], ["guess", "Guessed"]];
function chAnsText(q, a) {
  if (a == null || a === "") return "No answer";
  if (q.ty === "mc") return q.o[a]; if (q.ty === "num") return `${a} ${q.unit}`; if (q.ty === "sata") return a.map(i => q.o[i]).join("; ") || "No answer";
  if (q.ty === "matrix") return q.rows.map((r, i) => `${r}: ${a[i] != null ? q.cols[a[i]] : "—"}`).join(" · ");
  if (q.ty === "cloze") return q.bl2.map((b, i) => a[i] != null ? b.o[a[i]] : "—").join(" / ");
  if (q.ty === "bowtie") return `Condition: ${a.c != null ? q.cond.o[a.c] : "—"} · Actions: ${(a.a || []).map(i => q.act.o[i]).join(", ") || "—"} · Monitor: ${(a.m || []).map(i => q.mon.o[i]).join(", ") || "—"}`;
  return "";
}
function chKeyText(q) {
  if (q.ty === "mc") return q.o[q.k]; if (q.ty === "num") return `${q.ans} ${q.unit}`; if (q.ty === "sata") return q.k.map(i => q.o[i]).join("; ");
  if (q.ty === "matrix") return q.rows.map((r, i) => `${r}: ${q.cols[q.k[i]]}`).join(" · "); if (q.ty === "cloze") return q.bl2.map(b => b.o[b.k]).join(" / ");
  if (q.ty === "bowtie") return `Condition: ${q.cond.o[q.cond.k]} · Actions: ${q.act.k.map(i => q.act.o[i]).join(", ")} · Monitor: ${q.mon.k.map(i => q.mon.o[i]).join(", ")}`;
}
function chRationale(q, a) {
  if (q.ty === "mc" || q.ty === "sata") return `<div class="why">${q.o.map((o, i) => `<div><b>${esc(o)}</b>${(q.ty === "mc" ? i === q.k : q.k.includes(i)) ? " ✓" : ""} — ${esc(q.w[i])}</div>`).join("")}</div>${q.ty === "mc" && q.cl != null ? `<div class="small"><b>Closest distractor:</b> ${esc(q.o[q.cl])} — ${esc(q.w[q.cl])}</div>` : ""}${q.ty === "mc" && a != null && a !== q.k ? `<div class="small"><b>Why your answer sounded right but wasn't best:</b> ${esc(q.w[a])}</div>` : ""}`;
  if (q.ty === "matrix") return `<div class="why">${q.rows.map((r, i) => `<div><b>${esc(r)}</b> → ${esc(q.cols[q.k[i]])} — ${esc(q.w[i])}</div>`).join("")}</div>`;
  if (q.ty === "cloze") return `<div class="why">${q.bl2.map((b, i) => `<div><b>Blank ${i + 1}: ${esc(b.o[b.k])}</b> — ${esc(q.w[i])}</div>`).join("")}</div>`;
  if (q.ty === "bowtie") return `<div class="why"><div><b>Condition</b> — ${esc(q.w.cond)}</div><div><b>Actions</b> — ${esc(q.w.act)}</div><div><b>Monitor</b> — ${esc(q.w.mon)}</div></div>`;
  return `<div class="why"><div>${esc(q.w[0])}</div></div>`;
}
function chResults(el, idx) {
  const s = chS(), R = s.attempts[idx], scored = R.items.filter(it => it.sec !== "p");
  const grp = key => { const m = {}; scored.forEach(it => { const k = it[key]; m[k] = m[k] || { n: 0, e: 0 }; m[k].n++; m[k].e += it.norm; }); return m; };
  const bySys = grp("sys"), bySk = grp("cj");
  const hiMiss = scored.filter(it => it.rk && !it.full);
  const slow = [...scored].sort((a, b) => b.secs - a.secs).slice(0, 5);
  const show = CHV.rv;
  const list = R.items.filter(it => show === "all" ? true : show === "missed" ? it.sec !== "p" && it.norm === 0 : show === "partial" ? it.sec !== "p" && it.norm > 0 && !it.full : show === "pilot" ? it.sec === "p" : true);
  el.innerHTML = `<div class="head"><span class="label"><a href="#challenge">Challenge Mode</a> · results</span><h1>Form ${R.form} — ${R.pct}%</h1><p>Educational score: ${R.pct}% of 58 normalized points. Not Elsevier's proprietary scale, and not a prediction of your HESI result.${R.timedOut ? " Time expired — unanswered items scored 0." : ""}</p></div>
   <div class="grid g4"><div class="card stat"><span class="label">Educational score</span><span class="v">${R.pct}%</span><span class="xs muted">target 80% · stretch 85–90%</span></div><div class="card stat"><span class="label">Strict whole-item</span><span class="v">${R.strict}/${R.n}</span><span class="xs muted">${Math.round(100 * R.strict / R.n)}% fully correct</span></div><div class="card stat"><span class="label">NGN raw points</span><span class="v">${R.ngnE}/${R.ngnM}</span><span class="xs muted">16 next-gen items</span></div><div class="card stat"><span class="label">Unseen first attempts</span><span class="v">${R.faN ? R.faPct + "%" : "—"}</span><span class="xs muted">${R.faN} of ${R.n} items were new to you</span></div></div>
   <div class="grid g2"><div class="card stack"><div class="label">By system</div>${Object.entries(bySys).map(([k, v]) => `<div class="sysrow"><span>${esc(CH_SYS[k] || k)}</span><div class="bar ${v.n >= 3 && v.e / v.n >= .8 ? "ok" : ""}"><i style="width:${100 * v.e / v.n}%"></i></div><span class="mono xs">${v.n >= 3 ? Math.round(100 * v.e / v.n) + "%" : "n<3"}</span></div>`).join("")}<p class="xs muted">Percentages hidden when a category has fewer than 3 items.</p></div>
    <div class="card stack"><div class="label">By clinical-judgment skill</div>${CJ_SKILLS.map(([k, n]) => { const v = bySk[k]; return v ? `<div class="sysrow"><span>${n}</span><div class="bar"><i style="width:${100 * v.e / v.n}%"></i></div><span class="mono xs">${v.n >= 3 ? Math.round(100 * v.e / v.n) + "%" : "n<3"}</span></div>` : ""; }).join("")}</div></div>
   ${hiMiss.length ? `<div class="flagbox stack"><b>High-risk items missed (${hiMiss.length})</b><div class="pills">${hiMiss.map(it => `<a class="pill" href="#rv-${it.id}">${esc(chQ(it.id).obj)}</a>`).join("")}</div></div>` : ""}
   <div class="card stack"><div class="row between"><div class="label">Repeat wrong concepts — new questions, not the same ones</div><button class="btn primary sm" id="chRep">Practice missed concepts</button></div><div class="xs muted">Missed concepts are also scheduled for spaced follow-up recall (1, 3, 7, 14 days).</div><div id="chRz"></div></div>
   <div class="card stack"><div class="label">Time</div><div class="small">${Math.floor(R.secs / 60)} min ${R.secs % 60} s used of ${R.mins} · average ${Math.round(R.secs / R.items.length)} s per item</div><div class="small">Slowest: ${slow.map(it => `${esc(chQ(it.id).obj)} (${it.secs}s)`).join(" · ")}</div></div>
   <div class="card stack"><div class="row between"><div class="label">Detailed review</div><div class="seg sm" role="group">${[["all", "All"], ["missed", "Missed"], ["partial", "Partial"], ["pilot", "Pilot"]].map(([k, n]) => `<button data-rv="${k}" aria-pressed="${show === k}">${n}</button>`).join("")}</div></div>
    ${list.map(it => { const q = chQ(it.id); return `<details class="ch-rv" id="rv-${it.id}"><summary><span class="chip ${it.sec === "p" ? "" : it.full ? "badge-S" : it.norm > 0 ? "badge-R" : "badge-flag"}">${it.sec === "p" ? "Pilot · unscored" : it.full ? "Correct" : it.norm > 0 ? `Partial ${Math.round(it.norm * 100)}%` : "Missed"}</span> <span class="small">${esc(q.obj)}</span> <span class="xs muted">${esc(CH_SYS[q.sys])} · ${esc((CJ_SKILLS.find(c => c[0] === q.sk) || [, q.sk])[1])}${q.cs ? ` · case ${q.cs} step ${q.st}` : ""}</span></summary>
      <div class="stack" style="margin-top:10px">${q.cs ? `<p class="xs muted">${esc(CH_CASES[q.cs].title)}</p>` : ""}<p class="q-stem">${esc(q.stem)}</p>${q.ex ? chEx(q.ex) : ""}
       <div class="small"><b>Your answer:</b> ${esc(chAnsText(q, it.ans))}</div><div class="small"><b>Correct:</b> ${esc(chKeyText(q))}</div>${chRationale(q, it.ans)}
       <div class="xs muted">Objective: ${esc(q.obj)} · difficulty ${q.df}/3 · ${esc(q.bl)} · source: ${esc(q.src)}${q.ati ? ` · ATI topic: <a href="#ati/${q.ati}">${esc((ATI_TOPICS.find(t => t.k === q.ati) || {}).n || q.ati)}</a>` : ""} · ${esc(q.id)}</div>
       ${it.sec !== "p" && !it.full ? `<div class="row"><select data-reason="${it.id}" aria-label="Reason for the miss">${ERR_REASONS.map(([k, n]) => `<option value="${k}" ${R.reasons[it.id] === k ? "selected" : ""}>${n}</option>`).join("")}</select><button class="btn sm" data-new="${it.id}">New question on this concept</button></div><div data-nz="${it.id}"></div>` : ""}</div></details>`; }).join("")}</div>${foot()}`;
  el.onclick = e => { const b = e.target.closest("[data-rv]"); if (b) { CHV.rv = b.dataset.rv; chResults(el, idx); return; } const n = e.target.closest("[data-new]"); if (n) { const q = chQ(n.dataset.new); chRemQuiz(el.querySelector(`[data-nz="${n.dataset.new}"]`), q.rem || [], 1, "Follow-up: " + q.obj); } };
  el.onchange = e => { const sl = e.target.closest("[data-reason]"); if (sl) { R.reasons[sl.dataset.reason] = sl.value; save(); } };
  $("#chRep", el).onclick = () => { const cs = [...new Set(scored.filter(it => !it.full).flatMap(it => chQ(it.id).rem || []))]; chRemQuiz($("#chRz", el), cs, 10, "Missed concepts — new questions"); };
}
