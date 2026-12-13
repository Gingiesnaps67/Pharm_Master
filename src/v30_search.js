/* ================= PHARM MASTER 3.0 — universal search =================
   One index over medication cards, class/compact entries, aliases, labs and study tools.
   Matching: exact → prefix → word-prefix → substring → sound-alike skeleton → typo distance (Damerau-Levenshtein),
   plus a lower-weight pass over indications, adverse effects, antidotes and monitoring text. */
const SX = { idx: null, q: "" };
const sxNorm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[®™]/g, "").replace(/[^a-z0-9+]+/g, " ").trim();
/* sound-alike skeleton: ph→f, y→i, ae/oe→e, c before e/i/y→s, other c/ck/q→k, z→s, x→ks, th→t, collapse doubles, drop h after consonants */
function sxSkel(s) {
  let t = sxNorm(s).replace(/\s+/g, "");
  t = t.replace(/ph/g, "f").replace(/th/g, "t").replace(/ae|oe/g, "e").replace(/y/g, "i").replace(/c(?=[eiy])/g, "s").replace(/ck|c|q/g, "k").replace(/z/g, "s").replace(/x/g, "ks").replace(/([bcdfgjklmnpqrstvwxz])h/g, "$1").replace(/(.)\1+/g, "$1");
  return t;
}
/* restricted Damerau-Levenshtein with an early exit once every cell exceeds max */
function sxDL(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const m = a.length, n = b.length; let p2 = null, p1 = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const c = [i]; let best = i;
    for (let j = 1; j <= n; j++) {
      let v = Math.min(p1[j] + 1, c[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
      c.push(v); if (v < best) best = v;
    }
    if (best > max) return max + 1;
    p2 = p1; p1 = c;
  }
  return p1[n];
}
const sxTol = n => n < 4 ? 0 : n < 6 ? 1 : n < 9 ? 2 : 3;
/* lab words people type */
const SX_LABWORDS = { kalemia: "k", natremia: "na", calcemia: "ca", magnesemia: "mg", glycemia: "glucose", phosphatemia: "phos", uricemia: "uric", thrombocytopenia: "plt", neutropenia: "wbc", leukopenia: "wbc", anemia: "hgb" };
const SX_TOOLS = [
  ["MED Math — dosage calculation", "#math", "math calc calculation dosage dimensional analysis drip rate gtt mL/hr weight based pediatric dose conversions", "math"],
  ["Insulin Learning Lab", "#insulin", "insulin onset peak duration mixing drawing up clear cloudy sliding scale correction hypoglycemia", "endo"],
  ["Lab Values Master Lab", "#labs", "labs lab values normal ranges critical values", "lab"],
  ["ABG interpretation (ROME)", "#labs/abg", "abg arterial blood gas acidosis alkalosis rome ph paco2 hco3 compensation", "lab"],
  ["Quick-glance lab sheet", "#labs/sheet", "lab sheet printable normal values cheat sheet", "lab"],
  ["Clinical Judgment Studio", "#cj", "clinical judgment ngn ncsbn case study recognize cues analyze prioritize hypotheses take action evaluate outcomes", "target"],
  ["Mechanism diagrams", "#cj/diagrams", "diagram nephron diuretic sites loop thiazide coagulation cascade heparin warfarin doac autonomic receptors alpha beta muscarinic", "bulb"],
  ["HESI Review (PHARM HESI slides)", "#review", "hesi review slides mock flashcards", "review"],
  ["Pharm Challenge", "#challenge", "challenge quiz game streak", "exam"],
  ["Practice exam", "#exam", "practice exam mock test hesi questions", "exam"],
  ["ATI Focused Review", "#ati", "ati report weak areas focused review", "exam"],
  ["Give · hold · clarify", "#hold", "hold parameters give hold clarify apical pulse bp", "hold"],
  ["Antidote rescue", "#rescue", "antidote reversal agent overdose toxicity rescue", "target"],
  ["Compare medications", "#compare", "compare side by side difference vs versus", "library"],
  ["Source coverage & 3.0 audit", "#coverage", "source coverage audit course files verification", "src"],
  ["Progress & backup", "#progress", "progress export backup import reset saved", "progress"]
];
function sxBuild() {
  const E = [], add = (o) => { o.keys = o.keys.map(([s, w, why]) => [sxNorm(s), w, why]).filter(k => k[0]); o.skel = o.keys.filter(k => k[1] >= .9).map(k => [sxSkel(k[0]), k[1], k[2]]); o.body = sxNorm(o.body || ""); E.push(o); };
  DRUGS.forEach(d => {
    const keys = [[d.g, 1, "generic"], [d.id, .95, "generic"]];
    String(d.g).split(/[\/,(]| and /).forEach(p => p.trim() && keys.push([p, 1, "generic"]));
    String(d.b || "").split(/[\/,;()]/).forEach(p => p.trim() && keys.push([p, 1, "brand"]));
    keys.push([d.cls, .8, "class"]);
    add({ k: "drug", id: d.id, t: d.g, sub: d.b, cls: d.cls, sys: d.sys[0], v: d.v, href: `#library/${d.id}`, keys,
      body: [d.ind, d.ae, d.sae, d.anti, d.mon, d.ci, d.ix, d.exam, d.moa, d.teach].join(" · "), raw: d });
  });
  compactList().forEach(c => add({ k: "entry", id: c.id, t: c.term, sub: c.id && DRUG[c.id] ? "see " + DRUG[c.id].g : "", cls: c.cls, sys: c.sys, st: c.st, note: c.note, mode: c.mode, href: compactHref(c),
    keys: [[c.term, 1, c.mode === "alias" ? "alias" : "entry"], [c.cls, .75, "class"]], body: c.note }));
  if (typeof SEARCH_ALIAS !== "undefined") Object.entries(SEARCH_ALIAS).forEach(([a, t]) => {
    const tgt = E.find(e => (e.k === "drug" && e.id === t) || (e.k === "entry" && e.t === t)); if (tgt) tgt.keys.push([sxNorm(a), .97, a.length <= 5 ? "abbreviation " + a.toUpperCase() : "also called " + a]);
  });
  if (typeof LABS !== "undefined") LABS.forEach(l => {
    const keys = [[l.n, 1, "lab"], [l.ab || "", 1, "lab"], [l.id, .9, "lab"]];
    Object.entries(SX_LABWORDS).forEach(([w, id]) => { if (id === l.id) { keys.push(["hyper" + w, .95, "lab"], ["hypo" + w, .95, "lab"], [w, .9, "lab"]); } });
    add({ k: "lab", id: l.id, t: l.n + (l.ab ? ` (${l.ab})` : ""), sub: l.rng || "", cls: "Lab value", href: `#labs/card/${l.id}`, keys, body: [l.what, (l.drugsUp || []).join(" "), (l.drugsDown || []).join(" "), (l.low || []).join(" "), (l.high || []).join(" ")].join(" · ") });
  });
  SX_TOOLS.forEach(([n, h, kw, ic]) => add({ k: "tool", id: h, t: n, sub: "", cls: "Study tool", href: h, ic, keys: [[n, 1, "tool"], ...kw.split(" ").map(w => [w, .7, "tool"])], body: kw }));
  return E;
}
function sxIdx() { return SX.idx || (SX.idx = sxBuild()); }
/* returns [{e, s, why, fuzzy}] best first */
function sxSearch(q, lim) {
  const nq = sxNorm(q); if (!nq) return [];
  const suffix = /^\s*-/.test(q) && nq.length >= 3, sq = sxSkel(nq), words = nq.split(" "), tol = sxTol(sq.length), out = [];
  for (const e of sxIdx()) {
    let best = 0, why = "", fuzzy = false;
    for (const [k, w, wy] of e.keys) {
      let s = 0;
      if (k === nq) s = 100; else if (k.startsWith(nq)) s = 90 - Math.min(8, (k.length - nq.length) / 3); else if ((" " + k).includes(" " + nq)) s = 80; else if (nq.length >= 3 && k.includes(nq)) s = 70;
      else if (nq.length >= 3 && words.length > 1 && words.every(x => (" " + k).includes(" " + x))) s = 74;
      if (suffix) s = wy === "generic" && k.split(" ").some(x => x.endsWith(nq)) ? 88 : wy === "entry" && k.split(" ").some(x => x.endsWith(nq)) ? 84 : 0;
      if (s * w > best) { best = s * w; why = wy; fuzzy = false; }
    }
    if (suffix) { if (best > 0) out.push({ e, s: best + (e.k === "drug" ? 3 : 0), why: "ends in -" + nq, fuzzy: false }); continue; }
    if (best < 76 && words.length > 1 && words.every(x => x.length < 3 || e.keys.some(k => (" " + k[0]).includes(" " + x)) || (" " + e.body).includes(" " + x)) && words.some(x => e.keys.some(k => k[1] >= .9 && (" " + k[0]).includes(" " + x)))) { best = 76; why = "name + " + words.filter(x => !e.keys.some(k => (" " + k[0]).includes(" " + x))).join(" "); }
    if (best < 60 && nq.length >= 4) for (const [k, w, wy] of e.skel) {
      let s = 0;
      if (k === sq) s = 68; else if (sq.length >= 5 && k.startsWith(sq)) s = 62;
      else if (tol && k[0] === sq[0]) { const kk = k.slice(0, Math.max(sq.length + tol, Math.min(k.length, sq.length + 2))); const d = Math.min(sxDL(sq, k, tol), sxDL(sq, kk, tol)); if (d <= tol) s = 64 - 7 * d; }
      if (s * w > best) { best = s * w; why = wy === "generic" || wy === "brand" ? "sounds like " + e.t : wy; fuzzy = true; }
    }
    if (best < 40 && nq.length >= 4 && e.body && (" " + e.body).includes(" " + nq)) { best = 40; why = e.k === "lab" ? "related drug or cause" : "mentioned in indication, effects or monitoring"; }
    if (best > 0) out.push({ e, s: best + (e.k === "drug" ? 3 : e.k === "lab" ? 1 : 0), why, fuzzy });
  }
  out.sort((a, b) => b.s - a.s || a.e.t.localeCompare(b.e.t));
  return lim ? out.slice(0, lim) : out;
}
/* a short phrase showing where a body match sits */
function sxSnip(e, q) {
  const nq = sxNorm(q), raw = e.raw ? [["Indication", e.raw.ind], ["Effects", e.raw.ae], ["Serious", e.raw.sae], ["Antidote", e.raw.anti], ["Monitor", e.raw.mon], ["Contraindications", e.raw.ci], ["Interactions", e.raw.ix]] : [["", e.note || e.body]];
  for (const [lab, txt] of raw) { const t = String(txt || ""), i = sxNorm(t).indexOf(nq); if (i >= 0) { const a = Math.max(0, i - 40); return (lab ? lab + ": " : "") + (a ? "…" : "") + t.slice(a, i + nq.length + 60) + (i + nq.length + 60 < t.length ? "…" : ""); } }
  return "";
}
const SX_KIND = { drug: "Medication card", entry: "Class / quick entry", lab: "Lab value", tool: "Study tool" };
function sxRow(r, q, opt) {
  const e = r.e, dot = e.sys && SYS[e.sys] ? `<span class="sys-dot" style="background:${SYS[e.sys].c}"></span>` : `<span class="sx-ic">${ico(e.k === "lab" ? "lab" : e.ic || "search", 14)}</span>`;
  const snip = r.why.startsWith("mentioned") || r.why.startsWith("related") ? sxSnip(e, q) : "";
  const meta = [SX_KIND[e.k], e.k === "drug" ? ({ S: "course-confirmed", P: "course + reference", R: "reference — verify" })[e.v] : e.k === "entry" ? (e.st === "historical" ? "historical" : "verify with drug guide") : ""].filter(Boolean).join(" · ");
  const why = r.fuzzy ? `<span class="sx-why">did you mean <b>${esc(e.t)}</b>?</span>` : r.why && !["generic", "lab", "tool", "entry"].includes(r.why) ? `<span class="sx-why">${esc(r.why)}</span>` : "";
  const body = `${dot}<span class="sx-txt"><b>${esc(e.t)}</b>${e.sub ? ` <span class="muted small">${esc(e.sub)}</span>` : ""} ${why}<br><span class="xs muted">${esc(e.cls || "")}${meta ? " · " + esc(meta) : ""}</span>${snip ? `<br><span class="xs sx-snip">${esc(snip)}</span>` : ""}${e.k === "entry" && opt && opt.full ? `<br><span class="small">${esc(e.note)}</span>` : ""}</span>`;
  return `<a class="sr-item sx-item sx-${e.k}" href="${e.href}" data-sxgo>${body}</a>`;
}
function sxGroups(res, q, opt) {
  const order = ["drug", "entry", "lab", "tool"], g = Object.fromEntries(order.map(k => [k, []]));
  res.forEach(r => g[r.e.k].push(r));
  const head = { drug: "Medication cards", entry: "Class & quick entries", lab: "Lab values", tool: "Study tools" };
  return order.filter(k => g[k].length).map(k => `<div class="sx-grp"><div class="label sx-gh">${head[k]} <span class="muted">${g[k].length}</span></div>${g[k].slice(0, opt && opt.full ? 60 : k === "drug" ? 6 : 4).map(r => sxRow(r, q, opt)).join("")}</div>`).join("");
}
/* ---- overlay (header button, "/" or Ctrl/Cmd+K from any screen) ---- */
function sxOpen(pre) {
  if ($("#sxov")) { $("#sxq").focus(); return; }
  const last = document.activeElement;
  document.body.insertAdjacentHTML("beforeend", `<div class="sx-ov" id="sxov"><div class="sx-dlg" role="dialog" aria-modal="true" aria-labelledby="sxh"><div class="sx-top"><h2 id="sxh" class="sr">Search everything</h2>${ico("search", 20)}<input id="sxq" type="search" autocomplete="off" spellcheck="false" placeholder="Drug, brand, class, lab, side effect, antidote… typos are OK" aria-controls="sxres" aria-label="Search everything"><button class="btn sm" id="sxx" aria-label="Close search">Esc</button></div><div id="sxres" class="sx-res" aria-live="polite" aria-label="Search results"><div class="sx-hint small muted"><p><b>Try:</b> <a href="#search/lasix" data-sxgo>Lasix</a> · <a href="#search/furosimide" data-sxgo>furosimide</a> (typo) · <a href="#search/HCTZ" data-sxgo>HCTZ</a> · <a href="#search/beta blocker" data-sxgo>beta blocker</a> · <a href="#search/hyperkalemia" data-sxgo>hyperkalemia</a> · <a href="#search/antidote" data-sxgo>antidote</a> · <a href="#search/INR" data-sxgo>INR</a></p><p class="xs">Press <kbd>/</kbd> or <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>K</kbd> on any screen. <kbd>↑</kbd><kbd>↓</kbd> to move, <kbd>Enter</kbd> to open.</p></div></div></div></div>`);
  const ov = $("#sxov"), q = $("#sxq"), res = $("#sxres");
  const close = () => { ov.remove(); document.body.classList.remove("sx-lock"); last && last.focus && last.focus({ preventScroll: true }); };
  document.body.classList.add("sx-lock");
  const draw = () => { const v = q.value; if (!v.trim()) return; const r = sxSearch(v, 40); res.innerHTML = r.length ? sxGroups(r, v) + `<a class="sr-all sx-all" href="#search/${encodeURIComponent(v)}" data-sxgo>See all ${r.length >= 40 ? "40+ results" : r.length === 1 ? "1 result" : r.length + " results"} →</a>` : `<div class="sx-hint small">Nothing matches “${esc(v)}”. Try the generic name, a brand, a class (“-pril”, “statin”) or a lab.</div>`; };
  q.oninput = draw; q.value = pre || ""; if (pre) draw();
  ov.onclick = e => { if (e.target === ov) close(); const a = e.target.closest("[data-sxgo]"); if (a) { close(); } };
  $("#sxx").onclick = close;
  ov.onkeydown = e => {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    const items = [...res.querySelectorAll("a.sx-item,a.sx-all")], i = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); (items[i + 1] || items[0]) && (items[i + 1] || items[0]).focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); i > 0 ? items[i - 1].focus() : q.focus(); }
    else if (e.key === "Enter" && document.activeElement === q && items[0]) { e.preventDefault(); close(); location.hash = items[0].getAttribute("href"); }
    else if (e.key === "Tab") { const f = [q, ...items, $("#sxx")]; const j = f.indexOf(document.activeElement); if (e.shiftKey && j <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && j === f.length - 1) { e.preventDefault(); q.focus(); } }
  };
  q.focus();
}
if (typeof document !== "undefined") document.addEventListener("keydown", e => {
  const t = e.target, typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
  if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); sxOpen(); }
  else if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); sxOpen(); }
});
/* ---- full results view: #search/<query> ---- */
function vSearch(el, arg) {
  const q = arg || SX.q || ""; SX.q = q;
  const res = q ? sxSearch(q) : [];
  const top = res[0], dym = top && top.fuzzy ? top.e.t : "";
  el.innerHTML = `<div class="head"><span class="label">Search</span><h1>${q ? `Results for “${esc(q)}”` : "Search everything"}</h1><p>Generic and brand names, abbreviations, misspellings, drug classes, lab values, side effects, antidotes and study tools.</p></div>
   <div class="search sx-page" role="search"><label for="sxp" class="sr">Search</label>${ico("search", 18)}<input id="sxp" type="search" value="${esc(q)}" autocomplete="off" spellcheck="false" placeholder="e.g. Coumadin, -olol, low potassium, naloxone"></div>
   ${dym ? `<p class="small">Closest match: <b>${esc(dym)}</b> — check the spelling on your order.</p>` : ""}
   ${q ? res.length ? `<p class="xs muted">${res.length} result${res.length === 1 ? "" : "s"}. Quick entries give a class and one key point; open the linked card or your drug guide for the full picture.</p><div class="sx-full">${sxGroups(res, q, { full: true })}</div>` : `<div class="card"><p>No match for “${esc(q)}”.</p><p class="small muted">Try the generic name, a brand, a class (“-pril”, “statin”), a side effect or a lab. If a medication from your course files is missing, it is listed in <a href="#coverage">Source coverage</a>.</p></div>` : `<div class="card small muted">Type above, or press <kbd>/</kbd> anywhere.</div>`}${foot()}`;
  const inp = $("#sxp", el); let tm;
  inp.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { SX.q = inp.value; history.replaceState(null, "", "#search/" + encodeURIComponent(inp.value)); const r = sxSearch(inp.value); const box = $(".sx-full", el); if (box && r.length) box.innerHTML = sxGroups(r, inp.value, { full: true }); else { const v = inp.value; vSearch(el, v); const n = $("#sxp", el); n.focus(); n.setSelectionRange(v.length, v.length); } }, 180); };
}

