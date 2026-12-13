/* ================= LAB VALUES MASTER LAB — screens (2.4) ================= */
const LV = { q: "", cat: "", hl: "k", fc: null, sheetTop: false, sheetHide: false, med: null };
const LAB_TABS = [["home", "Dashboard"], ["ref", "Normal values"], ["hl", "High vs low"], ["meds", "Meds & labs"], ["crit", "Critical challenge"], ["fc", "Flashcards"], ["exam", "LAB HESI exam"], ["sheet", "Quick sheet"], ["abg", "ABG step-by-step"], ["fix", "ATI remediation"]];
const LAB_CAT = Object.fromEntries(LAB_CATS.map(c => [c[0], { n: c[1], c: c[2], ic: c[3] }]));
const LAB_ICO = { blood: "blood", lyte: "bolt", kidney: "uri", liver: "gi", drop: "drop", endo: "endo", lung: "resp", heart: "cardio", pill: "pill" };
const LAB_ALLQ = () => [...LAB_Q, ...LAB_VAR];
const labDrug = id => DRUG[id] ? `<a class="chip lab-med" href="#library/${id}">${esc(DRUG[id].g.split(" (")[0])}</a>` : "";
function labS() { if (!S.labs) S.labs = { fc: {}, exams: [] }; if (!S.labs.fc) S.labs.fc = {}; if (!S.labs.exams) S.labs.exams = []; return S.labs; }
const labLevel = q => q.level || (q.fmt === "bowtie" || q.fmt === "matrix" || q.fmt === "order" ? "HESI Expert" : q.cj === "recognize" ? "Beginner" : q.cj === "analyze" ? "Intermediate" : "Advanced");

/* ---- reference-range graphic: color + words + icons (never color alone) ---- */
function labFmt(v) { if (v == null) return ""; return Math.abs(v) >= 1000 ? Math.round(v).toLocaleString("en-US") : String(Math.round(v * 1000) / 1000); }
function rangeBar(l, val) {
  if (l.lo == null && l.hi == null) return `<div class="lab-norange small">${ico("src", 14)} ${esc(l.rng)}</div>`;
  const lo = l.lo, hi = l.hi, X0 = 70, X1 = 250;
  let mk = "";
  if (val != null) {
    let x; if (lo != null && hi != null) { const sp = hi - lo; x = val < lo ? Math.max(8, X0 - (lo - val) / sp * 180) : val > hi ? Math.min(312, X1 + (val - hi) / sp * 180) : X0 + (val - lo) / sp * 180; }
    else if (lo != null) x = val < lo ? 40 : 200; else x = val > hi ? 280 : 140;
    const f = labFlag(val, lo, hi);
    mk = `<g><line x1="${x}" x2="${x}" y1="4" y2="34" stroke="var(--ink)" stroke-width="2.5"/><text x="${x}" y="50" text-anchor="middle" class="lab-rb-v">${labFmt(val)} ${["▼ low", "✓ in range", "▲ high"][f]}</text></g>`;
  }
  const seg = (x, w, cls, t) => `<rect x="${x}" y="10" width="${w}" height="18" rx="4" class="${cls}"/><text x="${x + w / 2}" y="23" text-anchor="middle" class="lab-rb-t">${t}</text>`;
  const body = lo != null && hi != null ? seg(0, X0 - 2, "lab-rb-lo", "▼ LOW") + seg(X0, X1 - X0, "lab-rb-ok", "✓ NORMAL") + seg(X1 + 2, 318 - X1, "lab-rb-hi", "HIGH ▲")
    : lo != null ? seg(0, X0 - 2, "lab-rb-lo", "▼ LOW") + seg(X0, 320 - X0, "lab-rb-ok", "✓ AT/ABOVE " + labFmt(lo)) : seg(0, X1, "lab-rb-ok", "✓ BELOW " + labFmt(hi)) + seg(X1 + 2, 318 - X1, "lab-rb-hi", "HIGH ▲");
  const dp = Math.max(...[lo, hi].filter(x => x != null && Math.abs(x) < 1000).map(x => (String(x).split(".")[1] || "").length), 0), tk = v => Math.abs(v) >= 1000 ? labFmt(v) : (l.rng.includes(v.toFixed(Math.max(dp, 1))) ? v.toFixed(Math.max(dp, 1)) : v.toFixed(dp));
  const ticks = (lo != null ? `<text x="${X0}" y="${val != null ? 62 : 44}" text-anchor="middle" class="lab-rb-n">${tk(lo)}</text>` : "") + (hi != null ? `<text x="${X1}" y="${val != null ? 62 : 44}" text-anchor="middle" class="lab-rb-n">${tk(hi)}</text>` : "");
  return `<svg class="lab-rb" viewBox="0 0 320 ${val != null ? 66 : 48}" role="img" aria-label="${esc(l.n)} reference ${esc(l.rng)}${val != null ? `; value ${labFmt(val)} is ${["below", "within", "above"][labFlag(val, lo, hi)]} the range` : ""}">${body}${ticks}${mk}</svg>`;
}
function trendSVG(title, vals, lo, hi, unit) {
  const W = 300, H = 110, pad = 26, mn = Math.min(...vals, lo ?? Infinity) * 0.9, mx = Math.max(...vals, hi ?? -Infinity) * 1.08;
  const y = v => H - pad - (v - mn) / (mx - mn) * (H - pad * 1.6), x = i => pad + i * (W - pad * 2) / Math.max(1, vals.length - 1);
  const band = lo != null && hi != null ? `<rect x="${pad}" y="${y(hi)}" width="${W - pad * 2}" height="${y(lo) - y(hi)}" class="lab-tr-band"/><text x="${W - pad}" y="${y(hi) - 3}" text-anchor="end" class="lab-rb-n">ref ${labFmt(lo)}–${labFmt(hi)}</text>` : "";
  return `<figure class="lab-trend"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)} trend: ${vals.map(labFmt).join(", ")} ${esc(unit)}">${band}<polyline points="${vals.map((v, i) => x(i) + "," + y(v)).join(" ")}" class="lab-tr-line"/>${vals.map((v, i) => { const f = labFlag(v, lo, hi); return `<circle cx="${x(i)}" cy="${y(v)}" r="4.5" class="lab-tr-pt f${f}"/><text x="${x(i)}" y="${y(v) - 9}" text-anchor="middle" class="lab-rb-v">${labFmt(v)}${f === 0 ? " ▼" : f === 2 ? " ▲" : ""}</text>`; }).join("")}</svg><figcaption class="xs muted">${esc(title)} (${esc(unit)})</figcaption></figure>`;
}
const LAB_TRENDS = { cs1: ["Potassium", [4.1, 3.6, 3.0], 3.5, 5.0, "mEq/L"], cs3: ["Platelets (thousands)", [240, 180, 96], 150, 400, "×1,000/mm³"], cs5: ["Creatinine", [0.9, 1.3, 2.0], 0.6, 1.3, "mg/dL"], cs4: ["Potassium during insulin drip", [5.6, 4.4, 3.1], 3.5, 5.0, "mEq/L"], cs2: ["Lithium", [0.9, 1.8], 0.6, 1.2, "mEq/L"] };

/* ---- stats ---- */
function labCatStats() {
  const out = {};
  LAB_CATS.forEach(([k]) => out[k] = { n: 0, c: 0, fcM: 0, fcN: 0 });
  LAB_ALLQ().forEach(q => { const r = S.qs[q.id]; if (r && r.first != null && out[q.cat]) { out[q.cat].n++; if (r.first) out[q.cat].c++; } });
  const st = labS();
  labFCAll().forEach(c => { const o = out[c.cat]; if (!o) return; o.fcN++; const r = st.fc[c.id]; if (r && r.box >= 3) o.fcM++; });
  return out;
}
function labMissed() { return LAB_ALLQ().filter(q => { const m = S.missed[q.id]; return m && !m.resolved; }).map(q => ({ q, m: S.missed[q.id] })).sort((a, b) => b.m.when - a.m.when); }
function labDueFC() { const st = labS(), now = Date.now(); return labFCAll().filter(c => st.fc[c.id] && st.fc[c.id].due <= now); }

