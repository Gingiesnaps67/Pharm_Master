/* ================= SOURCE COVERAGE CENTER (Exams → Source coverage) ================= */
const COVER_VER = "2.3";
/* Review-deck first-pass gap list (59 + zolpidem as written in the request) and the ATI focus drugs, verbatim */
const GAP_TERMS = ["amikacin", "amiloride", "amphotericin B", "atorvastatin", "benazepril", "bisacodyl", "bumetanide", "calcium carbonate", "captopril", "carbamide peroxide", "chlorpheniramine", "chlorthalidone", "coal tar", "codeine", "conjugated estrogens", "dextromethorphan", "diazepam", "diphenhydramine", "enalapril", "eplerenone", "esomeprazole", "febuxostat", "fentanyl", "flavoxate", "fluticasone/salmeterol", "fluvastatin", "hydrogen peroxide", "hydromorphone", "imipramine", "indapamide", "indomethacin", "insulin aspart", "insulin detemir", "insulin glulisine", "itraconazole", "ketorolac", "levofloxacin", "lovastatin", "mannitol", "meloxicam", "mineral oil", "neomycin", "nortriptyline", "pitavastatin", "PEG 3350 with electrolytes", "pravastatin", "pregabalin", "ramipril", "rosuvastatin", "salicylic acid", "simvastatin", "sodium bicarbonate", "sodium polystyrene sulfonate", "streptomycin", "tiotropium", "tobramycin", "tolterodine", "torsemide", "triamterene", "zolpidem"];
const ATI_FOCUS = ["varicella vaccine", "fluoxetine", "levothyroxine", "nitroglycerin", "furosemide", "tetracycline", "gentamicin", "carbidopa/levodopa"];
const COV_ST = ["complete", "partial", "class-only", "duplicate/alias", "historical", "not clinically verified", "missing", "nonmedication"];
const CV = { q: "", st: "", f: "" };
const normT = s => String(s).toLowerCase().replace(/[()]/g, " ").replace(/\s+/g, " ").trim();
function covRoute(d) {
  const t = [d.nur, d.teach, d.mon, d.ind, d.g, d.b, d.cls].join(" ");
  const R = [[/\bIV\b|intraven|infus/i, "IV"], [/\bPO\b|oral|tablet|capsule|swallow/i, "PO"], [/\bIM\b|intramusc/i, "IM"], [/subcut|SubQ|\bSC\b|injection/i, "SubQ/inj"], [/inhal|inhaler|nebul|diskus|handihaler/i, "Inhaled"], [/topical|ointment|cream|lotion|shampoo|gel\b/i, "Topical"], [/transdermal|patch/i, "Transdermal"], [/ophthalm|eye drop/i, "Ophthalmic"], [/\bear\b|otic|drops? in the ear/i, "Otic"], [/rectal|suppositor|enema/i, "Rectal"], [/sublingual|\bSL\b/i, "SL"], [/vaginal/i, "Vaginal"]];
  return R.filter(([re]) => re.test(t)).map(r => r[1]).join(", ") || "—";
}
function covFindCard(term) {
  const n = normT(term), al = COVER_ALIAS[n] || COVER_ALIAS[term.toLowerCase()];
  if (al) return { id: al[0], st: al[1], note: al[2] };
  const first = n.split(/[\/ ]/)[0];
  const hit = DRUGS.find(d => normT(d.g) === n || normT(d.g).startsWith(n) || n.split("/").every(p => normT(d.g + " " + d.b).includes(p.trim())) || normT(d.b).split(/[;,\/]/).map(s => s.trim()).includes(n))
    || DRUGS.find(d => normT(d.g).split(/[\s\/(),]/).includes(first) && first.length > 4);
  return hit ? { id: hit.id, st: null, note: "" } : null;
}
const ATI_CARDS = () => new Set(ATI_TOPICS.flatMap(t => t.cards));
const isReview = d => !!(LQ_EMPH[d.id] || (d.src && d.src[0] === "LQ"));
function covRows() {
  const ati = ATI_CARDS(), rows = [];
  DRUGS.forEach(d => {
    const st = d.v === "S" ? "complete" : d.v === "P" ? "partial" : "complete";
    const note = [d.v === "R" ? "Reference-sourced: not found in the course files searched — check your drug guide" : d.v === "P" ? "Core facts in course file; † items are supplementary reference" : "Confirmed in course file", d.flag ? "Review flag: " + d.flag : ""].filter(Boolean).join(" · ");
    rows.push({ t: d.g, b: d.b || "", c: d.cls || "", r: covRoute(d), sys: (d.sys || []).map(s => (SYS[s] || {}).n || s).join(", "), src: d.src ? `${SRC[d.src[0]] || (d.src[0] === "LQ" ? "PHARM HESI REVIEW (87 pp.)" : d.src[0])} — ${d.src[1] || ""}` : "—", rv: isReview(d), at: ati.has(d.id), id: d.id, st, note, kind: "card" });
  });
  Object.entries(COVER_ALIAS).forEach(([term, [id, st, note]]) => {
    const d = DRUG[id]; if (!d || normT(d.g) === normT(term)) return;
    rows.push({ t: term, b: "", c: d.cls || "", r: "per product", sys: (d.sys || []).map(s => (SYS[s] || {}).n || s).join(", "), src: "Listed in review deck / course packets (class entry)", rv: GAP_TERMS.map(normT).includes(normT(term)), at: false, id, st, note, kind: "alias" });
  });
  covCompactRows().forEach(r => rows.push(r));
  return rows;
}
function covGaps() {
  const out = [...GAP_TERMS.map(t => ({ t, set: "Review-deck gap list" })), ...ATI_FOCUS.map(t => ({ t, set: "ATI focus drug" }))];
  return out.map(o => { const f = covFindCard(o.t); const d = f && DRUG[f.id]; return { ...o, id: d ? d.id : "", g: d ? d.g : "", st: !d ? "missing" : f.st || (d.v === "P" ? "partial" : "complete"), note: f && f.note ? f.note : d ? (normT(d.g) === normT(o.t) ? "Dedicated card" : `Covered on the ${d.g} card`) : "No card yet — unresolved gap" }; });
}
/* ---- 2.3: screening CSV reconciliation (CSV is a discovery index; each term is resolved against the app, not trusted as-is) ---- */
const CSV_ST_ORDER = ["complete", "partial", "class-only", "duplicate/alias", "historical", "not clinically verified", "missing", "nonmedication"];
function covCSVResolve(term) {
  const n = normT(term), c = typeof compactInfo === "function" ? compactInfo(term) : null;
  if (c) return { id: c.id, st: c.st, how: c.mode === "same" ? "dedicated card" : c.mode === "alias" ? "alias of a card" : c.mode === "class" ? "linked class entry" : "compact entry (no card)", cls: c.cls, note: c.note };
  const al = COVER_ALIAS[n];
  if (al && DRUG[al[0]]) return { id: al[0], st: al[1], how: normT(DRUG[al[0]].g) === n ? "dedicated card" : "alias of a card", cls: DRUG[al[0]].cls || "", note: al[2] };
  const cardSt = d => d.v === "P" ? "partial" : "complete";
  let d = DRUGS.find(x => normT(x.g) === n);
  if (d) return { id: d.id, st: cardSt(d), how: "dedicated card", cls: d.cls || "", note: "" };
  d = DRUGS.find(x => normT(x.b || "").split(/[;,\/]/).map(z => z.trim()).includes(n)) || DRUGS.find(x => (" " + normT(x.g + " " + (x.b || "")) + " ").replace(/[\/,;()]/g, " ").includes(" " + n + " "));
  if (d) return { id: d.id, st: cardSt(d), how: "named on a card", cls: d.cls || "", note: `Covered on the ${d.g} card` };
  return { id: "", st: "missing", how: "unresolved", cls: "", note: "No card or class entry yet" };
}
const csvFileName = i => String(CSV_FILES[i] || "").replace(/\.(pdf|docx)$/i, "").replace(/_/g, " ");
function covCSVRows() {
  if (typeof CSV_TERMS === "undefined") return [];
  return CSV_TERMS.map(([t, ex, pg, at, pr, fl, dk, fc]) => { const r = covCSVResolve(t); return { t, ex: !!ex, pg, at: !!at, pr, fl, dk: dk || "", fc: fc || "", ...r }; });
}
function covCSVStats(cr) {
  const by = k => cr.reduce((m, r) => (m[r[k]] = (m[r[k]] || 0) + 1, m), {});
  const fileN = (CSV_FILES || []).map((_, i) => ({ i, terms: 0, v: 0, n: 0, u: 0 }));
  cr.forEach(r => r.fl.forEach(([fi], j) => { const f = fileN[fi]; if (!f) return; f.terms++; f[r.fc[j] || "u"]++; }));
  return { st: by("st"), how: by("how"), resolved: cr.filter(r => r.st !== "missing").length, dv: cr.filter(r => r.dk === "v").length, di: cr.filter(r => r.dk === "i").length, dp: cr.filter(r => r.pg).length, fileN, notInCopy: cr.filter(r => r.fc.includes("n")), openCards: cr.filter(r => r.pg && r.st === "class-only") };
}
function covCompactRows() {
  if (typeof COMPACT === "undefined") return [];
  return Object.keys(COMPACT).map(compactInfo).filter(c => c.mode !== "same" && !COVER_ALIAS[normT(c.term)]).map(c => ({ t: c.term, b: "", c: c.cls, r: "per product", sys: (SYS[c.sys] || {}).n || c.sys, src: "Screening CSV term · course files (compact entry)", rv: GAP_TERMS.map(normT).includes(normT(c.term)), at: false, id: c.id, st: c.st, note: c.note + " (Standard reference point — verify with your drug guide.)", kind: "compact" }));
}
function covCSV(rows) {
  const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const head = ["Generic", "Brand aliases", "Drug class", "Formulation/route", "Systems", "Source file/pages", "Review-deck flag", "ATI focus", "Card ID", "Status", "Notes"];
  return [head.map(q).join(","), ...rows.map(r => [r.t, r.b, r.c, r.r, r.sys, r.src, r.rv ? "yes" : "", r.at ? "yes" : "", r.id, r.st, r.note].map(q).join(","))].join("\n");
}
function vCover(el, arg) {
  if (typeof arg === "string" && arg.startsWith("q=")) { try { CV.q = decodeURIComponent(arg.slice(2)); } catch (e) { CV.q = arg.slice(2); } CV.st = ""; CV.f = ""; }
  const cr = covCSVRows(), cs = covCSVStats(cr), CQ = { q: "", st: "" };
  const rows = covRows(), gaps = covGaps(), audit = typeof LQ_AUDIT !== "undefined" ? LQ_AUDIT : [];
  const pages = new Set(); audit.forEach(r => (String(r[0]).match(/\d+(–\d+)?/g) || []).forEach(x => { const [a, b] = x.split("–").map(Number); for (let i = a; i <= (b || a); i++) pages.add(i); }));
  const pend = audit.filter(r => !/^Verified/.test(r[4]));
  const gapRes = gaps.filter(g => g.st !== "missing").length, unresolved = gaps.filter(g => g.st === "missing");
  const counts = Object.fromEntries(COV_ST.map(s => [s, rows.filter(r => r.st === s).length]));
  const cards = rows.filter(r => r.kind === "card"), refOnly = DRUGS.filter(d => d.v === "R").length;
  const filt = () => rows.filter(r => (!CV.st || r.st === CV.st) && (!CV.f || (CV.f === "rv" ? r.rv : CV.f === "at" ? r.at : CV.f === "alias" ? r.kind !== "card" : true)) && (!CV.q || normT([r.t, r.b, r.c, r.id].join(" ")).includes(normT(CV.q))));
  const table = list => `<div class="tbl" tabindex="0" role="region" aria-label="Coverage table"><table><thead><tr><th scope="col">Generic</th><th scope="col">Brand</th><th scope="col">Class</th><th scope="col">Route</th><th scope="col">Systems</th><th scope="col">Source</th><th scope="col">Review</th><th scope="col">ATI</th><th scope="col">Card</th><th scope="col">Status</th><th scope="col">Notes</th></tr></thead><tbody>${list.map(r => `<tr><th scope="row">${esc(r.t)}</th><td>${esc(r.b)}</td><td>${esc(r.c)}</td><td>${esc(r.r)}</td><td>${esc(r.sys)}</td><td class="xs">${esc(r.src)}</td><td>${r.rv ? "Yes" : ""}</td><td>${r.at ? "Yes" : ""}</td><td>${DRUG[r.id] ? `<a href="#library/${r.id}">${esc(r.id)}</a>` : esc(r.id)}</td><td><span class="chip">${esc(r.st)}</span></td><td class="xs">${esc(r.note)}</td></tr>`).join("")}</tbody></table></div>`;
  el.innerHTML = `<div class="head"><span class="label">Exams · Source coverage · v${COVER_VER}</span><h1>Source coverage</h1><p>Every medication card and linked class entry, with where it came from and how far it has been checked. A status describes the card, not your mastery.</p></div>
   ${typeof cov30HTML === "function" ? cov30HTML() : ""}
   <div class="grid g2">
    <div class="card stack"><div class="label">Review deck (87 pages)</div><div class="big"><b>${pages.size}/87</b> <span class="small muted">pages audited</span></div><p class="xs muted">${audit.length} audit rows. ${pend.length ? `${pend.length} row${pend.length > 1 ? "s" : ""} still pending: ${pend.map(r => esc(r[0]) + " (" + esc(r[4]) + ")").join("; ")}.` : "No pending rows."} Image-only slides were read from the page images, not text extraction.</p></div>
    <div class="card stack"><div class="label">Adjudicated terms</div><div class="big"><b>${gapRes}/${gaps.length}</b> <span class="small muted">resolved to a card or class entry</span></div><p class="xs muted">${GAP_TERMS.length} review-deck gap terms + ${ATI_FOCUS.length} ATI focus drugs. ${unresolved.length ? `Unresolved: ${unresolved.map(u => esc(u.t)).join(", ")}.` : "No unresolved terms."}</p></div>
    <div class="card stack"><div class="label">Cards</div><div class="big"><b>${cards.length}</b> <span class="small muted">dedicated cards · ${rows.length - cards.length} linked class/alias entries</span></div><p class="xs muted">${COV_ST.filter(s => counts[s]).map(s => `${s} ${counts[s]}`).join(" · ")}. ${refOnly} cards are reference-sourced (not found in the course files searched).</p></div>
    <div class="card stack"><div class="label">What this audit does not cover</div><ul class="xs muted"><li>Screening CSV: every term is resolved against this build's cards (below). The CSV's own status column is treated as a lead, not as proof.</li><li>Compact entries give standard reference points, not facts checked line by line against course text — verify with your drug guide.</li><li>CSV locations are text-block indices, not page numbers. Files with no text copy this session were not re-checked (listed below).</li><li>Project packets were searched by text; their extracted text has no page markers, so locations are file-level (plus the page cited on each card).</li><li>Absence of a name in a search is not treated as "complete".</li></ul></div>
   </div>

   <div class="card stack" id="csvsec"><div class="label">Screening CSV · PHARM_2026_Source_Coverage (${cr.length} terms)</div>
    <div class="big"><b>${cs.resolved}/${cr.length}</b> <span class="small muted">terms resolved to a card, alias or class entry</span></div>
    <p class="xs muted">${CSV_ST_ORDER.filter(k => cs.st[k]).map(k => `${k} ${cs.st[k]}`).join(" · ")}. How: ${Object.entries(cs.how).map(([k, v]) => `${k} ${v}`).join(" · ")}. Aliases and classes are not counted as separate drugs — each resolves to the card that teaches it.</p>
    <p class="xs muted">Review-deck pages: ${cs.dp} terms list pages; ${cs.dv} confirmed in that page's text; ${cs.di} sit on image-heavy pages that can't be text-checked (those pages were read visually in the page audit, but the term-on-page match was not re-checked).</p>
    ${cr.length - cs.resolved ? `<p class="small"><b>Unresolved:</b> ${cr.filter(r => r.st === "missing").map(r => esc(r.t)).join(", ")}</p>` : `<p class="xs muted">No unresolved terms.</p>`}
    ${cs.openCards.length ? `<p class="small"><b>Open item — ${cs.openCards.length} review-deck drugs are covered only as class entries, not full cards:</b> ${cs.openCards.map(r => esc(r.t)).join(", ")}. The 2.3 plan asks for full individual cards for review-deck drugs; these are tracked here until written.</p>` : ""}
    ${cs.notInCopy.length ? `<p class="xs muted"><b>Not found in the project copy:</b> ${cs.notInCopy.map(r => esc(r.t)).join(", ")} — the CSV cites ${[...new Set(cs.notInCopy.flatMap(r => r.fl.filter((_, j) => r.fc[j] === "n").map(([fi]) => esc(csvFileName(fi)))))].join(", ")}, a different version from the copy in this project.</p>` : ""}
    <details><summary class="small"><b>Source files</b> (${CSV_FILES.length})</summary><div class="tbl" tabindex="0" role="region" aria-label="CSV source files"><table><thead><tr><th scope="col">File named in the CSV</th><th scope="col">Terms</th><th scope="col">Found in project copy</th><th scope="col">Not found</th><th scope="col">Not re-checked</th><th scope="col">Copy checked</th></tr></thead><tbody>${cs.fileN.map(f => `<tr><th scope="row" class="xs">${esc(csvFileName(f.i))}</th><td>${f.terms}</td><td>${f.v}</td><td>${f.n}</td><td>${f.u}</td><td class="xs">${esc((typeof CSV_LOCAL !== "undefined" && CSV_LOCAL[f.i]) || "no text copy this session — inaccessible for re-check")}</td></tr>`).join("")}</tbody></table></div></details>
    <details id="csvdet"><summary class="small"><b>All ${cr.length} CSV terms</b></summary>
     <div class="cov-filters row"><input class="input" id="csvq" type="search" placeholder="Search CSV terms" aria-label="Search CSV terms"><select class="input" id="csvs" aria-label="CSV status filter"><option value="">All statuses</option>${CSV_ST_ORDER.filter(k => cs.st[k]).map(k => `<option>${k}</option>`).join("")}</select></div>
     <div class="xs muted" id="csvn"></div><div id="csvt"></div></details>
   </div>
   <div class="card stack"><div class="row between"><div class="label">Coverage table</div><button class="btn sm" id="covx">${ico("down", 16)} Export CSV</button></div>
    <div class="cov-filters row"><input class="input" id="covq" type="search" placeholder="Search generic, brand, class" aria-label="Search coverage" value="${esc(CV.q)}">
     <select class="input" id="covs" aria-label="Status filter"><option value="">All statuses</option>${COV_ST.map(s => `<option ${CV.st === s ? "selected" : ""}>${s}</option>`).join("")}</select>
     <select class="input" id="covf" aria-label="Flag filter"><option value="">All entries</option><option value="rv" ${CV.f === "rv" ? "selected" : ""}>Review-deck drugs</option><option value="at" ${CV.f === "at" ? "selected" : ""}>ATI focus</option><option value="alias" ${CV.f === "alias" ? "selected" : ""}>Class, alias and compact entries</option></select></div>
    <div class="xs muted" id="covn"></div><div id="covt"></div><div id="covmsg" class="xs" role="status"></div></div>
   <details class="card"><summary><b>Gap-term adjudication</b> <span class="small muted">(${gaps.length} terms)</span></summary><div class="tbl" tabindex="0" role="region" aria-label="Gap terms"><table><thead><tr><th scope="col">Term</th><th scope="col">List</th><th scope="col">Card</th><th scope="col">Status</th><th scope="col">Note</th></tr></thead><tbody>${gaps.map(g => `<tr><th scope="row">${esc(g.t)}</th><td>${esc(g.set)}</td><td>${g.id ? `<a href="#library/${g.id}">${esc(g.g)}</a>` : "—"}</td><td><span class="chip">${esc(g.st)}</span></td><td class="xs">${esc(g.note)}</td></tr>`).join("")}</tbody></table></div></details>
   <details class="card"><summary><b>Review-deck page audit</b> <span class="small muted">(${audit.length} rows)</span></summary><div class="tbl" tabindex="0" role="region" aria-label="Review deck audit"><table><thead><tr><th scope="col">Pages</th><th scope="col">Content</th><th scope="col">Before 2.1</th><th scope="col">Action</th><th scope="col">Check</th></tr></thead><tbody>${audit.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td><td>${esc(r[4])}</td></tr>`).join("")}</tbody></table></div></details>${foot()}`;
  const draw = () => { const l = filt(); $("#covn", el).textContent = `${l.length} of ${rows.length} entries`; $("#covt", el).innerHTML = l.length ? table(l) : `<div class="empty">No entries match.</div>`; };
  const dkTxt = r => !r.pg ? "" : r.dk === "v" ? " ✓ text" : r.dk === "i" ? " (image page)" : "";
  const fcTxt = c => c === "v" ? "✓" : c === "n" ? "✗ not in copy" : "not re-checked";
  const csvTable = list => `<div class="tbl" tabindex="0" role="region" aria-label="CSV terms table"><table><thead><tr><th scope="col">Term</th><th scope="col">CSV said</th><th scope="col">App entry</th><th scope="col">Resolution</th><th scope="col">Status</th><th scope="col">Review pages</th><th scope="col">ATI</th><th scope="col">Source files (mentions)</th></tr></thead><tbody>${list.map(r => `<tr><th scope="row">${esc(r.t)}</th><td class="xs">${r.ex ? "existing match" : "needs coverage"}</td><td>${r.id && DRUG[r.id] ? `<a href="#library/${r.id}">${esc(DRUG[r.id].g)}</a>` : "—"}</td><td class="xs">${esc(r.how)}${r.note ? " · " + esc(r.note) : ""}</td><td><span class="chip">${esc(r.st)}</span></td><td class="xs">${esc(r.pg)}${dkTxt(r)}</td><td>${r.at ? "Yes" : ""}</td><td class="xs">${r.fl.map(([fi, n], j) => `${esc(csvFileName(fi))} ×${n} (${fcTxt(r.fc[j])})`).join("; ")}</td></tr>`).join("")}</tbody></table></div>`;
  const drawCSV = () => { const l = cr.filter(r => (!CQ.st || r.st === CQ.st) && (!CQ.q || normT(r.t + " " + r.cls + " " + r.id).includes(normT(CQ.q)))); $("#csvn", el).textContent = `${l.length} of ${cr.length} terms`; $("#csvt", el).innerHTML = l.length ? csvTable(l) : `<div class="empty">No terms match.</div>`; };
  $("#csvdet", el).addEventListener("toggle", e => { if (e.target.open && !$("#csvt", el).innerHTML) drawCSV(); });
  $("#csvq", el).oninput = e => { CQ.q = e.target.value; drawCSV(); };
  $("#csvs", el).onchange = e => { CQ.st = e.target.value; drawCSV(); };
  draw(); if (typeof cov30Wire === "function") cov30Wire(el);
  $("#covq", el).oninput = e => { CV.q = e.target.value; draw(); };
  $("#covs", el).onchange = e => { CV.st = e.target.value; draw(); };
  $("#covf", el).onchange = e => { CV.f = e.target.value; draw(); };
  $("#covx", el).onclick = async () => {
    const data = covCSV(rows) + "\n\n" + ["Term", "List", "Card", "Status", "Note"].join(",") + "\n" + gaps.map(g => [g.t, g.set, g.id, g.st, g.note].map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n")
      + "\n\nScreening CSV reconciliation (" + cs.resolved + "/" + cr.length + " resolved; CSV is a discovery index)\n" + ["Term", "CSV said", "Card ID", "Resolution", "Status", "Review pages", "Deck text check", "ATI", "Source files (mentions; check)", "Note"].join(",") + "\n"
      + cr.map(r => [r.t, r.ex ? "existing match" : "needs coverage", r.id, r.how, r.st, r.pg, r.dk === "v" ? "found in page text" : r.dk === "i" ? "image page - not text-checked" : "", r.at ? "yes" : "", r.fl.map(([fi, n], j) => `${csvFileName(fi)} x${n} (${r.fc[j] === "v" ? "found" : r.fc[j] === "n" ? "not in project copy" : "not re-checked"})`).join("; "), r.note].map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n")
      + "\n\nv" + COVER_VER + " · " + new Date().toISOString().slice(0, 10);
    const name = `pharm-master-coverage-v${COVER_VER}.csv`, m = $("#covmsg", el);
    try { const dl = window.claude && window.claude.use ? await window.claude.use("downloads") : null; if (dl) { await dl.save({ filename: name, data, mimeType: "text/csv" }); m.textContent = "Coverage report sent to your device."; return; } } catch (e) { if (e && e.code === "declined") { m.textContent = "Export canceled."; return; } }
    try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: "text/csv" })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); m.textContent = "Coverage report downloaded."; } catch (e) { m.textContent = "Export isn't available in this view."; }
  };
}
