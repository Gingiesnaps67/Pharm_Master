import json, csv, collections
scan=json.load(open('/home/claude/audit3/scan3.json'))
LBL={"EXIT EXAM Review Dec 2026 - Liquete Review.pdf":"EXIT EXAM Review Dec 2026 (slides PDF)","Eyes And Ears Disorders - Patrick Liquete.pdf":"Eyes and Ears Disorders (slides PDF)",
"PHARM HESI REVIEW - Patrick Liquete.pdf":"PHARM HESI REVIEW (slides PDF)","Course review notes (docx, 11/18)":"Course review notes","Pharm ATI Report.pdf":"ATI Pharmacology report (scores only; no identifiers)"}
lab=lambda f: LBL.get(f,f)
pages=json.load(open('/home/claude/audit3/pages.json'))
# indexed sources
S=[]
def add(n,typ,units,how,note=""): S.append(dict(n=n,typ=typ,units=units,how=how,note=note,terms=0,card=0,cls=0,miss=0))
kinds={"Neuro_Complete_Original_Sources_Word_for_Word.docx":"project doc (docx)","Pharm ATI Report.pdf":"upload (PDF)","Course review notes (docx, 11/18)":"upload (docx)"}
for f,v in pages.items():
    unit="paragraph units" if f.endswith('docx') or 'docx' in f else "pages"
    add(lab(f),kinds.get(f,"project file (PDF)" if f in("RENAL_AND_URINARY_SYSTEM_FINAL_MASTER.pdf","Eyes And Ears Disorders - Patrick Liquete.pdf","Fundamentals HESI review 3.pdf","PHARM HESI REVIEW - Patrick Liquete.pdf","Pain_Management_and_Urinary_System_Combined.pdf","Blood_and_Lymph_Complete_Linear_Source_Packet.pdf","Respiratory System Disorders pt 2.pdf") else "project doc (PDF text)"),f"{len(v['pages'])} {unit}","machine-indexed: every page searched for 678 medication terms")
idx={lab(f):i for i,f in enumerate(pages)}
MANIDX={}
MAN=[("EXIT EXAM Review Dec 2026 (slides PDF)","project doc (PDF)","read in this session (text returned inline; not page-indexed)","Drugs noted and checked: racemic epinephrine p29, rubella/MMR p35, surfactant p39, palivizumab/nirsevimab p43, fidaxomicin p72, linezolid p97, cyclosporine p106 — all now have a card or entry."),
("GI_Linear_Chapter_Sourcebook.pdf","project doc (PDF)","read in this session (text returned inline; not page-indexed)","Drugs noted and checked: bismuth subsalicylate pp46/55/105, meclizine p50, mesalamine/sulfasalazine pp57/73/78, cholestyramine p134, pancrelipase p159, hep B vaccine + HBIG pp174–176, cyclosporine/tacrolimus p177 — all now covered."),
("Neuro_Nursing_Complete_Combined_Study_Sources.pdf","project doc (PDF)","read in this session (text returned inline; not page-indexed)","Overlaps the indexed Neuro word-for-word docx; triptans (migraine/cluster) now have a card."),
("Reproductive_Health_Combined_Chapters.pdf","project doc (PDF)","read in this session (text returned inline; not page-indexed)","Medication table (Table 52.1, contraceptive and hormone sections) located with project search during this audit; 5 drugs with no entry were added (danazol, elagolix, terconazole, tioconazole, norelgestromin patch). Not page-indexed."),
("Integumentary_Complete_Linear_Combined.pdf","project doc (PDF)","read in this session (text returned inline; not page-indexed)","Skin medication table and acne/psoriasis sections located with project search during this audit; 6 drugs with no entry were added (calamine, chlorhexidine, fluocinonide, crotamiton, methoxsalen/PUVA, pramoxine). Not page-indexed."),
("PHARM_2026_Source_Coverage.csv","upload (CSV)","every row resolved by the in-app screening table (v2.3)","428 terms; see the Screening CSV section."),
("claude/*.md (4 notes) and claude/*.json (3 question-bank files)","project docs written by Claude in earlier sessions","not used as sources","Derivative study notes and a question bank — not primary course material, so not audited as evidence."),
("Prompt attachments (master prompts 2.x)","uploads (text)","instructions, not clinical sources","The attachment sent with the 3.0 request is the 2.3 Lab Values prompt; the 3.0 message itself was used as the specification.")]
for n,t,h,note in MAN: add(n,t,"—",h,note); idx[n]=len(S)-1
idx['EXIT EXAM Review Dec 2026 (slides PDF)']=idx['EXIT EXAM Review Dec 2026 (slides PDF)']
for o in scan:
    for f in o['sources']:
        s=S[idx[lab(f)]]; s['terms']+=1
        if o['term']=='benzyl alcohol': continue
        if o['rst'] in('complete','partial','duplicate/alias') and o['rid']: s['card']+=1
        elif o['rst']=='missing': s['miss']+=1
        else: s['cls']+=1
for s in S:
    if s['terms']: s['note']=(s['note']+' ' if s['note'] else '')+f"{s['terms']} medication terms found: {s['card']} resolve to a dedicated card, {s['cls']} to a class/compact entry, {s['miss']} unresolved."
C=collections.Counter(o['rst'] for o in scan)
# csv
with open('/home/claude/pharm_master/coverage/source_coverage_3.0.csv','w',newline='') as fh:
    w=csv.writer(fh); w.writerow(["term","status","resolves_to","how","card_verification","n_sources","mentions","sources_and_pages"])
    for o in sorted(scan,key=lambda o:o['term']):
        w.writerow([o['term'],o['rst'] if o['term']!='benzyl alcohol' else 'excipient (preservative)',o['rid'],o['how'],o.get('v',''),o['nsrc'],o['mentions'],"; ".join(f"{lab(f)}: p{','.join(map(str,p[:12]))}{'…' if len(p)>12 else ''}" for f,p in o['sources'].items())])
# js
terms=[[o['term'],o['rst'] if o['term']!='benzyl alcohol' else 'excipient',o['rid'] or "",o['how'],"|".join(f"{idx[lab(f)]}:{','.join(map(str,p[:8]))}" for f,p in o['sources'].items())] for o in sorted(scan,key=lambda o:o['term'])]
js="/* PHARM MASTER 3.0 — source audit (generated by coverage tooling, Dec 13 2026). Statuses describe app coverage, not your mastery. */\nconst AUDIT30 = "+json.dumps(dict(date="2026-12-13",sources=[{k:s[k] for k in('n','typ','units','how','note','terms','card','cls','miss')} for s in S],terms=terms),ensure_ascii=False,separators=(',',':'))+";\n"
open('/home/claude/pharm_master/src/v30_cover_data.js','w').write(js)
json.dump(dict(S=S,C=C),open('/home/claude/audit3/summary.json','w'),indent=1)
print(C, len(js))
for s in S: print(s['n'][:50],s['terms'],s['card'],s['cls'],s['miss'])