/* ================= ROUTER ================= */
function vLabs(el, arg) {
  labS();
  const [tab, sub] = String(arg || "home").split("/");
  const known = LAB_TABS.map(t => t[0]);
  const t = tab === "card" || tab === "case" ? tab : known.includes(tab) ? tab : "home";
  const head = `<div class="lab-hero"><span class="label">Labs · ${t === "card" ? "Lab card" : esc((LAB_TABS.find(x => x[0] === t) || [, ""])[1])}</span><h1>LAB VALUES MASTER LAB</h1><p class="lab-tag">Recognize. Interpret. Intervene.</p></div>
   <nav class="lab-tabs" aria-label="Lab Lab sections">${LAB_TABS.map(([k, n]) => `<a href="#labs/${k}" aria-current="${k === t || (t === "card" && k === "ref") || (t === "case" && k === "crit") ? "page" : "false"}">${esc(n)}</a>`).join("")}</nav>`;
  const box = `<div id="labz"></div>`;
  el.innerHTML = head + box + labFoot();
  const z = $("#labz", el);
  ({ home: labHome, ref: labRef, card: labCard, hl: labHL, meds: labMeds, crit: labCrit, case: labCase, fc: labFC, exam: labExam, sheet: labSheet, abg: labABG, fix: labFix })[t](z, sub);
}
const labFoot = () => `<p class="xs muted lab-foot">Educational simulations for exam study — not a bedside order set. Reference ranges vary by lab, method, age, sex, pregnancy and indication; use the interval on the client's report, the order and facility policy. Practice items are original and are not actual HESI items.</p>${foot()}`;

