"""PHARM MASTER 3.0 — source audit, new cards, universal search, snapshot, Clinical Judgment Studio, diagrams."""
import json, re
from playwright.sync_api import sync_playwright
html = open('pharm-master.html').read()
open('/tmp/claude-0/t30.html', 'w').write('<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"></head><body style="margin:0">' + html + '</body></html>')
AXE = open('audit/node_modules/axe-core/axe.min.js').read()
URL = 'file:///tmp/claude-0/t30.html'
res = {}; errs = []
def ok(k, v, extra=''):
    res[k] = bool(v); print(('PASS ' if v else 'FAIL ') + k + (('  ' + str(extra)[:700]) if extra and not v else ''))

NEW = ["timolol", "pilocarpine", "rsvmab", "mmr", "hepbvax", "linezolid", "sumatriptan", "oxcarbazepine", "cyclosporine", "cholestyramine", "isosorbide", "pancrelipase", "bismuth", "mesalamine", "meclizine"]
OLD_STATE = {"v": 1, "schema": 2, "recent": [{"k": "drug", "id": "digoxin", "t": 1}], "days": {"2026-11-20": 3}, "mins": {"2026-11-20": 42}, "qs": {"q1": {"first": True, "ft": 1}},
             "bookmarks": ["warfarin"], "games": {"played": 4, "best": {"match": 9}}, "math": {"att": 12, "cor": 10, "recent": [], "byType": {}}, "examDate": "2026-12-19"}

