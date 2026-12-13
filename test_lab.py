"""PHARM MASTER 2.4 — Lab Values Master Lab tests."""
import json
from playwright.sync_api import sync_playwright
html = open('pharm-master.html').read()
open('/tmp/claude-0/tl.html', 'w').write('<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"></head><body style="margin:0">' + html + '</body></html>')
AXE = open('audit/node_modules/axe-core/axe.min.js').read()
URL = 'file:///tmp/claude-0/tl.html'
res = {}; errs = []
def ok(k, v, extra=''):
    res[k] = bool(v); print(('PASS ' if v else 'FAIL ') + k + (('  ' + str(extra)[:600]) if extra and not v else ''))

# answer the current Quiz question with its key (tutor mode needs a confidence pick, then Check)
ANS = r"""((tutor)=>{const qq=document.querySelector('.q.card'); if(!qq) return 'none';
 const lab=qq.querySelector('.label').textContent; return lab;})"""
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True); pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    pg.goto(URL + '#labs'); pg.wait_for_selector('.lab-tiles')

    def quiz_item():
        return pg.evaluate("""(()=>{const lbl=document.querySelector('.q.card .label').textContent; const stem=document.querySelector('.q.card .q-stem').textContent;
          const q=[...LAB_Q,...LAB_VAR].find(x=>x.stem===stem); return q?{id:q.id,fmt:q.fmt,key:q.key}:{id:null,stem}})()""")
    def answer_tutor(right=True):
        it = quiz_item(); fmt = it['fmt']
        if fmt == 'mc':
            k = it['key'] if right else (it['key'] + 1) % 3
            pg.click(f'.q.card .opt[data-o="{k}"]')
        elif fmt == 'sata':
            for k in it['key']: pg.click(f'.q.card .opt[data-o="{k}"]')
        elif fmt == 'order':
            for _ in range(12):
                cur = pg.evaluate("[...document.querySelectorAll('.q.card ol.ord li .t')].map(x=>x.textContent)")
                want = pg.evaluate(f"QBYID['{it['id']}'].opts")
                if cur == want: break
                for pos in range(1, len(cur)):
                    if want.index(cur[pos]) < want.index(cur[pos - 1]):
                        pg.click(f'.q.card [data-up="{pos}"]'); break
        elif fmt == 'matrix':
            for r, c in enumerate(it['key']): pg.check(f'.q.card input[data-r="{r}"][data-c="{c}"]')
        elif fmt == 'bowtie':
            q = pg.evaluate(f"(({{condKey,actKey,monKey}})=>({{condKey,actKey,monKey}}))(QBYID['{it['id']}'])")
            pg.click(f'.q.card .opt[data-bt="c"][data-o="{q["condKey"]}"]')
            for k in q['actKey']: pg.click(f'.q.card .opt[data-bt="a"][data-o="{k}"]')
            for k in q['monKey']: pg.click(f'.q.card .opt[data-bt="m"][data-o="{k}"]')
        if pg.locator('.q.card [data-conf="sure"]').count(): pg.click('.q.card [data-conf="sure"]')
        pg.click('.q.card [data-act="check"]')
        return it

    # ---------- structure & data ----------
    t = pg.inner_text('#view')
    ok('Lab Lab reachable from main navigation and home', pg.locator('.nav a[href="#labs"]').count() == 1 and 'LAB VALUES MASTER LAB' in t)
    pg.goto(URL + '#home'); pg.wait_for_selector('#view h1')
    ok('home links to the Lab Lab', pg.locator('#view a[href="#labs"]').count() >= 1)
    pg.goto(URL + '#labs'); pg.wait_for_selector('.lab-tiles')
    ok('dashboard shows the six primary learning options', pg.locator('.lab-tile').count() == 6)
    d = pg.evaluate("""(()=>{const miss=[];LABS.forEach(l=>{if(!l.rng||!l.what||!l.mem||!l.src.length||!l.nurse.length||!l.scen||!l.scenA||!LAB_KIND[l.kind])miss.push(l.id)});
      const top=LAB_TOP20.filter(id=>!LAB[id]||!LAB[id].rng||(!LAB[id].low.length&&!LAB[id].high.length));
      const cats=Object.fromEntries(LAB_CATS.map(c=>[c[0],LABS.filter(l=>l.cat===c[0]).length]));
      const need=['wbc','anc','lymph','eos','rbc','hgb','hct','plt','mcv','na','k','ca','ica','mg','phos','cl','co2','bun','cr','egfr','bunratio','usg','uacr','uprot','uo','ast','alt','alp','bili','alb','tprot','pt','inr','aptt','antixa','fib','ddimer','fglu','rglu','a1c','tsh','ft4','t3','cort','acth','ph','paco2','hco3','pao2','sao2','be','trop','bnp','lact','chol','ldl','hdl','tg','nh3','sosm','uosm','preg','lith','dig','phen','vpa','theo','gent','vanc'].filter(x=>!LAB[x]);
      const rxMiss=LAB_Q.filter(q=>!q.rx||['best','second','cue','lab','med','out'].some(k=>!q.rx[k])).map(q=>q.id);
      return {miss,top,cats,need,rxMiss,nq:LAB_Q.length,nfmt:new Set(LAB_Q.map(q=>q.fmt)).size,calc:[...LAB_Q,...LAB_VAR].filter(q=>q.calc).length,cases:LAB_CASES.length}})()""")
    ok('every lab card has range, kind, explanation, nursing actions, scenario, memory aid and a source', not d['miss'], d['miss'])
    ok('all requested labs exist across the 9 categories', not d['need'] and all(v > 0 for v in d['cats'].values()), (d['need'], d['cats']))
    ok('top-20 Pharm HESI labs all have ranges and low/high content', not d['top'] and pg.evaluate('LAB_TOP20.length') == 20, d['top'])
    ok('≥ 60 original items, 5 formats, calculations and 6 unfolding cases', d['nq'] >= 60 and d['nfmt'] == 5 and d['calc'] >= 10 and d['cases'] == 6, d)
    ok('every written item explains best, runner-up, cue, lab, medication and outcome', not d['rxMiss'], d['rxMiss'])

    # abnormal-value items are judged against the interval printed in the item
    fl = pg.evaluate("""LAB_VAR.filter(q=>q.ref).map(q=>{const [lo,hi]=q.ref,v=q.val,k=v<lo?0:v>hi?2:1; return {id:q.id,ok:k===q.key && q.stem.includes(labFmt(lo)) && q.stem.includes(labFmt(hi)) && q.stem.includes(labFmt(v))}}).filter(x=>!x.ok).map(x=>x.id)""")
    ok('flag-the-value variants use the item\'s own reference interval', not fl and pg.evaluate("LAB_VAR.filter(q=>q.ref).length") > 80, fl)
    uo = pg.evaluate("LAB_VAR.filter(q=>q.id.startsWith('lab-calc-uo')).map(q=>({s:q.stem,o:q.opts[q.key],v:q.val}))")
    import re
    bad = []
    for x in uo:
        kg, ml, h = map(int, re.findall(r'(\d+)-kg adult had (\d+) mL of urine in (\d+) hours', x['s'])[0])
        if abs(round(ml / h / kg, 2) - x['v']) > 1e-9 or not x['o'].startswith(str(x['v'])): bad.append(x)
    anc = pg.evaluate("LAB_VAR.filter(q=>q.id.startsWith('lab-calc-anc')).map(q=>({s:q.stem,v:q.val}))")
    for x in anc:
        w, s, bd = re.findall(r'WBC ([\d,]+)/mm³ with (\d+)% segmented neutrophils and (\d+)% bands', x['s'])[0]
        if round(int(w.replace(',', '')) * (int(s) + int(bd)) / 100) != x['v']: bad.append(x)
    ok('urine-output and ANC calculations verified independently', not bad and len(uo) == 6 and len(anc) == 5, bad)
    ab = pg.evaluate("ABG_EX.map(x=>abgInterp(x[1],x[2],x[3]).res)")
    want = ['Respiratory acidosis, uncompensated', 'Metabolic alkalosis, partially compensated', 'Metabolic acidosis, partially compensated', 'Respiratory alkalosis, uncompensated', 'Respiratory acidosis, fully compensated', 'Metabolic acidosis, uncompensated', 'Normal ABG']
    extra = pg.evaluate("[abgInterp(7.30,30,15).res,abgInterp(7.44,30,19).res,abgInterp(7.25,55,18).res,abgInterp(7.48,48,34).res]")
    ok('ABG interpreter: ROME, compensation and mixed disorders', ab == want and extra == ['Metabolic acidosis, partially compensated', 'Respiratory alkalosis, fully compensated', 'Mixed (combined) respiratory and metabolic acidosis', 'Metabolic alkalosis, partially compensated'], (ab, extra))
    mx = pg.evaluate("(()=>{const q=QBYID['lab-abg3'];const t={0:'Respiratory acidosis',1:'Respiratory alkalosis',2:'Metabolic acidosis',3:'Metabolic alkalosis'};const vals=[[7.25,30,13],[7.50,28,23],[7.36,60,33],[7.31,40,18]];return vals.map((v,i)=>abgInterp(...v).res.startsWith(t[q.key[i]]))})()")
    ok('ABG matrix item key agrees with the interpreter', all(mx), mx)

    # ---------- every card renders, sources retained ----------
    cr = pg.evaluate("""(async()=>{const bad=[];for(const l of LABS){location.hash='#labs/card/'+l.id;await new Promise(r=>setTimeout(r,25));const h=document.querySelector('.lab-title');const rows=document.querySelectorAll('.lab-card table tbody tr').length;if(!h||!h.textContent.includes(l.n)||rows!==l.src.length)bad.push(l.id)}return bad})()""")
    ok('all 70 lab cards render with their source citations', not cr, cr)
    pg.goto(URL + '#labs/card/k'); pg.wait_for_selector('.lab-title')
    t = pg.inner_text('#view')
    ok('card sections: what/normal/low/high/meds/nurse/HESI/remember', all(s in t for s in ['What is it?', 'What is normal?', 'What if it is LOW?', 'What if it is HIGH?', 'Which medications affect it?', 'What should the nurse do?', 'HESI exam connection', 'Remember it']))
    ok('range graphic labels low/normal/high with text and icons', pg.locator('.lab-rb').count() >= 1 and '▼ LOW' in pg.inner_html('.lab-rb') and 'HIGH ▲' in pg.inner_html('.lab-rb'))
    ok('source disagreement shown (calcium: 8.5 vs 9.0)', '9.0–10.5' in (pg.goto(URL + '#labs/card/ca') or pg.wait_for_selector('.lab-diff') and pg.inner_text('.lab-diff')))
    pg.goto(URL + '#labs/card/k'); pg.wait_for_selector('.lab-title')
    pg.click('.lab-conn a[href="#library/furosemide"]'); pg.wait_for_timeout(500)
    t = pg.inner_text('#view')
    ok('lab → medication link opens the library card, which shows lab monitoring', 'Furosemide' in t and 'Lab monitoring' in t and 'Required lab monitoring' in t and 'Dangerous findings' in t)
    pg.click('#view .lab-medpanel a[href="#labs/card/k"]'); pg.wait_for_selector('.lab-title')
    ok('medication → lab link returns to the lab card', 'Potassium' in pg.inner_text('.lab-title'))
    pg.goto(URL + '#labs/card/k'); pg.wait_for_selector('[data-reveal]', state='attached'); pg.evaluate("document.querySelector('[data-reveal]').closest('details').open=true"); pg.click('[data-reveal]')
    ok('HESI scenario answer is hidden until revealed', pg.is_visible('.lab-ans'))

    # ---------- search & filter ----------
    pg.goto(URL + '#labs/ref'); pg.wait_for_selector('#lrg .lab-mini')
    n_all = pg.locator('#lrg .lab-mini').count(); pg.fill('#lrq', 'lithium'); n_li = pg.locator('#lrg .lab-mini').count(); pg.fill('#lrq', '')
    pg.click('[data-c="coag"]'); n_co = pg.locator('#lrg .lab-mini').count()
    ok('library search (by drug) and category filter', n_all == 70 and 1 <= n_li < 12 and n_co == 6, (n_all, n_li, n_co))
    pg.click('[data-c=""]')

    # ---------- high vs low ----------
    pg.goto(URL + '#labs/hl/na'); pg.wait_for_selector('.lab-hl'); pg.wait_for_selector('#hlq .q-stem')
    ok('high vs low: two columns + physiology + scenario question', pg.locator('.lab-hlcol').count() == 2 and 'Why' in pg.inner_text('.lab-why') and pg.locator('#hlq .q-stem').count() == 1)

    # ---------- meds tab ----------
    pg.goto(URL + '#labs/meds/lithium'); pg.wait_for_selector('.lab-medpanel')
    t = pg.inner_text('#view')
    ok('meds & labs: lithium panel lists level, Na, renal, thyroid', all(x in t for x in ['Li', 'Na⁺', 'TSH', 'Required lab monitoring', 'Patient teaching']))
    ok('no invented routine tests: acetaminophen and enoxaparin panels say routine labs aren\'t needed', 'No routine labs' in pg.evaluate("DRUG_LABS.acetaminophen.req") and 'NOT needed' in pg.evaluate("DRUG_LABS.enoxaparin.req") and 'NOT used' in pg.evaluate("DRUG_LABS.apixaban.req"))

    # ---------- case: full UI run ----------
    pg.goto(URL + '#labs/case/cs1'); pg.wait_for_selector('[data-go]')
    ok('case shows MAR-style record and a lab trend graph', pg.locator('.mar').count() == 1 and pg.locator('.lab-trend svg').count() == 1)
    pg.click('[data-go]'); pg.wait_for_selector('.q.card')
    for step in range(6):
        answer_tutor(True)
        pg.wait_for_selector('.q.card .fb')
        if step == 0: ok('tutor feedback shows the structured rationale', 'Why the runner-up is less appropriate' in pg.inner_text('.q.card .fb') and 'Improvement looks like' in pg.inner_text('.q.card .fb'))
        pg.click('.q.card [data-act="next"]')
    pg.wait_for_timeout(300)
    ok('6-step case scores 100% when answered correctly', '100%' in pg.inner_text('#lcs'), pg.inner_text('#lcs')[:200])

    # ---------- exam scoring ----------
    pg.goto(URL + '#labs/exam'); pg.wait_for_selector('[data-ln="10"]'); pg.click('[data-ln="10"]'); pg.wait_for_selector('.q.card')
    right = 0
    for k in range(10):
        it = quiz_item()
        if it['fmt'] == 'mc' and k % 3 != 2: pg.click(f'.q.card .opt[data-o="{it["key"]}"]'); right += 1
        elif it['fmt'] == 'mc': pg.click(f'.q.card .opt[data-o="{(it["key"] + 1) % len(pg.evaluate("QBYID[%r].opts" % it["id"]))}"]')
        pg.click('.q.card [data-act="next"]' if k < 9 else '.q.card [data-act="submit"]')
    pg.click('#doSub'); pg.wait_for_timeout(400)
    sc = pg.evaluate("S.labs.exams.slice(-1)[0]")
    ok('LAB exam scores accurately and saves history', sc and sc['n'] == 10 and sc['score'] == round(100 * right / 10), (sc, right))
    pg.goto(URL + '#labs/exam'); pg.wait_for_selector('[data-ln]')
    ok('exam offers 10/20/30/50 questions', all(pg.locator(f'[data-ln="{n}"]').count() == 1 for n in (10, 20, 30, 50)))

    # ---------- flashcards ----------
    pg.goto(URL + '#labs/fc'); pg.wait_for_selector('[data-deck="top"]'); pg.click('[data-deck="top"]'); pg.wait_for_selector('.lab-fc')
    dis1 = pg.is_disabled('[data-show]'); pg.fill('#lfa', 'x'); dis2 = pg.is_disabled('[data-show]'); pg.fill('#lfa', 'three point five'); dis3 = pg.is_disabled('[data-show]')
    pg.click('[data-cf="unsure"]'); dis4 = pg.is_disabled('[data-show]')
    ok('flashcard answer stays hidden until you type an attempt and rate confidence', dis1 and dis2 and dis3 and not dis4 and pg.locator('.lab-fc-a').count() == 0)
    pg.click('[data-show]'); pg.wait_for_selector('.lab-fc-a')
    first = pg.evaluate("labFCAll().find(c=>document.querySelector('.lab-fc-q').textContent===c.v[0][0]||document.querySelector('.lab-fc-q').textContent===c.v[1][0]).id")
    pg.click('[data-g="miss"]'); pg.wait_for_selector('.lab-fc-q')
    r1 = pg.evaluate(f"S.labs.fc['{first}']")
    ok('missed card: saved separately (✗, confidence), box 0, due soon, next variant', r1 and r1['w'] == 1 and r1['box'] == 0 and r1['v'] == 1 and r1['conf']['unsure'] == 1, r1)
    pg.fill('#lfa', 'answer'); pg.click('[data-cf="sure"]'); pg.click('[data-show]'); pg.click('[data-g="got"]'); pg.wait_for_timeout(200)
    got = pg.evaluate("Object.values(S.labs.fc).filter(r=>r.c===1).length")
    ok('correct card advances a review box', got == 1)
    pg.wait_for_timeout(1200); pg.reload(); pg.wait_for_selector('#view h1')
    ok('flashcard history persists after reload', pg.evaluate(f"!!(S.labs && S.labs.fc['{first}'] && S.labs.fc['{first}'].w===1)"))
    ok('opening cards never counts as mastery (box 3+ only from grades)', pg.evaluate("Object.values(S.labs.fc).every(r=>r.box<3)"))

    # ---------- quick sheet ----------
    pg.goto(URL + '#labs/sheet'); pg.wait_for_selector('.lab-sheet-row')
    n_all = pg.locator('.lab-sheet-row').count(); pg.check('#lstop'); n_top = pg.locator('.lab-sheet-row').count()
    pg.check('#lshide'); hid = pg.locator('.rg.hid').count(); pg.locator('.rg.hid').first.click(); hid2 = pg.locator('.rg.hid').count()
    ok('quick sheet: all labs, Top-20 filter, hide values and tap-to-reveal', n_all == 70 and n_top == 20 and hid == 20 and hid2 == 19, (n_all, n_top, hid, hid2))
    ok('quick sheet flags variable values (drug targets, goals, lab-specific)', pg.locator('.lab-sheet-row .chip').count() >= 5)

    # ---------- ABG UI, remediation, sessions, levels ----------
    pg.goto(URL + '#labs/abg'); pg.wait_for_selector('#abs li')
    pg.fill('#ab1', '7.52'); pg.fill('#ab2', '47'); pg.fill('#ab3', '35'); pg.click('#abgo')
    ok('ABG screen builds the interpretation step by step', 'Metabolic alkalosis, partially compensated' in pg.inner_text('#abs') and pg.locator('#abs li').count() >= 3)
    pg.goto(URL + '#labs/fix'); pg.wait_for_selector('[data-fix]')
    ok('ATI remediation: 9 targeted lessons, scores shown as guidance', pg.locator('[data-fix]').count() == 9 and 'not a prediction' in pg.inner_text('#view').lower())
    pg.click('[data-fix="eval"]'); pg.wait_for_selector('#lxz .q.card')
    ok('remediation practice starts', pg.locator('#lxz .q-stem').count() == 1)
    pg.goto(URL + '#labs'); pg.wait_for_selector('[data-ls="5"]'); pg.click('[data-ls="5"]'); pg.wait_for_selector('#lsz .q.card')
    ok('5-minute session starts with 5 items', 'of 5' in pg.inner_text('#lsz .q.card .label').lower())
    pg.goto(URL + '#labs/crit'); pg.wait_for_selector('[data-lvl]')
    ok('critical challenge: 4 levels with cases and drills', pg.locator('[data-lvl]').count() == 4 and pg.locator('a[href^="#labs/case/"]').count() == 6)
    pg.click('[data-lvl="Beginner"]'); pg.wait_for_selector('#lcz .q.card')
    ok('level drill starts', pg.locator('#lcz .q-stem').count() == 1)
    pg.goto(URL + '#labs'); pg.wait_for_selector('.lab-catrow')
    ok('dashboard shows mastery by category, due cards and missed items', pg.locator('.lab-catrow').count() == 9 and 'due' in pg.inner_text('#view') and 'missed' in pg.inner_text('#view').lower())
    ok('other app areas still route (insulin, challenge, coverage)', all((pg.goto(URL + '#' + h) or pg.wait_for_selector('#view h1') or True) and 'Something went wrong' not in pg.inner_text('#view') for h in ['insulin', 'challenge', 'coverage', 'library/digoxin', 'math']))

    # ---------- widths, a11y ----------
    over = []
    for w in (375, 430, 768, 1280):
        pg.set_viewport_size({'width': w, 'height': 900})
        for h in ['labs', 'labs/ref', 'labs/card/k', 'labs/hl/k', 'labs/meds/digoxin', 'labs/case/cs4', 'labs/fc', 'labs/exam', 'labs/sheet', 'labs/abg', 'labs/fix', 'library/furosemide']:
            pg.goto(URL + '#' + h); pg.wait_for_timeout(120)
            sw = pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
            if sw > 1: over.append((w, h, sw))
    ok('no horizontal scroll at 375/430/768/1280', not over, over)
    pg.set_viewport_size({'width': 390, 'height': 844})
    viol = []
    for theme in ('light', 'dark'):
        for h in ['labs', 'labs/card/k', 'labs/hl/k', 'labs/meds/lithium', 'labs/case/cs1', 'labs/sheet', 'labs/abg', 'labs/fc']:
            pg.goto(URL + '#' + h); pg.evaluate(f"document.documentElement.setAttribute('data-theme','{theme}')"); pg.wait_for_timeout(1200 if 'abg' in h else 250)
            pg.add_script_tag(content=AXE)
            r = pg.evaluate("axe.run(document,{resultTypes:['violations']}).then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>({id:v.id,n:v.nodes.length,t:v.nodes[0].target})))")
            if r: viol.append((theme, h, r))
    ok('no serious/critical axe violations (light + dark)', not viol, json.dumps(viol)[:900])
    real = [e for e in errs if 'fonts' not in e]
    ok('no page errors', not real, real[:3])
    b.close()
print(f"\n{sum(res.values())}/{len(res)} passed")
