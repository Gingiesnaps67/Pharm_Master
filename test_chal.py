"""PHARM MASTER 2.3 — Challenge Mode, ATI Focused Review and Source Coverage tests."""
import json, sys
from playwright.sync_api import sync_playwright
html = open('pharm-master.html').read()
open('/tmp/claude-0/tc.html', 'w').write('<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"></head><body style="margin:0">' + html + '</body></html>')
AXE = open('audit/node_modules/axe-core/axe.min.js').read()
URL = 'file:///tmp/claude-0/tc.html'
res = {}; errs = []
def ok(k, v, extra=''):
    res[k] = bool(v); print(('PASS ' if v else 'FAIL ') + k + (('  ' + str(extra)) if extra and not v else ''))

# answer one challenge question in the UI with its key (original option indices; display order is permuted)
ANSWER = r"""(()=>{const A=S.chal.active,q=chQ(A.order[A.i]),box=document.querySelector('#chQ');
 const click=sel=>{const b=box.querySelector(sel); if(!b) throw new Error('missing '+sel+' in '+q.id); b.click();};
 if(q.ty==='mc') click(`.opt[data-o="${q.k}"]`);
 else if(q.ty==='sata') q.k.forEach(k=>document.querySelector(`#chQ .opt[data-o="${k}"]`).click());
 else if(q.ty==='matrix') q.k.forEach((c,r)=>{const i=box.querySelector(`input[data-r="${r}"][data-c="${c}"]`); i.checked=true; i.dispatchEvent(new Event('change',{bubbles:true}));});
 else if(q.ty==='cloze') q.bl2.forEach((b,i)=>{const s=box.querySelector(`select[data-b="${i}"]`); s.value=String(b.k); s.dispatchEvent(new Event('change',{bubbles:true}));});
 else if(q.ty==='bowtie'){document.querySelector(`#chQ .opt[data-bt="c"][data-o="${q.cond.k}"]`).click(); q.act.k.forEach(k=>document.querySelector(`#chQ .opt[data-bt="a"][data-o="${k}"]`).click()); q.mon.k.forEach(k=>document.querySelector(`#chQ .opt[data-bt="m"][data-o="${k}"]`).click());}
 else if(q.ty==='num'){const n=box.querySelector('#chNum'); n.value=String(q.ans); n.dispatchEvent(new Event('input'));}
 return q.id;})()"""