with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1280, 'height': 900}); pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    # ---------- saved progress from 2.4 survives ----------
    pg.goto(URL + '#home'); pg.evaluate("s=>{localStorage.clear();localStorage.setItem('pharm-master-v1',JSON.stringify(s))}", OLD_STATE)
    pg.goto(URL + '#progress'); pg.reload(); pg.wait_for_selector('#view h1')
    st = pg.evaluate("S")
    ok('2.4 progress kept (days, minutes, bookmarks, games, math, exam date)', st['days'] == OLD_STATE['days'] and st['mins'] == OLD_STATE['mins'] and st['bookmarks'] == ['warfarin'] and st['games']['played'] == 4 and st['math']['att'] == 12 and st['examDate'] == '2026-12-19', {k: st.get(k) for k in ['days', 'mins', 'bookmarks', 'games', 'math', 'examDate']})
    ok('new cj field added without reset', st.get('cj') == {} and st['qs'].get('q1'), st.get('cj'))

    # ---------- data ----------
    d = pg.evaluate("""(n=>n.map(id=>{const d=DRUG[id];return d?{id,v:d.v,src:!!SRC[d.src[0]],refs:(d.refs||[]).map(k=>REFS[k]&&/^https:\\/\\//.test(REFS[k].u)),chain:d.chain.length,teach:!!d.teach,mon:!!d.mon,sae:!!d.sae}:{id,missing:true}}))""", NEW)
    bad = [x for x in d if x.get('missing') or x['v'] != 'P' or not x['src'] or not x['refs'] or not all(x['refs']) or x['chain'] != 3 or not (x['teach'] and x['mon'] and x['sae'])]
    ok('15 new verified cards with source page + https references', not bad and len(d) == 15, bad)
    links = pg.evaluate("Object.entries(COMPACT).filter(([t,e])=>{const id=e[0].replace(/^[=~]/,'');return id&&!DRUG[id]}).map(([t])=>t)")
    ok('every class/compact entry links to a real card', not links, links)
    thin = pg.evaluate("Object.entries(COMPACT).filter(([t,e])=>!e[0].startsWith('=')&&(!e[2]||!e[3]||e[3].length<20)).map(([t])=>t)")
    ok('every compact entry has a class and a key point', not thin, thin)
    alias = pg.evaluate("Object.entries(SEARCH_ALIAS).filter(([a,t])=>!DRUG[t]&&!COMPACT[t]).map(([a])=>a)")
    ok('every search alias resolves', not alias, alias)
    au = pg.evaluate("({n:AUDIT30.terms.length,miss:AUDIT30.terms.filter(t=>t[1]==='missing').map(t=>t[0]),src:AUDIT30.sources.length})")
    ok('audit covers 690+ terms, 25 source rows, 0 unresolved', au['n'] >= 690 and au['src'] >= 25 and not au['miss'], au)
    sq = pg.evaluate("""(n=>({orphan:ALLQ.filter(q=>q.drug&&!DRUG[q.drug]).map(q=>q.id).slice(0,5),authored:QUESTIONS.filter(q=>n.includes(q.drug)).length,gen:ALLQ.filter(q=>n.includes(q.drug)&&q.gen).length}))""", NEW)
    ok('scored questions come only from full cards (none from verify-only quick entries; none hand-authored for new cards)', not sq['orphan'] and sq['authored'] == 0, sq)

    # ---------- universal search ----------
    cases = [('lasix', 'furosemide'), ('furosimide', 'furosemide'), ('HCTZ', 'hctz'), ('coumadin', 'warfarin'), ('zofran', 'ondansetron'), ('dilantin', 'phenytoin'),
             ('amoxicilin', 'amoxicillin'), ('sertralin', 'sertraline'), ('pepto', 'bismuth'), ('Timoptic', 'timolol'), ('Synagis', 'rsvmab'), ('tylenol', 'acetaminophen')]
    miss = []
    for q, want in cases:
        top = pg.evaluate("q=>{const r=sxSearch(q,1)[0];return r?r.e.id:null}", q)
        if top != want: miss.append((q, top, want))
    ok('generic, brand, abbreviation and misspelling find the right card', not miss, miss)
    r = pg.evaluate("""(()=>({pril:sxSearch('-pril',4).map(r=>r.e.t),hk:sxSearch('hyperkalemia',1)[0].e.id,tpa:sxSearch('tPA',1)[0].e.t,
       puva:sxSearch('psoralen',1)[0].e.t,inr:sxSearch('INR',1)[0].e.k,abg:sxSearch('abg',1)[0].e.k,none:sxSearch('qzxqzx').length,
       fz:sxSearch('furosimide',1)[0].fuzzy,body:sxSearch('ototoxic').some(r=>r.e.id==='furosemide'),cls:sxSearch('beta blocker',6).some(r=>r.e.id==='metoprolol')}))()""")
    ok('class stems (-pril) list ACE inhibitors', all(re.search('pril', x, re.I) for x in r['pril']), r['pril'])
    ok('lab words: hyperkalemia → potassium lab; INR → lab', r['hk'] == 'k' and r['inr'] == 'lab', r)
    ok('abbreviations: tPA → alteplase, psoralen → methoxsalen', r['tpa'] == 'alteplase' and r['puva'] == 'methoxsalen', r)
    ok('tools searchable (abg) and nonsense returns nothing', r['abg'] == 'tool' and r['none'] == 0, r)
    ok('typo flagged as "did you mean"', r['fz'] is True)
    ok('searches adverse effects and classes', r['body'] and r['cls'], r)

    # overlay
    pg.goto(URL + '#library'); pg.wait_for_selector('#view h1')
    ok('header search button on every screen', all((pg.goto(URL + '#' + h), pg.wait_for_selector('#sxBtn'), True)[2] for h in ['home', 'math', 'labs', 'challenge', 'progress']))
    pg.goto(URL + '#math'); pg.wait_for_selector('#view h1'); pg.keyboard.press('/')
    ok('"/" opens the search dialog', pg.locator('#sxov [role=dialog]').count() == 1 and pg.evaluate("document.activeElement.id") == 'sxq')
    pg.keyboard.type('zofran'); pg.wait_for_timeout(150)
    ok('overlay shows grouped results', 'medication cards' in pg.inner_text('#sxres').lower() and pg.locator('#sxres a[href="#library/ondansetron"]').count() >= 1)
    pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    ok('Enter opens the top result', pg.evaluate("location.hash") == '#library/ondansetron' and pg.locator('#sxov').count() == 0, pg.evaluate("location.hash"))
    pg.keyboard.press('Control+k'); pg.wait_for_timeout(100)
    ok('Ctrl+K opens search', pg.locator('#sxov').count() == 1)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
    ok('Esc closes search', pg.locator('#sxov').count() == 0)
    pg.goto(URL + '#math'); pg.wait_for_selector('#view h1')
    inp = pg.locator('#view input').first
    if inp.count():
        inp.click(); pg.keyboard.type('1/2'); pg.wait_for_timeout(100)
        ok('"/" inside a text field types normally', pg.locator('#sxov').count() == 0)
    pg.goto(URL + '#home'); pg.wait_for_selector('#hq'); pg.fill('#hq', 'lasix'); pg.wait_for_timeout(150)
    ok('home search uses universal search', pg.locator('#hqres a[href="#library/furosemide"]').count() >= 1 and pg.locator('#hqres a[href="#search/lasix"]').count() == 1)
    pg.goto(URL + '#search/furosimide'); pg.wait_for_selector('#sxp')
    ok('#search page shows closest match for a typo', 'Closest match' in pg.inner_text('#view') and pg.locator('.sx-full a[href="#library/furosemide"]').count() >= 1)
    pg.fill('#sxp', 'insulin'); pg.wait_for_timeout(400)
    ok('#search page live-updates', pg.locator('.sx-full a[href="#library/lispro"]').count() >= 1 and 'insulin' in pg.evaluate("decodeURIComponent(location.hash)"))

    # ---------- snapshot ----------
    pg.goto(URL + '#library/furosemide'); pg.wait_for_selector('.snap')
    tiles = pg.locator('.snap .snap-t').count(); txt = pg.inner_text('.snap')
    ok('snapshot hero has 7 tiles (does/check/danger/labs/teach/antidote/hook)', tiles == 7, tiles)
    ok('snapshot links labs and shows audit chip', pg.locator('.snap-labs a[href="#labs/card/k"]').count() == 1 and 'course file' in txt, txt[-200:])
    pg.goto(URL + '#library/linezolid'); pg.wait_for_selector('.snap')
    pg.click('.snap-cov summary >> text=checked reference')
    ok('new card shows its checked references', pg.locator('.snap-cov a[href^="https://www.accessdata.fda.gov"]').count() >= 1)
    ok('existing 5-step lesson still renders under the snapshot', pg.locator('.steps [role=tab]').count() == 5)

    # ---------- Clinical Judgment Studio ----------
    pg.goto(URL + '#cj'); pg.wait_for_selector('.cj-case')
    ok('studio lists 8 cases and the 6 steps', pg.locator('.cj-case').count() == 8 and pg.locator('.cj-s').count() == 6)
    pg.goto(URL + '#cj/dig'); pg.wait_for_selector('.cj-q')
    keys = pg.evaluate("CJ_CASES.find(c=>c.id==='dig').q.map(q=>q.ans)")
    for i, ans in enumerate(keys):
        for a in ans: pg.check(f'input[name=cjo][value="{a}"]')
        pg.click('#cjSub'); pg.wait_for_selector('.cj-why')
        if i == 0: ok('rationale shown after submit', 'digoxin' in pg.inner_text('.cj-why').lower())
        pg.click('#cjNext' if i < len(keys) - 1 else '#cjEnd')
    pg.wait_for_timeout(200)
    ok('perfect case scores 100% and saves', '100%' in pg.inner_text('#view h1') and pg.evaluate("S.cj.dig.best") == 100)
    ok('studio results feed ATI clinical-judgment stats', pg.evaluate("cjStats().recognize.n") >= 1 and pg.evaluate("cjStats().evaluate.n") >= 1)
    sc = pg.evaluate("(()=>{const q=CJ_CASES[0].q[0];return [cjScore(q,[0,1,2,3,4]).got,cjScore(q,[0,5]).got,cjScore(q,[5]).got,cjScore(CJ_CASES[0].q[1],[0]).got,cjScore(CJ_CASES[0].q[1],[1]).got]})()")
    ok('NGN +/- scoring (floor 0) and single-answer 1/0', sc == [5, 0, 0, 1, 0], sc)
    pg.goto(URL + '#cj/hep'); pg.wait_for_selector('.cj-q'); pg.click('#cjSub'); pg.wait_for_timeout(100)
    ok('submit without an answer prompts instead of scoring', pg.locator('.cj-why').count() == 0)
    pg.click('[data-cjt="2"]')
    ok('chart tabs switch (Labs)', 'Platelets' in pg.inner_text('#cjp'))

    # ---------- diagrams ----------
    pg.goto(URL + '#cj/diagrams'); pg.wait_for_selector('svg.dg')
    ok('3 diagrams with titles + text versions', pg.locator('svg.dg[role=img] title').count() == 3 and pg.locator('.dg-card details').count() == 3)

    # ---------- coverage panel ----------
    pg.goto(URL + '#coverage'); pg.wait_for_selector('#audit30')
    pg.fill('#c30q', 'linezolid'); pg.wait_for_timeout(150)
    ok('coverage shows 3.0 audit table and filters terms', 'linezolid' in pg.inner_text('#c30t').lower() and pg.locator('#audit30 tbody tr').count() >= 25)

    # ---------- wording / privacy ----------
    body = pg.evaluate("document.querySelector('script').textContent")
    NAME_H = 'a6b70a8a5074fc12ed70d61d05fffa30a5bec120ed140cf009b8a6302328360b'  # sha256 of a lower-cased personal name, so the name itself is not stored in this public file
    ok('no personal name from the ATI report in the app', not any(__import__('hashlib').sha256(w.encode()).hexdigest() == NAME_H for w in set(re.findall(r'[a-z]+', body.lower()))))
    ok('no "instructor"/"lecture"/personal names in the app', not re.search(r'instructor|lecture|liquete|Student ID', body, re.I), re.findall(r'.{30}(?:instructor|lecture|liquete).{30}', body, re.I)[:3])

    # ---------- layout + accessibility ----------
    over = []
    for w in (375, 430, 768, 1280):
        pg.set_viewport_size({'width': w, 'height': 900})
        for h in ['search/lasix', 'cj', 'cj/dig', 'cj/diagrams', 'library/timolol', 'library/rsvmab', 'coverage', 'home']:
            pg.goto(URL + '#' + h); pg.wait_for_timeout(120)
            sw = pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
            if sw > 1: over.append((w, h, sw))
    ok('no horizontal scroll at 375/430/768/1280', not over, over)
    pg.set_viewport_size({'width': 390, 'height': 844})
    viol = []
    for theme in ('light', 'dark'):
        for h in ['search/furosimide', 'cj', 'cj/dig', 'cj/diagrams', 'library/timolol', 'library/furosemide', 'overlay']:
            pg.evaluate('CJ.cur=null'); pg.goto(URL + '#' + ('home' if h == 'overlay' else h)); pg.evaluate(f"document.documentElement.setAttribute('data-theme','{theme}')"); pg.wait_for_timeout(250)
            if h == 'overlay': pg.click('#sxBtn'); pg.keyboard.type('heparin'); pg.wait_for_timeout(150)
            if h == 'cj/dig': pg.check('input[name=cjo][value="0"]'); pg.click('#cjSub'); pg.wait_for_timeout(100)
            pg.add_script_tag(content=AXE)
            r = pg.evaluate("axe.run(document,{resultTypes:['violations']}).then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>({id:v.id,n:v.nodes.length,t:v.nodes[0].target})))")
            if r: viol.append((theme, h, r))
    ok('no serious/critical axe violations (light + dark)', not viol, json.dumps(viol)[:900])
    real = [e for e in errs if 'fonts' not in e]
    ok('no page errors', not real, real[:3])
    b.close()
print(f"\n{sum(res.values())}/{len(res)} passed")
