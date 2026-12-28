#!/usr/bin/env python3
"""Audit supplements: targeted open documents for under-covered domains.
Downloads into bibliotheque/ (repo), verifies PDF, refuses >100MiB and duplicates.
Appends rows to catalogue_supplements.csv (merged by rebuild_catalog.py afterwards
via manual re-run with --include-supplements not required: rebuild reads disk files
and matches by basename, so keep filenames stable and log metadata here)."""
import csv, hashlib, os, re, sys, time, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import requests
from pypdf import PdfReader

SCRIPT_DIR=os.path.dirname(os.path.abspath(__file__))
BIBLIO=os.path.dirname(SCRIPT_DIR); REPO=os.path.dirname(BIBLIO)
CATDIR=os.path.join(BIBLIO,"00_Catalogue_General")
UA={"User-Agent":"Mozilla/5.0 StructuraLabLibraryResearch/1.0 (educational open-access collection)"}
MAXB=100*1048576

def slugify(s):
    s=re.sub(r"[^A-Za-z0-9À-ÿ -]","",s).strip(); return re.sub(r"\s+","_",s)[:90]

def download(url,dest):
    r=requests.get(url,headers=UA,timeout=90,allow_redirects=True); r.raise_for_status()
    data=r.content; ctype=r.headers.get("Content-Type","")
    if data[:4]!=b"%PDF" and "html" in ctype:
        m=re.findall(r'href="([^"]+\.pdf[^"]*)"',r.text)
        if not m: raise ValueError(f"No PDF link in HTML {url}")
        u=m[0]
        if u.startswith("/"): u="https://ocw.mit.edu"+u
        r2=requests.get(u,headers=UA,timeout=90,allow_redirects=True); r2.raise_for_status(); data=r2.content; url=r2.url
    if data[:4]!=b"%PDF": raise ValueError(f"Not a PDF ({ctype}) {url}")
    if len(data)>MAXB: raise ValueError(f"REFUSE >100Mio ({round(len(data)/1048576,1)} Mio)")
    if len(data)<5000: raise ValueError("PDF trop petit")
    os.makedirs(os.path.dirname(dest),exist_ok=True)
    open(dest,"wb").write(data); return url,len(data)

def pages(p):
    try: return len(PdfReader(p).pages)
    except Exception as e: return f"ERR {e}"

DIRECTS=[
 ("06_Genie_Civil_Materiaux","Beton_Arme","Cours de béton armé (USTO)","(USTO)","Univ. Oran (USTO)",None,"Licence","fr","https://www.univ-usto.dz/images/coursenligne/CBADES5LTPS5GC_HT.pdf","https://www.univ-usto.dz/images/coursenligne/CBADES5LTPS5GC_HT.pdf",2,"Dépôt universitaire ouvert"),
 ("06_Genie_Civil_Materiaux","Geotechnique_Mecanique_Sols","Mécanique des sols — 2e année (Univ. Constantine)","(UMC)","Univ. Constantine",None,"Licence","fr","https://fac.umc.edu.dz/fst/fichiers/L2%20topo/S4/mecanique%20des%20soles.pdf","https://fac.umc.edu.dz/fst/fichiers/L2%20topo/S4/mecanique%20des%20soles.pdf",2,"Dépôt universitaire ouvert"),
 ("06_Genie_Civil_Materiaux","Geotechnique_Mecanique_Sols","Mécanique des sols — Initiation à la géotechnique (HAL)","(HAL)","HAL",2025,"Licence/Master","fr","https://cel.hal.science/hal-04975821v1/file/polycopie.pdf","https://cel.hal.science/hal-04975821v1/file/polycopie.pdf",2,"HAL — dépôt auteur"),
 ("06_Genie_Civil_Materiaux","Construction_Metallique","Cours de charpente métallique (Univ. Béjaïa)","A. Bécheur","Univ. Béjaïa",None,"Licence/Master","fr","https://elearning.univ-bejaia.dz/pluginfile.php/1100877/mod_resource/content/0/Cours_BECHEUR%20Abdelhamid_Charpente%20m%C3%A9tallique.pdf","https://elearning.univ-bejaia.dz/pluginfile.php/1100877/mod_resource/content/0/Cours_BECHEUR%20Abdelhamid_Charpente%20m%C3%A9tallique.pdf",2,"Dépôt universitaire ouvert"),
 ("06_Genie_Civil_Materiaux","Construction_Metallique","Construction métallique Tome 1 — Généralités (Univ. Pau)","(Univ. Pau)","Univ. Pau",None,"Licence/Master","fr","https://maron.perso.univ-pau.fr/const_metal/01_documents/ISA_CM00_Cours_Tome1.pdf","https://maron.perso.univ-pau.fr/const_metal/01_documents/ISA_CM00_Cours_Tome1.pdf",2,"Dépôt universitaire ouvert"),
]