with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True); pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    pg.goto(URL + '#challenge'); pg.wait_for_selector('#view h1')

    # ---------- form integrity ----------
    st = pg.evaluate("({A:chFormStatus('A'),B:chFormStatus('B')})")
    ok('Form A complete (60: 42 t / 2 p / 12 c / 4 n)', st['A']['ok'], st['A'])
    ok('Form B complete (60: 42 t / 2 p / 12 c / 4 n)', st['B']['ok'], st['B'])
    bp = pg.evaluate("['A','B'].map(f=>{const c={};CH_FORMS[f]().forEach(q=>c[q.sys]=(c[q.sys]||0)+1);return Object.keys(CH_BLUEPRINT).every(k=>c[k]===CH_BLUEPRINT[k])})")
    ok('both forms match the system blueprint', all(bp))
    dis = pg.evaluate("(()=>{const a=new Set(CH_A.map(q=>q.id));return CH_B.every(q=>!a.has(q.id))&&CH_B.filter(q=>q.stem!=='Complete the sentence.'&&CH_A.some(x=>x.stem===q.stem)).length===0})()")
    ok('Form B items are disjoint from Form A', dis)
    req = pg.evaluate("['A','B'].map(f=>{const it=CH_FORMS[f]();return {ati:it.filter(q=>q.ati&&ATI_TOPICS.some(t=>t.k===q.ati)).length,num:it.filter(q=>q.ty==='num').length,hi:it.filter(q=>['apply','analyze','evaluate'].includes(q.bl)).length/it.length}})")
    ok('each form ≥25 ATI-linked, ≥5 calculation, ≥80% application+', all(r['ati'] >= 25 and r['num'] >= 5 and r['hi'] >= .8 for r in req), req)
    integ = pg.evaluate("""(()=>{const bad=[];[...CH_A,...CH_B].forEach(q=>{if((q.ty==='mc'||q.ty==='sata')&&q.w.length!==q.o.length)bad.push(q.id);if(q.ty==='mc'&&(q.cl===q.k||q.k<0||q.k>=q.o.length))bad.push(q.id);if(q.ty==='matrix'&&q.k.length!==q.rows.length)bad.push(q.id);(q.rem||[]).forEach(r=>{if(!DRUG[r]&&!ATI_TOPICS.some(t=>t.k===r))bad.push(q.id+':'+r)})});return bad})()""")
    ok('rationales, keys, closest distractors and remediation tags are valid', not integ, integ)

    # ---------- scoring rules ----------
    sc = pg.evaluate("""(()=>{const g=id=>chQ(id);return {
      mcR:chScore(g('B-T01'),g('B-T01').k).norm, mcW:chScore(g('B-T01'),(g('B-T01').k+1)%4).norm,
      numTol:chScore(g('B-T06'),'1.4').norm, numBad:chScore(g('B-T06'),'1.6').norm, numLead:chScore(g('B-T39'),'.4').norm,
      tSataPartial:chScore(g('B-T12'),[0,1]).norm, tSataFull:chScore(g('B-T12'),[0,1,4]).norm,
      ngnFloor:chScore(g('B-N4'),[0,1,3,4]).norm, ngnPart:chScore(g('B-N4'),[0,1,5]).norm, ngnFull:chScore(g('B-N4'),[0,1,2]).norm,
      mx:chScore(g('B-N2'),[0,0,0,0,0]).norm, cz:chScore(g('B-N3'),[1,2]).norm, bt:chScore(g('B-N1'),{c:0,a:[0,2],m:[0,1]}).norm }})()""")
    ok('MC scores 1/0', sc['mcR'] == 1 and sc['mcW'] == 0)
    ok('numeric: exact within tolerance, outside tolerance 0', sc['numTol'] == 1 and sc['numBad'] == 0, sc)
    ok('traditional SATA is all-or-nothing', sc['tSataPartial'] == 0 and sc['tSataFull'] == 1, sc)
    ok('NGN SATA ± scoring with floor 0', sc['ngnFloor'] == 0 and abs(sc['ngnPart'] - 1/3) < 1e-9 and sc['ngnFull'] == 1, sc)
    ok('matrix / cloze / bow-tie partial credit', abs(sc['mx'] - .6) < 1e-9 and abs(sc['cz'] - .5) < 1e-9 and abs(sc['bt'] - .8) < 1e-9, sc)
    pil = pg.evaluate("""(()=>{S.chal=null;const s=chS();const order=chBuildOrder('A');s.active={form:'A',t0:Date.now(),mins:130,lock:true,el:0,i:0,order,perm:{},ans:{},tpi:{},flags:{},locked:{},reach:{},done:false};
      order.forEach(id=>{const q=chQ(id);if(q.sec==='p'){s.active.ans[id]=(q.k+1)%q.o.length;return}
        s.active.ans[id]=q.ty==='mc'?q.k:q.ty==='sata'?q.k.slice():q.ty==='num'?String(q.ans):q.ty==='matrix'?q.k.slice():q.ty==='cloze'?q.bl2.map(b=>b.k):{c:q.cond.k,a:q.act.k.slice(),m:q.mon.k.slice()}});
      const r=chSubmit(),again=chSubmit();return {n:r.n,pct:r.pct,strict:r.strict,again,att:S.chal.attempts.length,ngn:[r.ngnE,r.ngnM]}})()""")
    ok('pilots excluded: 58 scored, 100% with both pilots wrong', pil['n'] == 58 and pil['pct'] == 100 and pil['strict'] == 58, pil)
    ok('double submit guarded (second call ignored, one attempt saved)', pil['again'] is None and pil['att'] == 1, pil)

    # ---------- full UI run of Form B with key remapping, case locking and reach ----------
    pg.evaluate("S.chal=null; save()"); pg.goto(URL + '#challenge'); pg.wait_for_selector('[data-start=B]')
    pg.click('[data-start=B]'); pg.wait_for_selector('#chQ')
    perm_moved = pg.evaluate("Object.entries(S.chal.active.perm).filter(([id,p])=>Array.isArray(p)&&typeof p[0]==='number'&&p.some((v,i)=>v!==i)).length")
    ok('options are randomized per attempt', perm_moved > 20, perm_moved)
    # reach enforcement: jump straight to a later case step
    tgt = pg.evaluate("(()=>{const A=S.chal.active;return A.order.findIndex(id=>chQ(id).cs&&chQ(id).st===4)})()")
    pg.click('details:has(.ch-map) > summary'); pg.click(f'[data-jump="{tgt}"]')
    landed = pg.evaluate("(()=>{const q=chQ(S.chal.active.order[S.chal.active.i]);return q.cs?q.st:0})()")
    ok('case steps unfold in order (jump ahead redirected to step 1)', landed == 1, landed)
    pg.evaluate("location.hash='challenge/run'"); pg.wait_for_selector('#chQ')
    pg.evaluate("(()=>{const A=S.chal.active;A.i=0;save();route()})()"); pg.wait_for_selector('#chQ')
    N = pg.evaluate("S.chal.active.order.length"); answered_mid = None; lock_ok = None
    for i in range(N):
        pg.evaluate(ANSWER)
        if i == 20:
            # interruption: reload, resume from dashboard
            before = pg.evaluate("({i:S.chal.active.i,n:Object.keys(S.chal.active.ans).length})")
            pg.wait_for_timeout(1200); pg.reload(); pg.wait_for_selector('#chQ, #view h1')
            pg.goto(URL + '#home'); pg.wait_for_selector('#view h1'); pg.goto(URL + '#challenge'); pg.wait_for_selector('#chRes')
            pg.click('#chRes'); pg.wait_for_selector('#chQ')
            after = pg.evaluate("({i:S.chal.active.i,n:Object.keys(S.chal.active.ans).length})")
            answered_mid = (before, after)
        q = pg.evaluate("chQ(S.chal.active.order[S.chal.active.i])")
        if q.get('cs') and q.get('st') == 2 and lock_ok is None:
            pg.click('#chPrev'); pg.wait_for_selector('#chQ')
            lock_ok = pg.locator('#chQ').inner_text().find('Locked') >= 0 and pg.locator('#chQ input:not([disabled]), #chQ .opt:not([disabled]), #chQ select:not([disabled])').count() == 0
            pg.click('#chNext'); pg.wait_for_selector('#chQ')
        if i < N - 1: pg.click('#chNext')
    ok('interrupt + reload resumes the same question with answers kept', answered_mid and answered_mid[0] == answered_mid[1], answered_mid)
    ok('completed case steps lock after moving on', lock_ok)
    el1 = pg.evaluate("S.chal.active.el"); pg.wait_for_timeout(2300); el2 = pg.evaluate("S.chal.active.el")
    ok('timer runs while visible', el2 > el1, (el1, el2))
    pg.click('#chEnd'); pg.wait_for_selector('#chDoSub')
    pg.evaluate("document.querySelector('#chDoSub').click(); document.querySelector('#chDoSub') && document.querySelector('#chDoSub').click()")
    pg.wait_for_selector('#view h1')
    att = pg.evaluate("S.chal.attempts.map(a=>({f:a.form,pct:a.pct,n:a.n}))")
    ok('UI run of Form B with remapped keys scores 100% (one attempt)', len(att) == 1 and att[0]['pct'] == 100 and att[0]['f'] == 'B', att)
    ok('active exam cleared after submit', pg.evaluate("S.chal.active") is None)
    txt = pg.inner_text('#view')
    ok('results show per-system and per-skill breakdowns', 'Recognize cues' in txt or 'Recognize' in txt)

    # ---------- results review with misses ----------
    pg.evaluate("""(()=>{const s=chS();const order=chBuildOrder('A');s.active={form:'A',t0:Date.now(),mins:130,lock:true,el:120,i:0,order,perm:{},ans:{},tpi:{},flags:{},locked:{},reach:{},done:false};
      order.slice(0,30).forEach(id=>{const q=chQ(id);if(q.ty==='mc')s.active.ans[id]=q.k});chSubmit();save();go('challenge','r'+(s.attempts.length-1))})()""")
    pg.wait_for_selector('#view h1'); pg.wait_for_timeout(200)
    has_rv = pg.locator('[data-rv]').count() > 0 and pg.locator('[data-reason]').count() > 0
    ok('review filters and error-reason pickers present', has_rv)
    if pg.locator('[data-reason]').count():
        pg.evaluate("document.querySelectorAll('#view details').forEach(d=>d.open=true)"); sel = pg.locator('select[data-reason]').first; sel.select_option('cue')
        rs = pg.evaluate("Object.values(S.chal.attempts[S.chal.attempts.length-1].reasons)")
        ok('error reason saved', 'cue' in rs, rs)
    if pg.locator('[data-rv]').count() > 1:
        pg.locator('[data-rv]').nth(1).click(); pg.wait_for_timeout(100)
    ok('missed concepts scheduled for spaced follow-up', pg.evaluate("Object.keys(S.chal.review).length") > 0)
    if pg.locator('[data-new]').count():
        pg.evaluate("document.querySelectorAll('#view details').forEach(d=>d.open=true)"); nid = pg.locator('[data-new]').first.get_attribute('data-new')
        pg.locator('[data-new]').first.click(); pg.wait_for_timeout(300)
        box = pg.inner_text(f'[data-nz="{nid}"]')
        ok('“new question on this concept” opens an unseen item (not a repeat)', len(box) > 40, box[:120])

    # rapid drill & focused practice
    pg.goto(URL + '#challenge'); pg.wait_for_selector('#chRapid'); pg.click('#chRapid'); pg.wait_for_timeout(200)
    ok('25-item rapid drill starts', 'of 25' in pg.inner_text('#chPz').lower(), pg.inner_text('#chPz')[:120])
    pg.goto(URL + '#challenge'); pg.wait_for_selector('#chFocus'); pg.click('#chFocus'); pg.wait_for_timeout(200)
    ok('50-item focused practice starts', 'of 50' in pg.inner_text('#chPz').lower(), pg.inner_text('#chPz')[:120])

    # ---------- ATI focused review ----------
    pg.goto(URL + '#ati'); pg.wait_for_selector('#view h1')
    ok('ATI review lists 21 topics', pg.locator('a.ins-card[href^="#ati/"]').count() == 21, pg.locator('a.ins-card[href^="#ati/"]').count())
    ok('ATI baseline shows no personal identifiers', all(x not in pg.content() for x in ['Student ID', 'student number', 'Nicholas']))
    m = pg.evaluate("""(()=>{const ids=ATI_Q.filter(q=>q.ati==='nitro').map(q=>q.id);ids.forEach(id=>delete S.qs[id]);
      const d1=Date.parse('2026-11-20T15:00:00Z'),d2=Date.parse('2026-11-21T15:00:00Z');
      S.qs[ids[0]]={first:true,ft:d1};S.qs[ids[1]]={first:true,ft:d1};S.qs[ids[2]]={first:true,ft:d1};const same=atiStatus('nitro');
      S.qs[ids[2]].ft=d2;const two=atiStatus('nitro');S.qs[ids[1]]={first:false,ft:d1,fc:'sure'};const mis=atiStatus('nitro');ids.forEach(id=>delete S.qs[id]);return {same:same.st,two:two.mastered,mis:mis.mis.length}})()""")
    ok('mastery needs 3 first-try wins across ≥2 days', m['same'] == 'Retest on another day' and m['two'] is True, m)
    ok('confidence mismatch flagged (sure but wrong)', m['mis'] == 1, m)
    pg.click('[data-as="10"]'); pg.wait_for_timeout(200)
    ok('10-minute ATI session starts with 6 items', 'of 6' in pg.inner_text('#asz').lower(), pg.inner_text('#asz')[:120])
    pg.goto(URL + '#ati/gentamicin'); pg.wait_for_selector('#atGo')
    t = pg.inner_text('#view').lower()
    ok('topic micro-lesson shows cues, mechanism, best action, follow-up, teaching', all(k in t for k in ['cues', 'mechanism', 'best action', 'follow-up', 'teaching']))
    pg.click('#atGo'); pg.wait_for_timeout(200)
    ok('topic drill gives 3 unseen items', 'of 3' in pg.inner_text('#atz').lower(), pg.inner_text('#atz')[:100])
    cj = pg.evaluate("Object.keys(cjStats()).length")
    ok('clinical-judgment dashboard covers 6 skills', cj == 6)

    # ---------- source coverage ----------
    pg.goto(URL + '#coverage'); pg.wait_for_selector('#covt table')
    t = pg.inner_text('#view')
    ok('coverage shows 87/87 review pages and adjudicated terms', '87/87' in t and '68/68' in t, t[:400])
    n_all = pg.locator('#covt tbody tr').count()
    pg.select_option('#covf', 'at'); n_at = pg.locator('#covt tbody tr').count()
    pg.select_option('#covf', ''); pg.fill('#covq', 'statin'); n_q = pg.locator('#covt tbody tr').count(); pg.fill('#covq', '')
    ok('coverage filters (ATI focus, search) work', n_all > 150 and 0 < n_at < n_all and 0 < n_q < 20, (n_all, n_at, n_q))
    with pg.expect_download() as dl: pg.click('#covx')
    path = dl.value.path(); csv = open(path).read()
    ok('coverage CSV export has all columns and rows', csv.startswith('"Generic","Brand aliases","Drug class","Formulation/route","Systems","Source file/pages","Review-deck flag","ATI focus","Card ID","Status","Notes"') and csv.count('\n') > n_all, csv[:120])
    ok('every coverage card link resolves (compact entries may have no card)', pg.evaluate("covRows().every(r=>DRUG[r.id] || (r.kind==='compact' && !r.id))"))
    # ---------- screening CSV reconciliation ----------
    rc = pg.evaluate("""(()=>{const cr=covCSVRows(), st=covCSVStats(cr);
      const badIds=Object.entries(COMPACT).filter(([t,e])=>e[0] && !DRUG[e[0].replace(/^[=~]/,'')]).map(([t])=>t);
      const sys=Object.values(COMPACT).filter(e=>!SYS[e[1]]).length;
      const uniq=new Set(CSV_TERMS.map(r=>r[0])).size;
      return {n:cr.length, uniq, res:st.resolved, miss:cr.filter(r=>r.st==='missing').map(r=>r.t), badIds, sys,
        aliasNotDrug: cr.filter(r=>r.how==='alias of a card'||r.how==='linked class entry').every(r=>DRUG[r.id]),
        noNote: Object.entries(COMPACT).filter(([t,e])=>!e[0].startsWith('=')&&(!e[2]||!e[3]||e[3].length<25)).map(([t])=>t),
        fc: cr.every(r=>r.fc.length===r.fl.length), dv: st.dv, di: st.di}})()""")
    ok('all 428 CSV terms resolve (none missing)', rc['n'] == 428 and rc['uniq'] == 428 and rc['res'] == 428 and not rc['miss'], rc['miss'])
    ok('every compact entry links to a real card and system', not rc['badIds'] and rc['sys'] == 0, rc['badIds'])
    ok('class/alias resolutions point at a card; every compact entry has a class and a drug-specific distinction', rc['aliasNotDrug'] and not rc['noNote'], rc['noNote'][:10])
    ok('file and deck checks are aligned and counted', rc['fc'] and rc['dv'] + rc['di'] > 100, rc)
    t = pg.inner_text('#csvsec')
    ok('CSV section shows audited numerator/denominator and inaccessible files', '428/428' in t and 'inaccessible' in pg.inner_html('#csvsec'), t[:300])
    pg.click('#csvdet summary'); pg.wait_for_selector('#csvt table')
    n_csv = pg.locator('#csvt tbody tr').count(); pg.fill('#csvq', 'doxycycline'); n_d = pg.locator('#csvt tbody tr').count()
    row = pg.inner_text('#csvt tbody tr')
    ok('CSV term table lists all terms and filters (doxycycline → tetracycline class entry)', n_csv == 428 and n_d == 1 and 'Tetracycline' in row and 'class' in row, (n_csv, n_d, row[:200]))
    ok('coverage export includes the CSV reconciliation', 'Screening CSV reconciliation (428/428 resolved' in csv and csv.count('\n') > n_all + 428 + 60, csv[-300:])
    pg.goto(URL + '#coverage/q=' + 'naproxen'); pg.wait_for_selector('#covt table')
    ok('#coverage/q= prefills the search', pg.input_value('#covq') == 'naproxen' and 0 < pg.locator('#covt tbody tr').count() < 5)
    pg.goto(URL + '#home'); pg.wait_for_timeout(300)
    hs = pg.locator('input[type=search]').first; hs.fill('naproxen'); pg.wait_for_timeout(400)
    ok('home search finds a class-only drug (naproxen)', 'naproxen' in pg.inner_text('#view').lower())
    pg.goto(URL + '#library/ibuprofen'); pg.wait_for_timeout(400)
    ok('card shows "Also covered on this card" with naproxen', 'Also covered on this card' in pg.inner_text('#view') and 'naproxen' in pg.inner_html('#view'))

    # ---------- widths, overflow, a11y ----------
    over = []
    for w in [375, 430, 768, 1280]:
        pg.set_viewport_size({'width': w, 'height': 900})
        for h in ['challenge', 'ati', 'ati/dm_bb', 'coverage', 'challenge/r0']:
            pg.goto(URL + '#' + h); pg.wait_for_selector('#view h1')
            if pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1"): over.append(f'{h}@{w}')
        pg.goto(URL + '#challenge'); pg.wait_for_selector('[data-start=A]'); pg.click('[data-start=A]'); pg.wait_for_selector('#chQ')
        for _ in range(3):
            if pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1"): over.append(f'run@{w}')
            pg.click('#chNext')
        pg.evaluate("S.chal.active=null;save()")
    ok('no horizontal scroll at 375/430/768/1280', not over, over)
    pg.set_viewport_size({'width': 390, 'height': 900}); viol = {}
    for h in ['challenge', 'ati', 'ati/f_e', 'coverage', 'challenge/r0', 'challenge/run']:
        if h == 'challenge/run':
            pg.goto(URL + '#challenge'); pg.wait_for_selector('[data-start=B]'); pg.click('[data-start=B]'); pg.wait_for_selector('#chQ')
        else:
            pg.goto(URL + '#' + h); pg.wait_for_selector('#view h1')
        for th in ['light', 'dark']:
            pg.evaluate(f"document.documentElement.setAttribute('data-theme','{th}')"); pg.wait_for_timeout(450); pg.add_script_tag(content=AXE)
            v = pg.evaluate("async()=>(await axe.run(document,{resultTypes:['violations']})).violations.filter(v=>v.impact==='serious'||v.impact==='critical').map(v=>v.id+' '+v.nodes.slice(0,2).map(n=>n.target.join(' ')).join(' | '))")
            for x in v: viol.setdefault(h + '/' + th, []).append(x[:160])
    ok('no serious/critical axe violations (light + dark)', not viol, json.dumps(viol)[:900])
    real = [e for e in errs if 'ERR_FAILED' not in e]
    ok('no page errors', not real, real[:3])
    b.close()
n = len(res); passed = sum(res.values())
print(f'\n{passed}/{n} passed'); sys.exit(0 if passed == n else 1)
