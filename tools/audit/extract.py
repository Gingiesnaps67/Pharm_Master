import json, re, pathlib, sys
from pypdf import PdfReader
import docx
P='/tmp/claude-tool-results/4417976a-220e-57b5-bf3e-f3e2a73bc877/project-files/'
docs={
 'project-doc-421a4fc9-10d7-45a4-bf0c-beff24ac93d4.txt':'Neuro_Complete_Original_Sources_Word_for_Word.docx',
 'project-doc-48d3889b-3c82-48f6-bdd4-713251f0c2f3.txt':'Maternal_Health_Linear_Chapter_Sources_Updated.pdf',
 'project-doc-51beeae9-9563-462d-9ccb-28aba8218dca.txt':'Med_Surg_All_Sources_Linear_Master_2026.pdf',
 'project-doc-55f6209f-ae3a-4a91-bfee-111c5324f5a5.txt':'Cardiovascular_System_Part_2_COMPLETE_Linear.pdf',
 'project-doc-8aee3a61-bda3-49ca-9475-2b80dd0fd9a4.txt':'Psychiatric_Nursing_Complete_Linear_Study_Packet.pdf',
 'project-doc-beab0df0-0206-4277-83a2-e7b5f4622636.txt':'Nursing_Combined_Chapters_8_9_14_15_17_Combined.pdf',
 'project-doc-ebd77b9c-8dca-42e0-abdd-926503d0394f.txt':'Musculoskeletal_Complete_Project_Combined (2).pdf',
 'project-doc-ee5101fe-2088-44e4-a609-f0194cc8657f.txt':'PEDS_Complete_Linear_Word_Sources_2026.pdf',
}
out={}
for f,n in docs.items():
    t=open(P+f,encoding='utf-8',errors='replace').read()
    out[n]={'kind':'project doc (text)','pages':t.split('\n\n')}
pdfs={'RENAL_AND_URINARY_SYSTEM_FINAL_MASTER.pdf':'020a2025','Eyes And Ears Disorders - Patrick Liquete.pdf':'0ea07713','Fundamentals HESI review 3.pdf':'41536083',
 'PHARM HESI REVIEW - Patrick Liquete.pdf':'47d63f5d','Pain_Management_and_Urinary_System_Combined.pdf':'dda944b7','Blood_and_Lymph_Complete_Linear_Source_Packet.pdf':'ee4c8ee1','Respiratory System Disorders pt 2.pdf':'f0abc660'}
for n,k in pdfs.items():
    fp=[x for x in pathlib.Path(P).iterdir() if k in x.name][0]
    r=PdfReader(str(fp)); out[n]={'kind':'project file (PDF)','pages':[(pg.extract_text() or '') for pg in r.pages]}
U='/mnt/user-data/uploads/'
r=PdfReader(U+'6342ffe2-Pharm_ATi_Report.pdf'); out['Pharm ATI Report.pdf']={'kind':'upload (PDF)','pages':[(pg.extract_text() or '') for pg in r.pages]}
d=docx.Document(U+'7a0545f1-Pharmacology_Lecture_1118.docx')
paras=[p.text for p in d.paragraphs]
for tb in d.tables:
    for row in tb.rows: paras.append(' | '.join(c.text for c in row.cells))
out['Course review notes (docx, 11/18)']={'kind':'upload (DOCX; paragraph index)','pages':paras}
json.dump(out,open('/home/claude/audit3/pages.json','w'))
for n,v in out.items(): print(f"{len(v['pages']):5d} units  {sum(len(p) for p in v['pages']):8d} chars  {n}")