MIT_PAGES=[
 ("https://ocw.mit.edu/courses/16-20-structural-mechanics-fall-2002/pages/assignments/","12_TD_Exercices_Corriges","Problem_Sets_MIT_16.20","MIT AeroAstro","MIT OCW 16.20 Assignments",2002,"Licence",1,14),
 ("https://ocw.mit.edu/courses/2-080j-structural-mechanics-fall-2013/pages/quizzes/","12_TD_Exercices_Corriges","Quizzes_MIT_2.080J","T. Wierzbicki","MIT OCW 2.080J Quizzes",2013,"Graduate",1,6),
 ("https://ocw.mit.edu/courses/2-092-finite-element-analysis-of-solids-and-fluids-i-fall-2009/pages/exams/","12_TD_Exercices_Corriges","Exams_MIT_2.092","K.-J. Bathe","MIT OCW 2.092 Exams",2009,"Licence",1,4),
]

def resource_titles(page_html):
    out=[]; seen=set()
    for m in re.finditer(r'href="([^"]+/resources/[^"/]+/)"[^>]*>\s*(PDF|PDF -[^<]*)</a>', page_html):
        rel=m.group(1); url=("https://ocw.mit.edu"+rel) if rel.startswith("/") else rel
        if url in seen: continue
        seen.add(url)
        before=page_html[max(0,m.start()-800):m.start()]
        cells=re.split(r"<t[dh][^>]*>",before)
        txt=re.sub(r"<[^>]+>"," ",cells[-1]) if cells else ""
        txt=re.sub(r"\s+"," ",txt).strip(" (")
        if len(txt)<4: txt=os.path.basename(rel.rstrip("/"))
        out.append((url,txt))
    return out

def main():
    hashes={}
    for p in glob.glob(os.path.join(BIBLIO,"**","*.pdf"),recursive=True):
        try: hashes[hashlib.md5(open(p,"rb").read()).hexdigest()]=os.path.basename(p)
        except: pass
    rows=[]
    def add(row): rows.append(row); print(row["statut"],"|",row["titre"][:70],"|",row["pages"],"p")
    for (dom,sub,titre,auteur,org,annee,niveau,langue,src,url,prio,lic) in DIRECTS:
        dest=os.path.join(BIBLIO,dom,sub,slugify(titre)+".pdf")
        row=dict(titre=titre,auteur=auteur,organisme=org,annee=annee or "",matiere=dom+"/"+sub,niveau=niveau,langue=langue,format="PDF",source=src,url_reference=url,licence=lic,priorite=prio)
        try:
            final,size=download(url,dest); pg=pages(dest)
            h=hashlib.md5(open(dest,"rb").read()).hexdigest()
            if h in hashes: os.remove(dest); row.update(fichier="",taille_octets=0,pages="",hash_md5=h,statut="DOUBLON_IGNORE")
            else: hashes[h]=os.path.basename(dest); row.update(fichier=os.path.relpath(dest,REPO),taille_octets=size,pages=pg,hash_md5=h,statut="TELECHARGE_VERIFIE")
        except Exception as e: row.update(fichier="",taille_octets=0,pages="",hash_md5="",statut=f"ECHEC: {e}")
        add(row); time.sleep(0.4)
    for (page,dom,sub,author,org,annee,niveau,prio,max_items) in MIT_PAGES:
        try:
            r=requests.get(page,headers=UA,timeout=60); r.raise_for_status()
        except Exception as e:
            print("PAGE ECHEC",page,e); continue
        items=resource_titles(r.text); print(f"== {org}: {len(items)} candidates")
        done=0
        for (url,txt) in items:
            if done>=max_items: break
            titre=f"{org} — {txt}"; dest=os.path.join(BIBLIO,dom,sub,slugify(txt)+".pdf")
            if os.path.exists(dest): print("  déjà présent:",os.path.basename(dest)); continue
            row=dict(titre=titre,auteur=author,organisme=org,annee=annee,matiere=dom+"/"+sub,niveau=niveau,langue="en",format="PDF",source=page,url_reference=url,licence="CC BY-NC-SA 4.0 (MIT OCW)",priorite=prio)
            try:
                final,size=download(url,dest); pg=pages(dest)
                h=hashlib.md5(open(dest,"rb").read()).hexdigest()
                if h in hashes: os.remove(dest); row.update(fichier="",taille_octets=0,pages="",hash_md5=h,statut="DOUBLON_IGNORE")
                else: hashes[h]=os.path.basename(dest); done+=1; row.update(fichier=os.path.relpath(dest,REPO),taille_octets=size,pages=pg,hash_md5=h,statut="TELECHARGE_VERIFIE",url_reference=final)
            except Exception as e: row.update(fichier="",taille_octets=0,pages="",hash_md5="",statut=f"ECHEC: {e}")
            add(row); time.sleep(0.4)
    fields=["titre","auteur","organisme","annee","matiere","niveau","langue","format","fichier","taille_octets","pages","hash_md5","source","url_reference","licence","priorite","statut"]
    out=os.path.join(CATDIR,"catalogue_supplements.csv")
    with open(out,"w",newline="",encoding="utf-8") as f:
        w=csv.DictWriter(f,fieldnames=fields); w.writeheader(); w.writerows(rows)
    print(f"Nouveaux vérifiés: {sum(1 for r in rows if r['statut']=='TELECHARGE_VERIFIE')} | journal: {os.path.relpath(out,REPO)}")

if __name__=="__main__": main()