/* ================= 3.0 snapshot hero (top of every medication card) ================= */
const snapCut = (s, n) => { s = clean(s); if (!s) return ""; const f = s.split(/(?<=[.;])\s/)[0]; const t = f.length <= n ? f : s.slice(0, n); return t.length < s.length ? t.replace(/[;,.:\s]+$/, "") + (t === f ? "" : "…") : t; };
function auditFor(id) {
  if (typeof AUDIT30 === "undefined") return null;
  const by = {};
  AUDIT30.terms.forEach(([t, st, rid, how, src]) => { if (rid !== id || !src) return; src.split("|").forEach(x => { const [i, p] = x.split(":"); (by[i] = by[i] || new Set()); (p || "").split(",").filter(Boolean).forEach(v => by[i].add(v)); }); });
  const ks = Object.keys(by); if (!ks.length) return { n: 0, list: [] };
  return { n: ks.length, list: ks.map(i => [AUDIT30.sources[+i].n, [...by[i]].sort((a, b) => a - b)]) };
}
function snapHTML(d) {
  const dl = typeof DRUG_LABS !== "undefined" && DRUG_LABS[d.id], labs = dl ? dl.labs.filter(l => typeof LAB !== "undefined" && LAB[l]).map(l => `<a href="#labs/card/${l}">${esc(LAB[l].ab || LAB[l].n)}</a>`).join(" · ") : "";
  const rg = rangeOf(d), au = auditFor(d.id);
  const tiles = [
    ["does", "What it does", snapCut(d.moa, 120), "bulb"],
    ["check", "Check before giving", snapCut(d.mon, 120), "eye"],
    ["danger", "Danger signs", snapCut(d.sae, 120), "flag"],
    ["labs", "Labs", labs ? null : rg ? `${rg.lo}–${rg.hi} ${rg.unit}` : "No routine lab named on this card", "lab", labs],
    ["teach", "Teach", snapCut(d.teach, 120), "spark"],
    ["anti", "Antidote / reversal", d.anti ? snapCut(d.anti, 90) : "None specific — stop the drug, support, report", "rescue"],
    ["hook", "Memory hook", snapCut(d.aid || d.exam, 130), "target"]
  ];
  const refs = (d.refs || []).filter(k => REFS[k]);
  return `<section class="snap" aria-label="Snapshot of ${esc(d.g)}" style="--sc:${SYS[d.sys[0]].c}">${tiles.map(([k, n, txt, ic, html]) => `<div class="snap-t snap-${k}"><span class="snap-l">${ico(ic, 15)} ${n}</span><span class="snap-v">${html || esc(txt)}</span></div>`).join("")}
   <div class="snap-foot xs">${au ? au.n ? `<details class="snap-cov"><summary>${ico("src", 13)} Found in ${au.n} course file${au.n > 1 ? "s" : ""} (3.0 audit)</summary><ul>${au.list.map(([n, p]) => `<li>${esc(n)}${p.length ? ` — p. ${esc(p.slice(0, 10).join(", "))}${p.length > 10 ? "…" : ""}` : ""}</li>`).join("")}</ul></details>` : `<span>${ico("src", 13)} Not found by name in the indexed course files — reference content</span>` : ""}${refs.length ? `<details class="snap-cov"><summary>${ico("src", 13)} ${refs.length} checked reference${refs.length > 1 ? "s" : ""}</summary><ul>${refs.map(k => `<li><a href="${esc(REFS[k].u)}" target="_blank" rel="noopener">${esc(REFS[k].t)}</a></li>`).join("")}</ul></details>` : ""}</div></section>`;
}