/* ---- dashboard ---- */
function labHome(z) {
  const cs = labCatStats(), miss = labMissed(), due = labDueFC(), ex = labS().exams.slice(-3).reverse();
  const tiles = [["ref", "Normal lab values", "Searchable library — every card says what kind of number it is", "lab"], ["hl", "High vs. low", "Side-by-side: what each abnormal result can mean, and why", "bolt"], ["meds", "Medication & lab connections", "Which drugs move which labs — linked to your med cards", "pill"], ["crit", "Critical lab challenge", "Unfolding cases: abnormal → why → drug → assess → act → evaluate", "spark"], ["fc", "Lab flashcards", "Type it first, then reveal — spaced repetition", "games"], ["exam", "LAB HESI exam", "10, 20, 30 or 50 hard clinical items, timed", "exam"]];
  z.innerHTML = `<div class="lab-tiles">${tiles.map(([k, n, d, ic], i) => `<a class="lab-tile t${i}" href="#labs/${k}"><span class="ic">${ico(ic, 22)}</span><b>${esc(n)}</b><span class="small">${esc(d)}</span></a>`).join("")}</div>
   <div class="card stack"><div class="row between"><div class="label">Quick session</div><span class="xs muted">Missed items first, then new items weighted to your ATI weak areas</span></div>
    <div class="row"><button class="btn primary" data-ls="5">5 minutes</button><button class="btn" data-ls="10">10 minutes</button><button class="btn" data-ls="20">20 minutes</button></div><div id="lsz"></div></div>
   <div class="grid g2"><div class="card stack"><div class="label">Mastery by category</div>${LAB_CATS.map(([k, n, c]) => { const s = cs[k]; return `<a class="lab-catrow" href="#labs/ref" data-cat="${k}"><span class="dot" style="background:${c}"></span><span>${esc(n)}</span><span class="mono xs">${s.n ? pct(s.c, s.n) + "%" : "—"} <span class="muted">n=${s.n}</span> · ${s.fcM}/${s.fcN} cards</span><div class="bar ${s.n && pct(s.c, s.n) >= 80 ? "ok" : ""}"><i style="width:${s.n ? pct(s.c, s.n) : 0}%"></i></div></a>`; }).join("")}<p class="xs muted">% = first-attempt accuracy on lab questions. Cards = flashcards reaching review box 3+. Opening a card never counts as mastery.</p></div>
    <div class="card stack"><div class="label">Due & missed</div><div class="row"><a class="btn sm" href="#labs/fc">${due.length} flashcard${due.length === 1 ? "" : "s"} due</a><button class="btn sm" data-lmiss ${miss.length ? "" : "disabled"}>Redo ${miss.length} missed</button></div>
     ${miss.length ? `<ul class="small stack lab-miss">${miss.slice(0, 6).map(({ q, m }) => `<li><a href="#labs/card/${q.labId}">${esc(LAB[q.labId] ? LAB[q.labId].n : "Lab")}</a> — ${esc(q.stem.slice(0, 80))}${q.stem.length > 80 ? "…" : ""} <span class="xs muted">${fmtDate(m.when)}</span></li>`).join("")}</ul>` : `<p class="small muted">No missed lab questions yet.</p>`}
     ${ex.length ? `<div class="label">Recent LAB exams</div>${ex.map(e => `<div class="row between small"><span>${fmtDate(e.t)} · ${e.n} items</span><span class="mono">${e.score}%</span></div>`).join("")}` : ""}</div></div>
   <div class="grid g3"><a class="ins-card" href="#labs/sheet"><b>Quick-glance lab sheet</b><span class="small muted">One page, printable, hide-values mode, Top 20 filter</span></a><a class="ins-card" href="#labs/abg"><b>ABG step-by-step</b><span class="small muted">Type any ABG and watch the interpretation build</span></a><a class="ins-card" href="#labs/fix"><b>ATI-targeted remediation</b><span class="small muted">Lessons for cardio, endocrine, renal and evaluating outcomes</span></a></div>`;
  z.onclick = e => {
    const b = e.target.closest("[data-ls]"); if (b) return labSession($("#lsz", z), +b.dataset.ls);
    if (e.target.closest("[data-lmiss]")) { const items = labMissed().map(x => x.q).slice(0, 20); Quiz($("#lsz", z), { items, mode: "tutor", conf: true, title: "Missed lab questions", again: () => route() }); $("#lsz", z).scrollIntoView({ block: "start" }); }
    const c = e.target.closest("[data-cat]"); if (c) LV.cat = c.dataset.cat;
  };
}
const LAB_CAT_W = { lytes: 3, tdm: 3, coag: 3, renal: 3, endo: 3, cbc: 2, cardiac: 2, abg: 2, liver: 1 }; // ATI weak areas: cardio, endocrine, neuro, renal
function labPick(n, pool) {
  pool = pool || LAB_ALLQ();
  const missed = labMissed().map(x => x.q).filter(q => pool.includes(q));
  const unseen = shuffle(pool.filter(q => !S.qs[q.id] && !q.variant)), unseenV = shuffle(pool.filter(q => !S.qs[q.id] && q.variant));
  const out = missed.slice(0, Math.ceil(n / 3));
  const weighted = unseen.sort((a, b) => (LAB_CAT_W[b.cat] || 1) * Math.random() - (LAB_CAT_W[a.cat] || 1) * Math.random());
  for (const q of [...weighted, ...unseenV, ...shuffle(pool)]) { if (out.length >= n) break; if (!out.includes(q) && !(q.caseId && out.some(o => o.caseId === q.caseId && o.step === q.step))) out.push(q); }
  return out;
}
function labSession(box, min) {
  const items = labPick({ 5: 5, 10: 10, 20: 20 }[min] || 5);
  Quiz(box, { items, mode: "tutor", conf: true, title: `${min}-minute lab session`, again: () => route() }); box.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---- reference library ---- */
function labRef(z) {
  const draw = () => {
    const q = LV.q.toLowerCase().trim();
    const list = LABS.filter(l => (!LV.cat || l.cat === LV.cat) && (!q || [l.n, l.ab, l.what, l.rng, ...(l.drugsUp || []), ...(l.drugsDown || [])].join(" ").toLowerCase().includes(q)));
    $("#lrn", z).textContent = `${list.length} of ${LABS.length} labs`;
    $("#lrg", z).innerHTML = list.length ? list.map(l => labMini(l)).join("") : `<div class="empty">No labs match. Try a drug name (e.g., "lithium") or a test (e.g., "INR").</div>`;
  };
  z.innerHTML = `<div class="card stack"><div class="cov-filters row"><input class="input" id="lrq" type="search" placeholder="Search a lab or a medication (e.g., potassium, warfarin)" aria-label="Search labs" value="${esc(LV.q)}"></div>
   <div class="row lab-catchips" role="group" aria-label="Filter by category"><button class="chip ${!LV.cat ? "on" : ""}" data-c="">All</button>${LAB_CATS.map(([k, n, c]) => `<button class="chip ${LV.cat === k ? "on" : ""}" data-c="${k}" style="--cc:${c}"><span class="dot" style="background:${c}"></span>${esc(n)}</button>`).join("")}</div>
   <div class="xs muted" id="lrn" role="status"></div></div><div class="lab-grid" id="lrg"></div>`;
  draw();
  $("#lrq", z).oninput = e => { LV.q = e.target.value; draw(); };
  z.onclick = e => { const c = e.target.closest("[data-c]"); if (c) { LV.cat = c.dataset.c; $$(".lab-catchips .chip", z).forEach(x => x.classList.toggle("on", x.dataset.c === LV.cat)); draw(); } };
}
function labMini(l) {
  const C = LAB_CAT[l.cat];
  return `<a class="lab-mini" href="#labs/card/${l.id}" style="--cc:${C.c}"><div class="row between"><span class="lab-ab">${esc(l.ab)}</span>${l.top ? `<span class="chip lab-top">Top 20</span>` : ""}</div><b>${esc(l.n)}</b><span class="lab-rng mono">${esc(l.rng)}</span><span class="xs lab-kind">${esc(LAB_KIND[l.kind])}${l.diff ? " · sources differ" : ""}</span>
    ${l.low.length ? `<span class="xs"><b class="lab-lo">▼ Low:</b> ${esc(l.low[0])}</span>` : ""}${l.high.length ? `<span class="xs"><b class="lab-hi">▲ High:</b> ${esc(l.high[0])}</span>` : ""}</a>`;
}

/* ---- the lab card (Phase 4) ---- */
function labCard(z, id) {
  const l = LAB[id]; if (!l) { z.innerHTML = `<div class="empty">That lab card wasn't found. <a href="#labs/ref">Back to the library</a>.</div>`; return; }
  const C = LAB_CAT[l.cat];
  const list = a => a && a.length ? `<ul class="small">${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="small muted">Not a typical concern for this test.</p>`;
  const medsUp = (l.drugsUp || []).filter(x => DRUG[x]), medsDn = (l.drugsDown || []).filter(x => DRUG[x]);
  const qs = LAB_Q.filter(q => q.labId === l.id);
  z.innerHTML = `<article class="lab-card" style="--cc:${C.c}">
   <div class="card stack lab-glance"><div class="row between"><span class="label">${ico(LAB_ICO[C.ic] || "lab", 16)} ${esc(C.n)}</span><span class="chip">${esc(LAB_KIND[l.kind])}</span></div>
    <h2 class="lab-title">${esc(l.n)} <span class="muted">(${esc(l.ab)})</span></h2><div class="lab-rng-big mono">${esc(l.rng)}${l.u && !l.rng.includes(l.u) ? " " + esc(l.u) : ""}</div>${rangeBar(l)}
    <p>${esc(l.what)}</p><div class="grid g2"><div class="lab-half lo"><b>▼ If low</b><span class="small">${esc(l.low[0] || "Rarely a concern")}</span></div><div class="lab-half hi"><b>▲ If high</b><span class="small">${esc(l.high[0] || "Rarely a concern")}</span></div></div>
    <div class="lq-callout small"><b>Remember it:</b> ${esc(l.mem)}</div></div>
   <details class="card" open><summary><b>What is it?</b></summary><p class="small" style="margin-top:8px">${esc(l.what)}</p>${l.why ? `<div class="lab-why small"><b>Why it matters physiologically:</b> ${esc(l.why)}</div>` : ""}</details>
   <details class="card" open><summary><b>What is normal?</b></summary><div class="stack" style="margin-top:8px"><div class="small"><b>${esc(l.rng)}</b> — ${esc(LAB_KIND[l.kind])}.</div>${l.diff ? `<div class="lab-diff small"><b>Sources differ:</b> ${esc(l.diff)}</div>` : ""}${l.crit ? `<div class="small muted">${esc(l.crit)}</div>` : ""}
    <div class="tbl" tabindex="0" role="region" aria-label="Sources for ${esc(l.n)}"><table><thead><tr><th scope="col">Source</th><th scope="col">Where</th><th scope="col">What it says</th></tr></thead><tbody>${l.src.map(([k, loc, v]) => `<tr><th scope="row" class="xs">${esc(k === "REF" ? "Current reference (not course text)" : LAB_SRC[k] || k)}</th><td class="xs">${esc(loc)}</td><td class="xs">${esc(v)}</td></tr>`).join("")}</tbody></table></div></div></details>
   <div class="grid g2"><details class="card lab-sec lo" open><summary><b>▼ What if it is LOW?</b></summary><div class="label" style="margin-top:8px">Common causes</div>${list(l.low)}<div class="label">Possible findings</div>${list(l.lowS)}${medsDn.length ? `<div class="label">Medications that can lower it</div><div class="row">${medsDn.map(labDrug).join("")}</div>` : ""}</details>
    <details class="card lab-sec hi" open><summary><b>▲ What if it is HIGH?</b></summary><div class="label" style="margin-top:8px">Common causes</div>${list(l.high)}<div class="label">Possible findings</div>${list(l.highS)}${medsUp.length ? `<div class="label">Medications that can raise it</div><div class="row">${medsUp.map(labDrug).join("")}</div>` : ""}</details></div>
   <details class="card" open><summary><b>Which medications affect it?</b></summary><div class="lab-conn" style="margin-top:8px">${medsDn.map(x => `<a class="lab-node lo" href="#library/${x}">▼ ${esc(DRUG[x].g.split(" (")[0])}</a>`).join("")}<span class="lab-node mid">${esc(l.ab)}</span>${medsUp.map(x => `<a class="lab-node hi" href="#library/${x}">▲ ${esc(DRUG[x].g.split(" (")[0])}</a>`).join("")}</div>${!medsUp.length && !medsDn.length ? `<p class="small muted">No direct medication effects listed for this test.</p>` : `<p class="xs muted">▼ = can lower the result · ▲ = can raise it (including intended effects such as warfarin raising the INR). Tap a drug to open its card.</p>`}</details>
   <details class="card" open><summary><b>What should the nurse do?</b></summary>${list(l.nurse)}<p class="xs muted">Within LVN scope: assess, monitor, hold per order/parameters, report promptly and collaborate with the prescriber and pharmacist. Facility policy sets critical-value cutoffs.</p></details>
   <details class="card"><summary><b>HESI exam connection</b></summary><div class="stack" style="margin-top:8px"><div class="lab-scen small">${esc(l.scen)}</div><button class="btn sm" data-reveal>Show the safest answer</button><div class="lab-ans small" hidden>${esc(l.scenA)}</div>${qs.length ? `<button class="btn sm primary" data-cq>Practice ${qs.length} question${qs.length > 1 ? "s" : ""} on this lab</button><div id="lcq"></div>` : ""}</div></details>
   <div class="card lab-mem"><b>Remember it</b><span>${esc(l.mem)}</span></div></article>`;
  z.onclick = e => {
    if (e.target.closest("[data-reveal]")) { $(".lab-ans", z).hidden = false; e.target.closest("[data-reveal]").remove(); }
    if (e.target.closest("[data-cq]")) Quiz($("#lcq", z), { items: shuffle(qs), mode: "tutor", conf: true, title: `${l.n} practice`, again: () => route() });
  };
}

/* ---- high vs low (Phase 5) ---- */
const HL_LABS = ["k", "na", "ca", "mg", "fglu", "hgb", "plt", "cr", "ph", "tsh", "inr", "lith"];
function labHL(z, sub) {
  if (sub && LAB[sub]) LV.hl = sub;
  const l = LAB[LV.hl] || LAB.k, C = LAB_CAT[l.cat];
  const col = (side) => { const lo = side === "lo"; const meds = (lo ? l.drugsDown : l.drugsUp).filter(x => DRUG[x]); return `<div class="lab-hlcol ${side}"><h3>${lo ? "▼ LOW" : "▲ HIGH"} ${esc(l.ab)}</h3><div class="label">Possible findings</div><ul class="small">${(lo ? l.lowS : l.highS).map(x => `<li>${esc(x)}</li>`).join("") || "<li>Usually few symptoms</li>"}</ul><div class="label">Common causes</div><ul class="small">${(lo ? l.low : l.high).map(x => `<li>${esc(x)}</li>`).join("")}</ul>${meds.length ? `<div class="label">Medication links</div><div class="row">${meds.map(labDrug).join("")}</div>` : ""}</div>`; };
  const q = LAB_Q.find(x => x.labId === l.id && !x.caseId && x.fmt === "mc") || LAB_Q.find(x => x.labId === l.id);
  z.innerHTML = `<div class="row lab-catchips" role="group" aria-label="Choose a lab">${HL_LABS.map(k => `<a class="chip ${k === l.id ? "on" : ""}" href="#labs/hl/${k}">${esc(LAB[k].ab)}</a>`).join("")}</div>
   <div class="card stack" style="--cc:${C.c}"><div class="row between"><h2 class="h3">${esc(l.n)}</h2><a class="btn sm" href="#labs/card/${l.id}">Full card</a></div><div class="mono small">${esc(l.rng)}</div>${rangeBar(l)}
    ${l.why ? `<div class="lab-why small"><b>Why:</b> ${esc(l.why)}</div>` : `<div class="lab-why small">${esc(l.what)}</div>`}
    <div class="lab-hl">${col("lo")}${col("hi")}</div></div>
   <div class="card stack"><div class="label">Clinical scenario — what do you assess or report first?</div><div id="hlq"></div></div>`;
  if (q) Quiz($("#hlq", z), { items: [q], mode: "tutor", conf: true, title: `${l.ab} scenario`, again: () => route() });
}

/* ---- meds & labs (Phase 6) ---- */
function labMedPanel(id, full) {
  const P = DRUG_LABS[id]; if (!P) return "";
  const dir = lid => { const l = LAB[lid]; return l && l.drugsUp.includes(id) ? "hi" : l && l.drugsDown.includes(id) ? "lo" : "mon"; };
  return `<div class="lab-medpanel"><div class="lab-conn">${full ? `<span class="lab-node mid">${esc((DRUG[id] || { g: id }).g.split(" (")[0])}</span>` : ""}${P.labs.filter(x => LAB[x]).map(x => { const d = dir(x); return `<a class="lab-node ${d}" href="#labs/card/${x}">${d === "hi" ? "▲ " : d === "lo" ? "▼ " : "◎ "}${esc(LAB[x].ab)}</a>`; }).join("")}</div>
   <dl class="lab-dl small"><dt>Required lab monitoring</dt><dd>${esc(P.req)}</dd><dt>Expected changes</dt><dd>${esc(P.exp)}</dd><dt>Dangerous findings</dt><dd>${esc(P.dang)}</dd><dt>Patient teaching</dt><dd>${esc(P.teach)}</dd></dl><p class="xs muted">▲ can raise · ▼ can lower · ◎ monitored. Monitoring frequency follows the order, protocol and pharmacy guidance.</p></div>`;
}
function labMeds(z, sub) {
  const ids = Object.keys(DRUG_LABS).filter(id => DRUG[id]);
  if (sub && DRUG_LABS[sub]) LV.med = sub;
  const sel = LV.med && DRUG_LABS[LV.med] ? LV.med : null;
  z.innerHTML = `${sel ? `<div class="card stack"><div class="row between"><h2 class="h3">${esc(DRUG[sel].g)}</h2><a class="btn sm" href="#library/${sel}">Open med card</a></div>${labMedPanel(sel, true)}</div>` : ""}
   <div class="card stack"><div class="label">Medications with lab monitoring (${ids.length})</div><input class="input" id="lmq" type="search" placeholder="Filter medications" aria-label="Filter medications"><div class="lab-medgrid" id="lmg"></div></div>`;
  const draw = q => { q = (q || "").toLowerCase(); $("#lmg", z).innerHTML = ids.filter(id => !q || (DRUG[id].g + " " + DRUG_LABS[id].labs.map(x => LAB[x] ? LAB[x].n : "").join(" ")).toLowerCase().includes(q)).map(id => `<a class="lab-medrow ${id === sel ? "on" : ""}" href="#labs/meds/${id}"><b>${esc(DRUG[id].g.split(" (")[0])}</b><span class="xs">${DRUG_LABS[id].labs.filter(x => LAB[x]).map(x => esc(LAB[x].ab)).join(" · ")}</span></a>`).join(""); };
  draw(""); $("#lmq", z).oninput = e => draw(e.target.value);
}

/* ---- critical challenge (Phase 7) ---- */
const LAB_LEVELS = ["Beginner", "Intermediate", "Advanced", "HESI Expert"];
function labCrit(z) {
  const standalone = LAB_ALLQ().filter(q => !q.caseId);
  z.innerHTML = `<div class="card stack"><div class="label">How it works</div><p class="small">Each case asks the same six questions a HESI item writer tests: <b>1</b> which result is abnormal · <b>2</b> what explains it · <b>3</b> which medication is involved · <b>4</b> which assessment matters most · <b>5</b> the priority action · <b>6</b> how you know it worked.</p></div>
   ${LAB_LEVELS.map(lv => { const cs = LAB_CASES.filter(c => c.level === lv), n = standalone.filter(q => labLevel(q) === lv).length; return `<div class="stack"><div class="label">${esc(lv)}</div><div class="grid g2">${cs.map(c => { const done = LAB_Q.filter(q => q.caseId === c.id && S.qs[q.id]).length; return `<a class="ins-card" href="#labs/case/${c.id}"><b>${esc(c.title)}</b><span class="xs muted">${esc(c.scen.pt)} · ${done}/6 steps answered</span></a>`; }).join("")}<button class="ins-card" data-lvl="${esc(lv)}"><b>${esc(lv)} mixed drill</b><span class="xs muted">${n} items${lv === "Beginner" ? " · includes flag-the-value drills judged against the printed interval" : ""}</span></button></div></div>`; }).join("")}
   <div id="lcz"></div>`;
  z.onclick = e => { const b = e.target.closest("[data-lvl]"); if (!b) return; const pool = standalone.filter(q => labLevel(q) === b.dataset.lvl); Quiz($("#lcz", z), { items: labPick(Math.min(8, pool.length), pool), mode: "tutor", conf: true, title: `${b.dataset.lvl} drill`, again: () => route() }); $("#lcz", z).scrollIntoView({ block: "start" }); };
}
function labCase(z, id) {
  const c = LAB_CASES.find(x => x.id === id); if (!c) { z.innerHTML = `<div class="empty">Case not found. <a href="#labs/crit">Back</a></div>`; return; }
  const steps = LAB_Q.filter(q => q.caseId === c.id).sort((a, b) => a.step - b.step), tr = LAB_TRENDS[c.id];
  z.innerHTML = `<div class="card stack"><div class="row between"><div><span class="label">${esc(c.level)} case</span><h2 class="h3">${esc(c.title)}</h2></div><a class="btn sm" href="#labs/crit">All cases</a></div>${marHTML(c.scen)}${tr ? trendSVG(...tr) : ""}
   <div class="phase" role="group" aria-label="Case steps">${["Abnormal", "Explain", "Medication", "Assess", "Act", "Evaluate"].map((s, i) => `<span class="${i === 0 ? "on" : ""}">${i + 1} ${s}</span>`).join("")}</div><button class="btn primary" data-go>Start the case</button></div><div id="lcs"></div>`;
  z.onclick = e => { if (!e.target.closest("[data-go]")) return; e.target.closest("[data-go]").remove(); Quiz($("#lcs", z), { items: steps, mode: "tutor", conf: true, title: c.title, again: () => route() }); };
}

/* ---- flashcards (Phase 9) ---- */
const LAB_FC_X = [
  { id: "x-k", cat: "lytes", lab: "k", v: [["What is the common adult teaching range for potassium?", "3.5–5.0 mEq/L"], ["A report shows K⁺ 5.6 mEq/L with a reference of 3.5–5.0. Low, normal or high — and name one ECG sign to watch for.", "High; peaked T waves (also wide QRS, bradycardia)"]], x: "Renal master pp. 7–8; deck p. 8 flags hyperkalemia > 5.0 with ACE inhibitors." },
  { id: "x-hypok", cat: "lytes", lab: "k", v: [["Name three causes of hypokalemia.", "Loop/thiazide diuretics; vomiting, diarrhea or NG suction; insulin or albuterol shifting K⁺ into cells (also steroids, low Mg²⁺)"], ["A client on furosemide has leg cramps and U waves. Which lab do you check, and why?", "Potassium — loop diuretics waste K⁺; cramps and U waves suggest hypokalemia"]], x: "Low Mg²⁺ keeps K⁺ from correcting." },
  { id: "x-ksp", cat: "lytes", lab: "k", v: [["Which diuretic increases potassium?", "Spironolactone (potassium-sparing; also eplerenone, triamterene, amiloride)"], ["Which diuretic plus which salt substitute is a dangerous potassium combination?", "Spironolactone (or an ACE inhibitor/ARB) with a KCl salt substitute"]], x: "Potassium-sparing diuretics block aldosterone or sodium channels in the distal tubule." },
  { id: "x-warf", cat: "coag", lab: "inr", v: [["What laboratory test monitors warfarin?", "PT/INR — goal usually 2–3 (2.5–3.5 mechanical valves)"], ["A client on warfarin for AF has INR 1.3. What does that mean?", "Below the usual 2–3 goal — subtherapeutic, clot risk; report"]], x: "Normal INR (~1) is not the goal on warfarin; antidote vitamin K." },
  { id: "x-hep", cat: "coag", lab: "aptt", v: [["What lab monitoring is used for therapeutic IV unfractionated heparin?", "aPTT (≈ 1.5–2.5 × control per protocol) or anti-Xa; plus platelets and Hgb"], ["When and where is a heparin aPTT drawn?", "About 4–6 h after starting/changing the rate, from the arm without the infusion"]], x: "Antidote protamine; watch platelets for HIT." },
  { id: "x-digtox", cat: "tdm", lab: "dig", v: [["What findings suggest digoxin toxicity?", "Anorexia, nausea/vomiting, blurred or yellow-green vision/halos, bradycardia or new dysrhythmias"], ["A client on digoxin says lights have halos and food tastes bad. What do you do?", "Hold digoxin, check apical pulse, report; expect K⁺ and digoxin level"]], x: "Toxicity can occur inside 0.5–2.0 ng/mL when K⁺ is low." },
  { id: "x-diglyte", cat: "tdm", lab: "dig", v: [["Which electrolyte abnormality increases digoxin toxicity risk?", "Hypokalemia (also hypomagnesemia and hypercalcemia)"], ["Furosemide + digoxin: which lab must you check before giving both?", "Potassium (and magnesium)"]], x: "Low K⁺ lets more digoxin bind to the Na/K pump." },
  { id: "x-levo", cat: "endo", lab: "tsh", v: [["What findings suggest excessive levothyroxine replacement?", "Tachycardia/palpitations, insomnia, nervousness, heat intolerance, weight loss; LOW TSH"], ["TSH 0.05 mIU/L on levothyroxine — too much or too little?", "Too much (over-replacement) — TSH falls when thyroid hormone is high"]], x: "Deck p. 58. Recheck TSH ~6–8 weeks after a dose change." },
  { id: "x-mgtox", cat: "lytes", lab: "mg", v: [["Name the first signs of magnesium toxicity during magnesium sulfate.", "Loss of deep tendon reflexes, then respiratory depression (RR < 12), hypotension; low urine output raises the level"], ["What is the antidote for magnesium toxicity?", "Calcium gluconate IV"]], x: "Maternal packet: calcium gluconate 10% IV for toxicity." },
  { id: "x-hit", cat: "coag", lab: "plt", v: [["What platelet pattern suggests heparin-induced thrombocytopenia?", "A fall of > 50% from baseline, usually 5–10 days after starting heparin, often with new clots"], ["In HIT, is enoxaparin a safe switch?", "No — LMWH cross-reacts; a non-heparin anticoagulant is used"]], x: "HIT causes clots, not just bleeding." },
  { id: "x-li", cat: "tdm", lab: "lith", v: [["Lithium therapeutic range (deck) and toxic level?", "0.6–1.2 mEq/L; toxicity > 1.5 mEq/L"], ["Name two drugs that raise lithium levels.", "NSAIDs and thiazides (also ACE inhibitors/ARBs)"]], x: "Psych packet lists 0.4–1.3 — check the range your program uses." },
  { id: "x-gent", cat: "tdm", lab: "gent", v: [["Gentamicin course targets (deck p. 51)?", "Peak 5–10 mcg/mL, trough < 2 mcg/mL (protocol-specific in practice)"], ["Name the two major gentamicin toxicities and what you assess.", "Nephrotoxicity (creatinine, BUN, urine output) and ototoxicity (tinnitus, hearing, balance)"]], x: "Trough is drawn just before a dose." },
  { id: "x-rome", cat: "abg", lab: "ph", v: [["What does ROME stand for in ABG interpretation?", "Respiratory Opposite (pH and PaCO₂ move opposite), Metabolic Equal (pH and HCO₃ move the same way)"], ["pH 7.30, PaCO₂ 52, HCO₃ 25 — interpret.", "Respiratory acidosis, uncompensated"]], x: "Read pH first." },
  { id: "x-15", cat: "endo", lab: "fglu", v: [["What is the Rule of 15 for hypoglycemia?", "15 g fast carbohydrate, recheck in 15 minutes, repeat until ≥ 70 mg/dL, then a snack/meal"], ["Glucose 52, client unconscious — oral juice or glucagon?", "Glucagon (or IV dextrose) — nothing by mouth"]], x: "Hypoglycemia < 70 mg/dL." },
  { id: "x-anc", cat: "cbc", lab: "anc", v: [["How do you calculate the ANC?", "WBC × (% segs + % bands)"], ["WBC 2,000 with 20% segs and 5% bands — ANC?", "500/mm³"]], x: "Severe neutropenia < 500." },
  { id: "x-doac", cat: "coag", lab: "inr", v: [["Is PT/INR used to adjust apixaban or dabigatran?", "No — DOACs aren't dosed by INR; kidney function and bleeding are monitored"], ["Which anticoagulant is mainly cleared by the kidneys and needs creatinine checks: dabigatran or warfarin?", "Dabigatran"]], x: "Reversal: idarucizumab (dabigatran), andexanet alfa (apixaban/rivaroxaban) — verify current agents." },
  { id: "x-met", cat: "renal", lab: "egfr", v: [["Below what eGFR is metformin contraindicated?", "< 30 mL/min/1.73 m²"], ["Why is metformin held around iodinated contrast in reduced kidney function?", "Contrast can worsen kidney function → metformin accumulates → lactic acidosis risk"]], x: "Starting metformin is not recommended at eGFR 30–45." },
  { id: "x-ca", cat: "lytes", lab: "ca", v: [["Name two signs of hypocalcemia.", "Chvostek sign, Trousseau sign (also perioral tingling, tetany, laryngospasm, seizures)"], ["Which surgery puts a client at risk of sudden low calcium?", "Thyroidectomy (parathyroid injury)"]], x: "Treatment: IV calcium gluconate per order." },
  { id: "x-uo", cat: "renal", lab: "uo", v: [["What urine output meets an adult AKI criterion?", "< 0.5 mL/kg/h for ≥ 6 hours"], ["70-kg client: what hourly output equals 0.5 mL/kg/h?", "35 mL/h"]], x: "Renal master p. 7." },
  { id: "x-bnp", cat: "cardiac", lab: "bnp", v: [["What BNP value suggests heart failure (course)?", "> 100 pg/mL (NT-proBNP > 300)"], ["BNP falls from 1,200 to 600 after diuresis — what does it show?", "Improving heart failure / effective treatment"]], x: "CV packet." },
  { id: "x-trop", cat: "cardiac", lab: "trop", v: [["When does troponin start to rise after MI (course)?", "Within about 3 hours; peaks ~12 h; detectable up to 2 weeks"], ["Does one normal early troponin rule out MI?", "No — serial levels are needed"]], x: "CV packet: troponin I best indicator." },
  { id: "x-siadh", cat: "cardiac", lab: "uosm", v: [["SIADH vs DI: which has low serum sodium and concentrated urine?", "SIADH"], ["Lithium can cause which water disorder?", "Nephrogenic diabetes insipidus (dilute urine, thirst)"]], x: "SIADH soaks up water; DI drains it." },
  { id: "x-co", cat: "abg", lab: "sao2", v: [["Why can't pulse oximetry be trusted in carbon monoxide poisoning?", "It can't distinguish carboxyhemoglobin from oxyhemoglobin — reads falsely normal"], ["Treatment for suspected CO poisoning?", "100% oxygen per order; carboxyhemoglobin level"]], x: "Integumentary (burns) packet." },
  { id: "x-vanc", cat: "tdm", lab: "vanc", v: [["How long should IV vancomycin infuse, and why?", "At least 60 minutes — faster causes vancomycin infusion reaction (flushing, itching, hypotension)"], ["Which lab is the main safety check on IV vancomycin?", "Creatinine (with urine output) — plus levels per pharmacy protocol"]], x: "AUC-guided dosing is current practice." },
  { id: "x-phen", cat: "tdm", lab: "phen", v: [["Phenytoin therapeutic range?", "10–20 mcg/mL (total)"], ["Why can phenytoin be toxic with a 'normal' total level?", "Low albumin increases the free (active) drug"]], x: "First toxicity sign often nystagmus." }
];
function labFCAll() {
  if (labFCAll.c) return labFCAll.c;
  const gen = [];
  LABS.forEach(l => {
    gen.push({ id: "r-" + l.id, cat: l.cat, lab: l.id, top: l.top, v: [[`What is the reference for ${l.n} (${l.ab})?`, `${l.rng} — ${LAB_KIND[l.kind]}`], [`Fill in the blank: ${l.ab} = ____`, l.rng]], x: l.diff || (l.src[0] ? `${l.src[0][0] === "REF" ? "Current reference" : LAB_SRC[l.src[0][0]]}: ${l.src[0][2]}` : "") });
    if (l.low.length && l.lowS.length) gen.push({ id: "l-" + l.id, cat: l.cat, lab: l.id, top: l.top, v: [[`Name two causes of LOW ${l.n}.`, l.low.slice(0, 3).join("; ")], [`What findings might a client with LOW ${l.n} show?`, l.lowS.slice(0, 3).join("; ")]], x: l.nurse[0] || "" });
    if (l.high.length && l.highS.length) gen.push({ id: "h-" + l.id, cat: l.cat, lab: l.id, top: l.top, v: [[`Name two causes of HIGH ${l.n}.`, l.high.slice(0, 3).join("; ")], [`What findings might a client with HIGH ${l.n} show?`, l.highS.slice(0, 3).join("; ")]], x: l.nurse[1] || l.nurse[0] || "" });
  });
  return (labFCAll.c = [...LAB_FC_X.map(c => Object.assign({ top: true }, c)), ...gen]);
}
function labFCGrade(c, res, conf) {
  const st = labS(), r = st.fc[c.id] || { box: 0, c: 0, p: 0, w: 0, conf: { sure: 0, unsure: 0, guess: 0 }, v: 0, hist: [] }, now = Date.now();
  if (res === "got") { r.c++; r.box = conf === "guess" ? Math.max(1, r.box) : r.box + 1; } else if (res === "partial") { r.p++; r.box = Math.max(1, r.box); } else { r.w++; r.box = 0; r.v = (r.v + 1) % c.v.length; }
  r.conf[conf] = (r.conf[conf] || 0) + 1;
  r.due = now + (res === "miss" ? 10 * MIN : [1, 1, 3, 7, 14, 30][Math.min(5, r.box)] * DAY);
  r.hist.push([now, res, conf]); r.hist = r.hist.slice(-12); r.last = now; st.fc[c.id] = r; touch(); save();
  return r;
}
function labFC(z) {
  const all = labFCAll(), st = labS();
  const decks = [["due", "Due now"], ["top", "Top 20 + key concepts"], ["new", "New cards"], ...LAB_CATS.map(c => [c[0], c[1]])];
  const pickDeck = k => { const now = Date.now(); const L0 = k === "due" ? all.filter(c => st.fc[c.id] && st.fc[c.id].due <= now) : k === "top" ? all.filter(c => c.top) : k === "new" ? all.filter(c => !st.fc[c.id]) : all.filter(c => c.cat === k); return shuffle(L0).sort((a, b) => ((st.fc[a.id] || {}).box || 0) - ((st.fc[b.id] || {}).box || 0)).slice(0, 20); };
  const counts = Object.fromEntries(decks.map(([k]) => [k, k === "due" ? labDueFC().length : pickDeck(k).length]));
  const mastered = all.filter(c => (st.fc[c.id] || {}).box >= 3).length;
  z.innerHTML = `<div class="card stack"><div class="row between"><div class="label">Lab flashcards · ${all.length} cards · ${mastered} at box 3+</div><span class="xs muted">Type your answer, rate your confidence, then reveal. Missed cards come back with a different example.</span></div>
   <div class="row lab-catchips">${decks.map(([k, n]) => `<button class="chip" data-deck="${k}">${esc(n)} <span class="muted">${counts[k]}${k !== "due" && counts[k] === 20 ? "+" : ""}</span></button>`).join("")}</div></div><div id="lfz"></div>`;
  z.onclick = e => { const b = e.target.closest("[data-deck]"); if (!b) return; const q = pickDeck(b.dataset.deck); if (!q.length) { $("#lfz", z).innerHTML = `<div class="empty">Nothing in this deck right now.</div>`; return; } labFCRun($("#lfz", z), q); };
}
function labFCRun(box, queue) {
  let i = 0, conf = null, shown = false; const tally = { got: 0, partial: 0, miss: 0 }, requeued = new Set();
  const render = () => {
    if (i >= queue.length) { box.innerHTML = `<div class="card stack"><div class="label">Deck done</div><div class="big"><b>${tally.got}</b> <span class="small muted">got it · ${tally.partial} partly · ${tally.miss} missed</span></div><p class="small muted">Missed cards are due again in about 10 minutes with a different example. Graded cards move through review boxes (1 → 3 → 7 → 14 → 30 days).</p><div class="row"><button class="btn" data-again>Pick another deck</button></div></div>`; box.querySelector("[data-again]").onclick = () => route(); return; }
    const c = queue[i], r = labS().fc[c.id], [p, a] = c.v[(r && r.v) || 0], l = LAB[c.lab];
    box.innerHTML = `<div class="card stack lab-fc" style="--cc:${(LAB_CAT[c.cat] || {}).c}"><div class="row between"><span class="label">${esc(l ? l.n : "")} · card ${i + 1} of ${queue.length}</span><span class="xs muted">${r ? `box ${r.box} · ✓${r.c} ~${r.p} ✗${r.w}` : "new"}</span></div>
     <div class="lab-fc-q">${esc(p)}</div>
     ${shown ? `<div class="lab-fc-a"><b>Answer:</b> ${esc(a)}</div>${c.x ? `<div class="small muted">${esc(c.x)}</div>` : ""}${l ? `<a class="small" href="#labs/card/${l.id}">Open the ${esc(l.ab)} card</a>` : ""}
       <div class="row"><button class="btn" data-g="miss">✗ Missed</button><button class="btn" data-g="partial">~ Partly</button><button class="btn primary" data-g="got">✓ Got it</button></div>`
      : `<label class="small" for="lfa">Your answer (required before revealing)</label><textarea class="input" id="lfa" rows="2" placeholder="Type what you remember…"></textarea>
       <div class="conf"><span class="label">How sure are you?</span>${["sure", "unsure", "guess"].map(k => `<button class="btn sm ${conf === k ? "primary" : ""}" data-cf="${k}" aria-pressed="${conf === k}">${{ sure: "Sure", unsure: "Unsure", guess: "Guessing" }[k]}</button>`).join("")}</div>
       <button class="btn primary" data-show disabled>Reveal answer</button><p class="xs muted" id="lfh">Type at least a few letters and pick a confidence level to reveal.</p>`}</div>`;
    const ta = $("#lfa", box), sb = $("[data-show]", box);
    const upd = () => { if (sb) sb.disabled = !(ta && ta.value.trim().length >= 2 && conf); };
    if (ta) { ta.oninput = upd; ta.focus(); } upd();
    box.onclick = e => {
      const cf = e.target.closest("[data-cf]"); if (cf) { conf = cf.dataset.cf; $$("[data-cf]", box).forEach(x => { x.classList.toggle("primary", x === cf); x.setAttribute("aria-pressed", x === cf); }); upd(); return; }
      if (e.target.closest("[data-show]") && !e.target.closest("[data-show]").disabled) { box.dataset.typed = ta.value; shown = true; render(); return; }
      const g = e.target.closest("[data-g]"); if (g) { const res = g.dataset.g; labFCGrade(c, res, conf); tally[res]++; if (res === "miss" && !requeued.has(c.id)) { requeued.add(c.id); queue.push(c); } i++; conf = null; shown = false; render(); }
    };
  };
  render(); box.scrollIntoView({ block: "start" });
}

/* ---- LAB HESI exam (Phase 8) ---- */
function labExam(z) {
  const R = S.resume && S.resume.key === "labexam" ? S.resume : null;
  z.innerHTML = `<div class="card stack"><div class="label">LAB HESI-style exam</div><p class="small">Original, difficult items: single best answer (often two plausible choices), select-all, prioritization, lab-based calculations, unfolding case steps and NGN-style bow-tie/matrix items. Exam mode: no feedback until the end; timer runs. Rationales name the cue, the lab that changes the priority, the drug link and the improvement outcome.</p>
   <div class="row">${[10, 20, 30, 50].map(n => `<button class="btn ${n === 20 ? "primary" : ""}" data-ln="${n}">${n} questions</button>`).join("")}${R ? `<button class="btn" data-lres>Resume (${R.i + 1}/${R.n})</button>` : ""}</div>
   <p class="xs muted">Pool: ${LAB_Q.length} written items (${LAB_Q.filter(q => q.caseId).length} from 6 unfolding cases) + ${LAB_VAR.length} generated variants (flag-the-value, urine-output and ANC calculations). Weighted toward cardiovascular, endocrine, renal, electrolytes, anticoagulants and drug levels (your ATI weak areas). Not actual HESI items; not on Elsevier's scale.</p></div><div id="lez"></div>`;
  const done = (res) => { const st = labS(); st.exams.push({ t: Date.now(), n: res.n, score: res.score }); st.exams = st.exams.slice(-30); save(); };
  z.onclick = e => {
    const b = e.target.closest("[data-ln]");
    if (b) { const n = +b.dataset.ln, items = labPick(n, LAB_ALLQ().filter(q => !q.variant || Math.random() < 0.25)); Quiz($("#lez", z), { items, mode: "exam", title: `LAB HESI exam (${n})`, resumeKey: "labexam", onDone: r => { done(r); }, again: () => route() }); $("#lez", z).scrollIntoView({ block: "start" }); }
    if (e.target.closest("[data-lres]")) Quiz($("#lez", z), { resumeState: R, mode: "exam", title: R.title, resumeKey: "labexam", onDone: r => { done(r); }, again: () => route() });
  };
}

/* ---- quick-glance sheet (Phase 10) ---- */
function labSheet(z) {
  const draw = () => {
    const top = new Set(LAB_TOP20);
    $("#lsh", z).innerHTML = LAB_CATS.map(([k, n, c]) => { const ls = LABS.filter(l => l.cat === k && (!LV.sheetTop || top.has(l.id))); return ls.length ? `<section class="lab-sheet-sec" style="--cc:${c}"><h3>${esc(n)}</h3>${ls.map(l => `<div class="lab-sheet-row"><span class="nm"><b>${esc(l.ab)}</b> <span class="xs muted">${esc(l.n)}</span>${l.kind !== "T" || l.diff ? ` <span class="chip xs" title="${esc(LAB_KIND[l.kind])}">${l.kind === "D" ? "drug target" : l.kind === "G" ? "goal" : l.kind === "L" ? "lab-specific" : "varies"}</span>` : ""}</span><button class="rg mono ${LV.sheetHide ? "hid" : ""}" data-rv aria-label="${LV.sheetHide ? "Reveal value for " + esc(l.n) : esc(l.rng)}">${esc(l.rng)}</button>${top.has(l.id) ? `<span class="hl xs"><span class="lab-lo">▼</span> ${esc(l.lowS[0] || l.low[0] || "—")} · <span class="lab-hi">▲</span> ${esc(l.highS[0] || l.high[0] || "—")}</span>` : ""}</div>`).join("")}</section>` : ""; }).join("");
  };
  z.innerHTML = `<div class="card stack no-print-pad"><div class="row between"><div class="label">Quick-glance lab sheet</div><div class="row no-print"><label class="small"><input type="checkbox" id="lstop" ${LV.sheetTop ? "checked" : ""}> Top 20 for Pharm HESI</label><label class="small"><input type="checkbox" id="lshide" ${LV.sheetHide ? "checked" : ""}> Hide values (tap to reveal)</label><button class="btn sm" id="lsprint">Print</button></div></div>
   <p class="xs muted">Common adult teaching ranges. Chips mark values that are drug targets, patient goals, lab-specific or that differ between your sources. Use the reporting lab's interval at work.</p><div class="lab-sheet" id="lsh"></div></div>`;
  draw();
  $("#lstop", z).onchange = e => { LV.sheetTop = e.target.checked; draw(); };
  $("#lshide", z).onchange = e => { LV.sheetHide = e.target.checked; draw(); };
  $("#lsprint", z).onclick = () => window.print();
  z.onclick = e => { const b = e.target.closest("[data-rv]"); if (b && b.classList.contains("hid")) { b.classList.remove("hid"); b.setAttribute("aria-label", b.textContent); } };
}

/* ---- ABG interpreter (deterministic) ---- */
function abgInterp(ph, co2, hco3, R) {
  R = R || { ph: [7.35, 7.45], co2: [35, 45], hco3: [22, 26] };
  const st = [], acid = ph < R.ph[0], alk = ph > R.ph[1];
  const co2A = co2 > R.co2[1], co2B = co2 < R.co2[0], hA = hco3 < R.hco3[0], hB = hco3 > R.hco3[1];
  st.push(`pH ${ph}: ${acid ? "below " + R.ph[0] + " → acidosis" : alk ? "above " + R.ph[1] + " → alkalosis" : "within " + R.ph[0] + "–" + R.ph[1]}`);
  st.push(`PaCO₂ ${co2}: ${co2A ? "high (acid side)" : co2B ? "low (base side)" : "normal"} · HCO₃ ${hco3}: ${hA ? "low (acid side)" : hB ? "high (base side)" : "normal"}`);
  let primary = null, comp = null, res;
  if (acid || alk) {
    const resp = acid ? co2A : co2B, met = acid ? hA : hB;
    if (resp && met) { res = `Mixed (combined) respiratory and metabolic ${acid ? "acidosis" : "alkalosis"}`; st.push("Both PaCO₂ and HCO₃ match the pH → combined disorder"); }
    else if (resp) { primary = "Respiratory " + (acid ? "acidosis" : "alkalosis"); const c = acid ? hB : hA; comp = c ? "partially compensated" : "uncompensated"; st.push(`PaCO₂ moves OPPOSITE to pH → respiratory. HCO₃ ${c ? "is moving to compensate" : "is normal (no compensation yet)"}`); }
    else if (met) { primary = "Metabolic " + (acid ? "acidosis" : "alkalosis"); const c = acid ? co2B : co2A; comp = c ? "partially compensated" : "uncompensated"; st.push(`HCO₃ moves the SAME way as pH → metabolic. PaCO₂ ${c ? "is moving to compensate" : "is normal (no compensation yet)"}`); }
    else { res = "pH is abnormal but neither PaCO₂ nor HCO₃ explains it — recheck the values"; }
    if (primary) res = `${primary}, ${comp}`;
  } else {
    if (!co2A && !co2B && !hA && !hB) res = "Normal ABG";
    else if (co2A && hB) { res = ph < 7.40 ? "Respiratory acidosis, fully compensated" : ph > 7.40 ? "Metabolic alkalosis, fully compensated" : "Fully compensated — pH 7.40 exactly; use the history to name the primary problem"; st.push("pH normal but both values abnormal in opposite acid/base directions → full compensation. pH on the acid side (< 7.40) or base side (> 7.40) shows the primary problem."); }
    else if (co2B && hA) { res = ph < 7.40 ? "Metabolic acidosis, fully compensated" : ph > 7.40 ? "Respiratory alkalosis, fully compensated" : "Fully compensated — pH 7.40 exactly; use the history to name the primary problem"; st.push("pH normal but both values abnormal → full compensation; the side of 7.40 points to the primary problem."); }
    else res = "pH is normal with only one abnormal value — possible mixed disorder or error; interpret with the clinical picture";
  }
  st.push("Result: " + res);
  return { res, steps: st };
}
const ABG_EX = [["Opioid overdose", 7.28, 58, 25], ["Vomiting", 7.52, 47, 35], ["DKA", 7.18, 24, 10], ["Panic attack", 7.52, 28, 24], ["Chronic COPD", 7.36, 60, 33], ["Diarrhea", 7.31, 40, 18], ["Normal", 7.40, 40, 24]];
function labABG(z) {
  z.innerHTML = `<div class="card stack"><div class="label">ABG step-by-step</div><p class="small">References used: pH 7.35–7.45 · PaCO₂ 35–45 mmHg · HCO₃ 22–26 mEq/L (renal master; Med-Surg/MSK slides list HCO₃ 21–28). Mnemonic: <b>ROME</b> — Respiratory Opposite, Metabolic Equal.</p>
   <div class="lab-abg-in"><label>pH <input class="input mono" id="ab1" inputmode="decimal" value="7.28"></label><label>PaCO₂ <input class="input mono" id="ab2" inputmode="decimal" value="58"></label><label>HCO₃ <input class="input mono" id="ab3" inputmode="decimal" value="25"></label><button class="btn primary" id="abgo">Interpret</button></div>
   <div class="row lab-catchips">${ABG_EX.map((x, i) => `<button class="chip" data-ex="${i}">${esc(x[0])}</button>`).join("")}</div>
   <ol class="lab-abg-steps" id="abs" aria-live="polite"></ol></div>
   <div class="card stack"><div class="label">Practice: interpret before you peek</div><div id="abp"></div><button class="btn" id="abnew">New ABG</button></div>`;
  const run = () => { const v = ["#ab1", "#ab2", "#ab3"].map(s => parseFloat($(s, z).value)); if (v.some(isNaN)) { $("#abs", z).innerHTML = `<li>Enter numbers for all three values.</li>`; return; } const r = abgInterp(...v); $("#abs", z).innerHTML = r.steps.map((s, i) => `<li class="${i === r.steps.length - 1 ? "fin" : ""}" style="animation-delay:${i * 120}ms">${esc(s)}</li>`).join(""); };
  run();
  $("#abgo", z).onclick = run;
  const prac = () => { const x = ABG_EX[rnd(ABG_EX.length)], r = abgInterp(x[1], x[2], x[3]); $("#abp", z).innerHTML = `<div class="mono">pH ${x[1]} · PaCO₂ ${x[2]} · HCO₃ ${x[3]}</div><details><summary class="small">Show the interpretation</summary><p class="small"><b>${esc(r.res)}</b> — e.g., ${esc(x[0].toLowerCase())}.</p></details>`; };
  prac(); $("#abnew", z).onclick = prac;
  z.onclick = e => { const b = e.target.closest("[data-ex]"); if (!b) return; const x = ABG_EX[+b.dataset.ex]; $("#ab1", z).value = x[1]; $("#ab2", z).value = x[2]; $("#ab3", z).value = x[3]; run(); };
}

/* ---- ATI remediation (Phase 11) ---- */
const LAB_FIX = [
  { k: "cvmon", t: "Cardiovascular medication monitoring", why: "Cardiovascular was your largest ATI point loss.", pts: ["Before a diuretic, ACE inhibitor/ARB or digoxin: check K⁺ (and Mg²⁺, creatinine)", "ACE-I + spironolactone + salt substitute = hyperkalemia stack", "Digoxin toxicity can happen inside the 'range' when K⁺ is low"], labs: ["k", "mg", "cr", "dig", "bnp"], f: q => ["k", "mg", "dig", "bnp", "cr"].includes(q.labId) },
  { k: "lyte", t: "Electrolytes and dysrhythmias", why: "Recognizing cues was 20% on ATI — electrolytes are cue-heavy.", pts: ["Low K⁺: U waves, ectopy · High K⁺: peaked T, wide QRS", "Low Mg²⁺ → torsades and K⁺ that won't correct", "Low Ca²⁺ → tetany, prolonged QT; high Ca²⁺ → short QT"], labs: ["k", "mg", "ca", "na"], f: q => q.cat === "lytes" },
  { k: "renal", t: "Kidney function and drug toxicity", why: "Renal topics were weaker on ATI.", pts: ["Creatinine trend > a single value; ≥ 0.3 rise in 48 h = AKI", "0.5 mL/kg/h × 6 h", "Renal-dose drugs: aminoglycosides, vancomycin, enoxaparin, dabigatran, metformin, lithium, digoxin"], labs: ["cr", "egfr", "uo", "bun"], f: q => q.cat === "renal" || q.labId === "gent" || q.labId === "vanc" },
  { k: "glu", t: "Blood glucose and insulin", why: "Endocrine was a weaker ATI area.", pts: ["Mealtime insulin needs a meal — NPO = hold and clarify", "Rule of 15", "DKA: K⁺ falls with insulin; protocols hold insulin if K⁺ < 3.3"], labs: ["fglu", "rglu", "a1c", "k"], f: q => q.cat === "endo" && ["fglu", "rglu", "a1c", "k", "ph"].includes(q.labId) || q.caseId === "cs4" },
  { k: "anticoag", t: "Anticoagulants", why: "High harm potential — always tested.", pts: ["UFH → aPTT/anti-Xa · warfarin → INR · LMWH → anti-Xa only in selected cases · DOACs → no INR dosing", "HIT: platelets ↓ > 50% day 5–10 with clots", "INR target depends on the indication"], labs: ["inr", "aptt", "antixa", "plt"], f: q => q.cat === "coag" || q.caseId === "cs3" },
  { k: "tdm", t: "Therapeutic drug levels", why: "Narrow-window drugs are favorite exam targets.", pts: ["Lithium 0.6–1.2 (deck); toxic > 1.5 — dehydration/NSAIDs/thiazides raise it", "Gentamicin trough before the dose; peak after", "Phenytoin + low albumin = hidden toxicity"], labs: ["lith", "dig", "phen", "gent", "vanc", "theo"], f: q => q.cat === "tdm" },
  { k: "abx", t: "Infection and antibiotic monitoring", why: "ATI Immunity points were missed.", pts: ["Neutropenic fever = emergency (ANC < 500)", "Vancomycin: ≥ 60 min infusion; creatinine", "Clozapine/antithyroid drugs: sore throat + fever → ANC"], labs: ["anc", "wbc", "vanc", "gent"], f: q => ["anc", "wbc", "vanc", "gent"].includes(q.labId) || q.caseId === "cs6" },
  { k: "danger", t: "Recognizing dangerous findings", why: "Recognize cues: 20% on ATI.", pts: ["Read the trend and the symptom together", "A normal ECG doesn't exclude dangerous K⁺", "Pulse oximetry can mislead (CO, poor perfusion)"], labs: ["k", "plt", "sao2", "trop"], f: q => q.cj === "recognize" && !q.variant },
  { k: "eval", t: "Evaluating whether treatment worked", why: "Evaluate outcomes: 0% on ATI — the biggest gap.", pts: ["Effectiveness ≠ safety: weight/lungs/BNP show diuretic effect; K⁺ is a safety check", "A1c = 3-month outcome; lactate falling = perfusion", "DKA resolves when the acidosis closes, not just glucose"], labs: ["bnp", "a1c", "lact", "co2"], f: q => q.cj === "evaluate" }
];
function labFix(z) {
  const B = typeof ATI_BASE !== "undefined" ? ATI_BASE : null;
  z.innerHTML = `<div class="card stack"><div class="label">Your ATI profile — diagnostic guidance, not a prediction</div>${B ? `<p class="small">Overall ${B.overall[0]}% · Clinical judgment 41.7% · Analysis 38.9% · Recognize cues 20% · Generate solutions 28.6% · Evaluate outcomes 0%. Weaker body systems: cardiovascular, endocrine, neurologic, renal.</p>` : ""}<p class="xs muted">These scores guide what to practice first. They don't guarantee which topics appear on your HESI.</p></div>
   <div class="grid g2">${LAB_FIX.map(F => { const pool = LAB_ALLQ().filter(F.f), tried = pool.filter(q => S.qs[q.id] && S.qs[q.id].first != null), ok = tried.filter(q => S.qs[q.id].first).length; return `<div class="card stack"><div class="row between"><b>${esc(F.t)}</b><span class="mono xs">${tried.length ? pct(ok, tried.length) + "%" : "—"} <span class="muted">n=${tried.length}</span></span></div><span class="xs muted">${esc(F.why)}</span><ul class="small">${F.pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul><div class="row">${F.labs.map(x => `<a class="chip" href="#labs/card/${x}">${esc(LAB[x].ab)}</a>`).join("")}</div><button class="btn sm primary" data-fix="${F.k}">Practice ${Math.min(6, pool.length)} items</button></div>`; }).join("")}</div><div id="lxz"></div>`;
  z.onclick = e => { const b = e.target.closest("[data-fix]"); if (!b) return; const F = LAB_FIX.find(x => x.k === b.dataset.fix), pool = LAB_ALLQ().filter(F.f); Quiz($("#lxz", z), { items: labPick(Math.min(6, pool.length), pool), mode: "tutor", conf: true, title: F.t, again: () => route() }); $("#lxz", z).scrollIntoView({ block: "start" }); };
}
