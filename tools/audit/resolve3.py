import json
from playwright.sync_api import sync_playwright
NOISE=set("benzyl alcohol alcohol calcium potassium vitamin mineral folic hepatitis rubella influenza pneumococcal zoster rotavirus acetate nitrate antacid citrate dinitrate mononitrate aluminum oxide benzyl benzoyl glycol subsalicylate sucrose dextran conjugated estrogen estrogens bicarbonate gluconate carbonate peroxide coal various many live inhaled regular".split())
scan=[o for o in json.load(open('scan.json')) if o['term'] not in NOISE]
MANUAL={"EXIT EXAM Review Dec 2026 - Liquete Review.pdf":{"racemic epinephrine":[29],"rubella vaccine":[35],"surfactant":[39],"palivizumab":[43],"nirsevimab":[43],"fidaxomicin":[72],"linezolid":[97],"vancomycin":[97],"cyclosporine":[106]},
"GI_Linear_Chapter_Sourcebook.pdf":{"bismuth subsalicylate":[46,55,105],"meclizine":[50],"sulfasalazine":[57],"mesalamine":[73,78],"cholestyramine":[134],"pancrelipase":[159],"hepatitis b vaccine":[174,176],"hepatitis b immune globulin":[176],"cyclosporine":[177],"tacrolimus":[177]},
"Reproductive_Health_Combined_Chapters.pdf":{t:[] for t in "acyclovir clotrimazole conjugated estrogens danazol elagolix estradiol fluconazole medroxyprogesterone metronidazole miconazole nystatin terconazole testosterone tioconazole amphotericin b norelgestromin".split(" ") if t} ,
"Integumentary_Complete_Linear_Combined.pdf":{t:[] for t in ["diphenhydramine","hydroxyzine","benzoyl peroxide","calamine","chlorhexidine","coal tar","fluocinonide","triamcinolone","betamethasone","crotamiton","fluconazole","griseofulvin","isotretinoin","itraconazole","tretinoin","salicylic acid","methoxsalen"]}}
MANUAL["Reproductive_Health_Combined_Chapters.pdf"]={t:[] for t in ["acyclovir","clotrimazole","conjugated estrogens","danazol","elagolix","estradiol","fluconazole","medroxyprogesterone","metronidazole","miconazole","nystatin","terconazole","testosterone","tioconazole","amphotericin b","norelgestromin"]}
byt={o['term']:o for o in scan}
for f,d in MANUAL.items():
  for t,pp in d.items():
    o=byt.get(t)
    if not o: o=byt[t]={'term':t,'sources':{},'nsrc':0,'mentions':0,'ambig':False}; scan.append(o)
    o['sources'][f]=pp or ['table']; o['nsrc']=len(o['sources']); o['mentions']+=max(1,len(pp))
terms=[o['term'] for o in scan]
with sync_playwright() as p:
  b=p.chromium.launch(); pg=b.new_page(); pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
  pg.goto('file:///tmp/claude-0/q.html'); pg.wait_for_timeout(1200)
  r=pg.evaluate("""ts=>ts.map(t=>{let r=covCSVResolve(t); if(r.st==='missing'&&COMPACT[t]){const c=compactInfo(t); r={id:c.id,st:c.st,how:'compact entry'};} if(r.st==='missing'&&typeof SEARCH_ALIAS!=='undefined'&&SEARCH_ALIAS[t]){const a=SEARCH_ALIAS[t]; const d=DRUG[a]; if(d) r={id:a,st:'duplicate/alias',how:'search alias'}; else if(COMPACT[a]) {const c=compactInfo(a); r={id:c.id,st:c.st,how:'search alias → compact'};}}
   const d=r.id&&DRUG[r.id]; return [t,r.id||'',r.st,r.how,d?d.v:'']})""", terms)
for o,(t,i,st,how,v) in zip(scan,r): o['rid']=i; o['rst']=st; o['how']=how; o['v']=v
json.dump(scan,open('scan3.json','w'))
from collections import Counter
print(len(scan),Counter(o['rst'] for o in scan))
miss=[o for o in scan if o['rst']=='missing']
for o in sorted(miss,key=lambda o:-o['mentions']): print(f"{o['mentions']:4d} {o['term']}{' (ambig)' if o['ambig'] else ''} :: {'; '.join(s[:14]+':'+','.join(map(str,v[:3])) for s,v in o['sources'].items())}")