/* ================= 3.0 source audit panel (Exams · Source coverage) ================= */
const C30 = { q: "", st: "" };
function cov30HTML() {
  if (typeof AUDIT30 === "undefined") return "";
  const A = AUDIT30, cnt = {}; A.terms.forEach(t => cnt[t[1]] = (cnt[t[1]] || 0) + 1);
  const order = ["complete", "partial", "class-only", "duplicate/alias", "historical", "excipient", "missing"];
  const lbl = { complete: "dedicated card", partial: "card (course + reference) or quick entry", "class-only": "linked class entry", "duplicate/alias": "alias of a card", historical: "historical / withdrawn", excipient: "excipient, not a medication", missing: "unresolved" };
  return `<section class="card stack" id="audit30"><div class="label">Source audit 3.0 · ${esc(A.date)}</div>
   <div class="big"><b>${A.terms.length - (cnt.missing || 0)}/${A.terms.length}</b> <span class="small muted">medication names found in your course files resolve to a card or entry</span></div>
   <p class="xs muted">${order.filter(k => cnt[k]).map(k => `${esc(lbl[k])} ${cnt[k]}`).join(" · ")}. “Linked class entry” and “quick entry” mean the drug has a class and one key nursing point, not a full card — verify details with your drug guide.</p>
   <div class="tbl" tabindex="0" role="region" aria-label="Source inventory"><table><thead><tr><th scope="col">Source</th><th scope="col">Type</th><th scope="col">Size</th><th scope="col">How audited</th><th scope="col">Terms</th><th scope="col">Notes</th></tr></thead><tbody>${A.sources.map(s => `<tr><td>${esc(s.n)}</td><td class="xs">${esc(s.typ)}</td><td class="xs">${esc(s.units)}</td><td class="xs">${esc(s.how)}</td><td class="mono xs">${s.terms || "—"}</td><td class="xs">${esc(s.note)}</td></tr>`).join("")}</tbody></table></div>
   <div class="cov-filters row"><label class="sr" for="c30q">Filter audited terms</label><input id="c30q" class="input" type="search" placeholder="Filter terms (e.g. timolol)" value="${esc(C30.q)}"><label class="sr" for="c30s">Status</label><select id="c30s" class="input"><option value="">All statuses</option>${order.filter(k => cnt[k]).map(k => `<option value="${k}" ${C30.st === k ? "selected" : ""}>${esc(lbl[k])} (${cnt[k]})</option>`).join("")}</select></div>
   <div id="c30t"></div></section>`;
}
function cov30Table(root) {
  const box = $("#c30t", root); if (!box) return;
  const q = sxNorm(C30.q), rows = AUDIT30.terms.filter(t => (!C30.st || t[1] === C30.st) && (!q || sxNorm(t[0]).includes(q)));
  box.innerHTML = `<div class="tbl" tabindex="0" role="region" aria-label="Audited terms"><table><thead><tr><th scope="col">Term</th><th scope="col">Status</th><th scope="col">Opens</th><th scope="col">Found in (pages)</th></tr></thead><tbody>${rows.slice(0, 120).map(([t, st, id, how, src]) => `<tr><td>${esc(t)}</td><td class="xs">${esc(st)}</td><td class="xs">${id && DRUG[id] ? `<a href="#library/${id}">${esc(DRUG[id].g)}</a>` : `<a href="#search/${encodeURIComponent(t)}">search</a>`}</td><td class="xs">${(src || "").split("|").filter(Boolean).map(x => { const [i, p] = x.split(":"); return `${esc(AUDIT30.sources[+i].n.replace(/\.(pdf|docx)$/, ""))}${p && p !== "table" ? " p" + esc(p) : ""}`; }).join("; ")}</td></tr>`).join("")}</tbody></table></div><p class="xs muted">${rows.length > 120 ? `Showing 120 of ${rows.length} — filter to narrow. ` : `${rows.length} term${rows.length === 1 ? "" : "s"}. `}Full list: coverage/source_coverage_3.0.csv in the release.</p>`;
}
function cov30Wire(root) {
  if (!$("#audit30", root)) return; cov30Table(root);
  $("#c30q", root).oninput = e => { C30.q = e.target.value; cov30Table(root); };
  $("#c30s", root).onchange = e => { C30.st = e.target.value; cov30Table(root); };
}
if (typeof window !== "undefined") window.addEventListener("hashchange", () => { const o = document.getElementById("sxov"); if (o) { o.remove(); document.body.classList.remove("sx-lock"); } });
