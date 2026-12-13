import json, re, sys
sys.path.insert(0,'/home/claude/audit3')
from generics import GENERICS, MULTI
pages=json.load(open('/home/claude/audit3/pages.json'))
app=json.load(open('/home/claude/audit3/app_lex.json'))
norm=lambda s: re.sub(r'\s+',' ',s.lower().strip())
appcov={}  # term -> (kind,id)
for d in app['drugs']:
    for part in re.split(r'[/,;()]| and ',d['g']):
        p=norm(part)
        if len(p)>2: appcov.setdefault(p,('card',d['id']))
    for part in re.split(r'[/,;()]',d['b']):
        p=norm(part).replace('®','')
        if len(p)>2: appcov.setdefault(p,('brand',d['id']))
    appcov.setdefault(norm(d['id']),('card',d['id']))
for k,v in app['compact'].items():
    kind='card' if v[0].startswith('=') else 'compact'
    appcov.setdefault(norm(k),(kind,v[0].lstrip('=~') or None))
for k,v in app['alias'].items(): appcov.setdefault(norm(k),('alias',v[0]))
stop={'acid','sulfate','sodium','chloride','oral','patch','vaccine','ophthalmic','otic','maleate','alfa','g','v','fab','immune','globulin','beta','k','a','d','k1','b','rho(d)','rho','gam','hib','ipv','dtap','tdap','mmr','nph','insulin','regular'}
terms=set()
for g in GENERICS:
    if g not in stop and len(g)>3: terms.add(g)
terms|=set(norm(m) for m in MULTI)
terms|=set(app['csv'])|set(map(norm,app['compact']))|set(map(norm,app['alias']))
terms|={k for k in appcov if appcov[k][0] in('card','brand') and len(k)>3}
AMBIG={'dopamine','epinephrine','norepinephrine','progesterone','testosterone','estradiol','glucagon','vasopressin','oxytocin','calcitonin','albumin','dextrose','sodium chloride','thiamine','nicotine','glycerin','lithium','potassium chloride','folic acid','vitamin k','insulin','acetylcholine','serotonin','histamine','cortisol','melatonin','iron'}
res={}
for src,obj in pages.items():
    for i,pg in enumerate(obj['pages']):
        low=pg.lower()
        for t in terms:
            if t in low and re.search(r'(?<![a-z])'+re.escape(t)+r'(?![a-z])',low):
                res.setdefault(t,{}).setdefault(src,[]).append(i+1)
out=[]
for t,srcs in sorted(res.items()):
    cov=appcov.get(t)
    out.append({'term':t,'sources':{s:v for s,v in srcs.items()},'nsrc':len(srcs),'mentions':sum(len(v) for v in srcs.values()),'app':cov[0] if cov else 'MISSING','id':cov[1] if cov else None,'ambig':t in AMBIG})
json.dump(out,open('/home/claude/audit3/scan.json','w'))
miss=[o for o in out if o['app']=='MISSING']
print('terms found',len(out),'missing',len(miss))
for o in sorted(miss,key=lambda o:-o['mentions'])[:400]: print(f"{o['mentions']:4d} {o['nsrc']:2d} {o['term']}{' (ambig)' if o['ambig'] else ''} :: {', '.join(s[:22] for s in o['sources'])}")
# discovery
suf=re.compile(r'\b([a-z]{4,}(?:pril|sartan|olol|alol|dipine|statin|azole|mycin|micin|cillin|floxacin|cycline|tidine|prazole|triptan|parin|xaban|gatran|gliptin|glitazone|gliflozin|glutide|lukast|terol|vir|mab|nib|azepam|zolam|barbital|oxetine|caine|curium|ronium|setron|plase|dronate|fenac|profen|conazole|fungin|penem|thiazide|tropium|clovir|tinib|zumab|ximab|lamide|semide|pramine|triptyline|peridol|apine|idone|azodone|faxine|setin))\b')
cand={}
for src,obj in pages.items():
    for pg in obj['pages']:
        for m in suf.findall(pg.lower()):
            if m not in terms and m not in appcov: cand[m]=cand.get(m,0)+1
print('--- discovery candidates (not in lexicon):')
print(' '.join(f'{k}:{v}' for k,v in sorted(cand.items(),key=lambda x:-x[1])))
