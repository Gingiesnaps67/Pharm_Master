/* ================= ATI FOCUSED REVIEW (Exams → ATI Focused Review) ================= */
const ATV = { topic: null };
const dayKey = t => new Date(t).toISOString().slice(0, 10);
function atiPool(t) {
  const T = ATI_TOPICS.find(x => x.k === t); if (!T) return [];
  const own = ATI_Q.filter(q => q.ati === t);
  const linked = T.cards.length ? [...LQ_Q, ...QUESTIONS.filter(q => !q.ati && !q.lq)].filter(q => q.drug && T.cards.includes(q.drug) && (q.fmt === "mc" || q.fmt === "sata")) : [];
  return [...own, ...linked.filter(q => !own.includes(q))];
}
function atiStatus(t) {
  const pool = atiPool(t), firsts = pool.map(q => S.qs[q.id]).filter(r => r && r.first != null);
  const wins = firsts.filter(r => r.first === true && r.ft), days = new Set(wins.map(r => dayKey(r.ft)));
  const unseen = pool.filter(q => !S.qs[q.id]).length;
  const mastered = wins.length >= 3 && days.size >= 2;
  const mis = pool.filter(q => { const r = S.qs[q.id]; return r && ((r.fc === "sure" && r.first === false) || (r.fc === "guess" && r.first === true)); });
  const st = mastered ? "Mastered" : !firsts.length ? "Not started" : wins.length >= 3 ? "Retest on another day" : "Learning";
  return { pool: pool.length, tried: firsts.length, wins: wins.length, days: days.size, unseen, mastered, st, mis };
}
function atiWeight(T) { return ((ATI_AREA_MISS[T.area] || 0) + 1) * T.harm; }
function atiOrdered() { const gi = Object.fromEntries(ATI_GROUPS.map((g, i) => [g[0], i])); return [...ATI_TOPICS].sort((a, b) => gi[a.g] - gi[b.g] || atiWeight(b) - atiWeight(a)); }
function cjStats() {
  const out = {}; CJ_SKILLS.forEach(([k]) => out[k] = { n: 0, c: 0 });
  ATI_Q.forEach(q => { const r = S.qs[q.id]; if (r && r.first != null) { out[q.cj].n++; if (r.first) out[q.cj].c++; } });
  const ch = (S.chal && S.chal.attempts) || [];
  ch.forEach(a => (a.items || []).forEach(it => { if (it.first && out[it.cj]) { out[it.cj].n++; out[it.cj].c += it.norm; } }));
  Object.values(S.cj || {}).forEach(r => (r.first || []).forEach(x => { if (out[x.step] && x.max) { out[x.step].n++; out[x.step].c += x.got / x.max; } })); // 3.0 Clinical Judgment Studio, first attempt only
  return out;
}
const stChip = st => `<span class="chip ${st === "Mastered" ? "badge-S" : st === "Not started" ? "" : "badge-R"}">${esc(st)}</span>`;
function vAti(el, arg) {
  if (arg !== undefined) ATV.topic = arg || null;
  if (ATV.topic && ATI_TOPICS.some(t => t.k === ATV.topic)) return atiTopic(el, ATI_TOPICS.find(t => t.k === ATV.topic));
  const B = ATI_BASE, cj = cjStats(), ord = atiOrdered(), stats = Object.fromEntries(ATI_TOPICS.map(t => [t.k, atiStatus(t.k)]));
  const nM = ATI_TOPICS.filter(t => stats[t.k].mastered).length;
  el.innerHTML = `<div class="head"><span class="label">Exams · ATI focused review</span><h1>ATI Focused Review</h1><p>The ${ATI_TOPICS.length} topics from your ATI Pharmacology report, each with a micro-lesson and original application items. Recognize the cue → explain the mechanism → choose the best action → reassess the outcome.</p></div>
   <div class="card stack"><div class="row between"><div class="label">Quick session</div><span class="xs muted">Starts with cardiovascular, endocrine and neuro, then safety, renal/electrolytes, antibiotics and calculations</span></div>
    <div class="row"><button class="btn primary" data-as="10">10 minutes</button><button class="btn" data-as="20">20 minutes</button><button class="btn" data-as="30">30 minutes</button></div><div id="asz"></div></div>
   <div class="grid g2"><div class="card stack"><div class="label">Mastery</div><div class="big"><b>${nM}</b> <span class="small muted">of ${ATI_TOPICS.length} topics mastered</span></div><p class="xs muted">Mastery = 3 correct first attempts on different (unseen) items, spread over at least 2 days. Repeated questions and assisted answers don't count. Mastery is separate from readiness.</p></div>
    <div class="card stack"><div class="label">Clinical judgment (NCSBN skills)</div>${CJ_SKILLS.map(([k, n]) => { const s = cj[k], base = B.cj.find(x => x[0] === k); return `<div class="row between small"><span>${n}</span><span class="mono">${s.n >= 5 ? Math.round(100 * s.c / s.n) + "%" : "—"} <span class="muted">n=${Math.round(s.n)}</span>${base && base[2] != null ? ` · ATI ${base[2]}% (${base[3]} pts)` : base ? " · ATI not scored" : ""}</span></div>`; }).join("")}<p class="xs muted">Percent shows once a skill has 5+ first attempts. Analyze cues wasn't scored separately on the ATI report, so it's measured here instead of assumed.</p></div></div>
   <div class="stack">${ATI_GROUPS.map(([g, gn]) => { const ts = ord.filter(t => t.g === g); return ts.length ? `<div class="stack"><div class="label">${esc(gn)}</div><div class="grid g2">${ts.map(t => { const s = stats[t.k]; return `<a class="ins-card" href="#ati/${t.k}"><div class="row between"><b>${esc(t.n)}</b>${stChip(s.st)}</div><span class="xs muted">${s.wins}/3 first-try wins · ${s.days} day${s.days === 1 ? "" : "s"} · ${s.unseen} unseen items${s.mis.length ? ` · ${s.mis.length} confidence mismatch` : ""}</span><div class="bar ${s.mastered ? "ok" : ""}"><i style="width:${Math.min(100, s.wins / 3 * 100)}%"></i></div></a>`; }).join("")}</div></div>` : ""; }).join("")}</div>
   <details class="card"><summary><b>My ATI baseline</b> <span class="small muted">(${esc(B.date)} report, pp. 1–6)</span></summary><div class="stack" style="margin-top:10px">
    <div class="small">Overall <b>${B.overall[0]}%</b> (${B.overall[1]}/${B.overall[2]} points) · target ${B.target}%+ · ${esc(B.time)}</div>
    <div class="tbl" tabindex="0" role="region" aria-label="ATI body function results"><table><thead><tr><th scope="col">Body function</th><th scope="col">Score</th><th scope="col">Points</th><th scope="col">Missed (approx.)</th></tr></thead><tbody>${B.body.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${r[1]}%</td><td>${r[2]}</td><td>${Math.round(r[2] * (1 - r[1] / 100))}</td></tr>`).join("")}</tbody></table></div>
    <div class="small">${B.areas.map(a => `${esc(a[0])} ${a[1]}% (${a[2]} pts)`).join(" · ")}</div><div class="small">${B.pn.map(a => `${esc(a[0])} ${a[1]}% (${a[2]} pts)`).join(" · ")}</div><div class="small">${B.acute.map(a => `${esc(a[0])} ${a[1]}% (${a[2]} pts)`).join(" · ")}</div><div class="small">${B.thinking.map(a => `${esc(a[0])} ${a[1]}%`).join(" · ")}</div>
    <p class="xs muted">Small categories (1–5 points) swing widely; remediation is weighted by missed points and harm potential, not percentages alone. These are ATI practice results — they are not converted to a HESI score or pass prediction.</p></div></details>${foot()}`;
  el.onclick = e => { const b = e.target.closest("[data-as]"); if (!b) return; const n = { 10: 6, 20: 12, 30: 18 }[b.dataset.as]; atiSession($("#asz", el), n, `${b.dataset.as}-minute ATI session`); };
}
function atiSession(box, n, title) {
  const ord = atiOrdered().filter(t => !atiStatus(t.k).mastered), out = [];
  const pools = ord.map(t => shuffle(atiPool(t.k).filter(q => !S.qs[q.id])));
  for (let round = 0; out.length < n && round < 6; round++) for (const p of pools) { if (out.length >= n) break; const q = p[round]; if (q && !out.includes(q)) out.push(q); }
  if (!out.length) { box.innerHTML = `<div class="empty">No unseen ATI items left. Review the micro-lessons — repeated questions don't count toward mastery.</div>`; return; }
  Quiz(box, { items: out, mode: "tutor", conf: true, title, again: () => route() }); box.scrollIntoView({ behavior: "smooth", block: "start" });
}
function atiTopic(el, T) {
  const s = atiStatus(T.k), lnk = T.cards.filter(id => DRUG[id]);
  const list = (h, a) => a && a.length ? `<div class="stack"><b class="small">${h}</b><ul class="small">${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "";
  el.innerHTML = `<div class="head"><span class="label"><a href="#ati">ATI Focused Review</a> · ${esc((ATI_GROUPS.find(g => g[0] === T.g) || [, ""])[1])}</span><h1>${esc(T.n)}</h1><p class="small">${stChip(s.st)} ${s.wins}/3 first-try wins over ${s.days} day${s.days === 1 ? "" : "s"} · ${s.unseen} unseen items · source ${esc(T.src)}</p></div>
   <div class="phase" role="group" aria-label="Clinical judgment steps"><span class="on">1 Recognize the cue</span><span>2 Explain the mechanism</span><span>3 Best action</span><span>4 Reassess</span></div>
   <div class="grid g2"><div class="card stack"><div class="label">1 · Cues to recognize</div><ul class="small">${T.cues.map(c => `<li>${esc(c)}</li>`).join("")}</ul></div>
    <div class="card stack"><div class="label">2 · Mechanism (why)</div><p class="small">${esc(T.mech)}</p><div class="lq-callout small"><b>Memory cue:</b> ${esc(T.why)}</div></div>
    <div class="card stack"><div class="label">3 · Before the dose → best action</div>${list("Assess first", T.pre)}<p class="small"><b>Best action:</b> ${esc(T.act)}</p></div>
    <div class="card stack"><div class="label">4 · Reassess and teach</div>${list("Follow-up", T.follow)}${list("Teaching", T.teach)}</div></div>
   ${lnk.length ? `<div class="pills">${lnk.map(id => `<a class="pill" href="#library/${id}">${esc(DRUG[id].g)}</a>`).join("")}</div>` : ""}
   ${s.mis.length ? `<div class="flagbox small"><b>Confidence mismatch:</b> ${s.mis.length} item${s.mis.length > 1 ? "s" : ""} where you were sure but wrong, or guessed right. Re-read the cues above before retesting.</div>` : ""}
   <div class="card stack"><div class="row between"><div class="label">Application drill — 3 unseen items</div><span class="xs muted">Each item explains why the closest distractor loses</span></div><button class="btn primary" id="atGo" ${s.unseen ? "" : "disabled"}>${s.unseen ? "Start drill" : "No unseen items left"}</button><div id="atz"></div></div>
   <button class="btn ghost sm" onclick="location.hash='ati'">${ico("back", 16)} All ATI topics</button>${foot()}`;
  const go = $("#atGo", el); if (go) go.onclick = () => { const items = shuffle(atiPool(T.k).filter(q => !S.qs[q.id])).slice(0, 3); Quiz($("#atz", el), { items, mode: "tutor", conf: true, title: T.n, again: () => route() }); $("#atz", el).scrollIntoView({ behavior: "smooth", block: "start" }); };
}
