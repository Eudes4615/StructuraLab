#!/usr/bin/env python3
"""Vague 3 — harvest MIT OCW lecture notes / assignments (open CC BY-NC-SA)."""
import csv, hashlib, os, re, sys, time, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import requests
from telecharger_bibliotheque import download, pdf_pages, slugify, BASE

UA={"User-Agent":"Mozilla/5.0 StructuraLabLibraryResearch/1.0 (educational open-access collection)"}
TARGET=150

# (course_url_page, domaine, sous_dossier, auteur, organisme, annee, niveau, priorite, max_items)
COURSES=[
 ("https://ocw.mit.edu/courses/2-094-finite-element-analysis-of-solids-and-fluids-ii-spring-2011/pages/lecture-notes/","04_Methode_Elements_Finis","MEF_MIT_2.094_FE_II","K.-J. Bathe et al.","MIT OCW 2.094 Finite Element Analysis II",2011,"Graduate",2,14),
 ("https://ocw.mit.edu/courses/18-03-differential-equations-spring-2010/pages/lecture-notes/","01_Mathematiques","Equations_Differentielles_MIT_18.03","A. Mattuck et al.","MIT OCW 18.03 Differential Equations",2010,"Licence",1,16),
 ("https://ocw.mit.edu/courses/18-02-multivariable-calculus-fall-2007/pages/lecture-notes/","01_Mathematiques","Analyse_Vectorielle_MIT_18.02","D. Jerison et al.","MIT OCW 18.02 Multivariable Calculus",2007,"Licence",1,12),
 ("https://ocw.mit.edu/courses/16-07-dynamics-fall-2009/pages/lecture-notes/","08_Dynamique_Physique","Dynamique_MIT_16.07","T. P. Wallace et al.","MIT OCW 16.07 Dynamics",2009,"Licence",2,16),
 ("https://ocw.mit.edu/courses/2-080j-structural-mechanics-fall-2013/pages/assignments/","12_TD_Exercices_Corriges","Problem_Sets_MIT_2.080J","T. Wierzbicki","MIT OCW 2.080J Assignments",2013,"Graduate",1,12),
 ("https://ocw.mit.edu/courses/2-092-finite-element-analysis-of-solids-and-fluids-i-fall-2009/pages/assignments/","12_TD_Exercices_Corriges","Problem_Sets_MIT_2.092","K.-J. Bathe","MIT OCW 2.092 Assignments",2009,"Licence",1,12),
 ("https://ocw.mit.edu/courses/16-20-structural-mechanics-fall-2002/pages/study-materials/","02_Statique_Mecanique_RDM","Mecanique_Structures_MIT_16.20","MIT AeroAstro","MIT OCW 16.20 Structural Mechanics",2002,"Licence",1,8),
]

def resource_titles(html):
    """Return (absolute_resource_url, descriptive_title) in document order, deduped.
    MIT OCW tables: title text precedes the (PDF) link in the same cell."""
    out=[]; seen=set()
    for m in re.finditer(r'href="([^"]+/resources/[^"/]+/)"[^>]*>\s*PDF\s*</a>', html):
        rel=m.group(1)
        url=("https://ocw.mit.edu"+rel) if rel.startswith("/") else rel
        if url in seen: continue
        seen.add(url)
        # descriptive text before the link, within the same <td>
        before=html[max(0,m.start()-600):m.start()]
        cells=re.split(r"<t[dh][^>]*>", before)
        cell=cells[-1] if cells else ""
        txt=re.sub(r"<[^>]+>"," ",cell); txt=re.sub(r"\s+"," ",txt).strip(" (")
        txt=re.sub(r"^\d+(\.\d+)?\s+","",txt)  # drop session number prefix if captured
        if not txt:
            txt=os.path.basename(rel.rstrip("/"))
        out.append((url,txt))
    return out

def existing_hashes():
    h={}
    for p in glob.glob(os.path.join(BASE,"**","*.pdf"),recursive=True):
        try: h[hashlib.md5(open(p,"rb").read()).hexdigest()]=os.path.basename(p)
        except: pass
    return h

def count_pdfs(): return len(glob.glob(os.path.join(BASE,"**","*.pdf"),recursive=True))

def main():
    hashes=existing_hashes(); rows=[]
    print(f"Départ: {count_pdfs()} PDF vérifiés existants")
    for (page,dom,sub,author,org,annee,niveau,prio,max_items) in COURSES:
        if count_pdfs()>=TARGET: break
        try:
            r=requests.get(page,headers=UA,timeout=60); r.raise_for_status()
        except Exception as e:
            print("PAGE ECHEC",page,e); continue
        items=resource_titles(r.text)
        print(f"\n== {org} ({page.split('/courses/')[1].split('/')[0]}): {len(items)} ressources candidates")
        done=0
        for (url,txt) in items:
            if done>=max_items or count_pdfs()>=TARGET: break
            if not txt: continue
            titre=f"{org} — {txt}"; fname=slugify(txt)+".pdf"; dest=os.path.join(BASE,dom,sub,fname)
            if os.path.exists(dest): print("  déjà présent:",fname); continue
            row=dict(titre=titre,auteur=author,organisme=org,annee=annee,matiere=dom+"/"+sub,niveau=niveau,langue="en",format="PDF",source=page,url_reference=url,licence="CC BY-NC-SA 4.0 (MIT OCW)",priorite=prio)
            try:
                final,size=download(url,dest); pages=pdf_pages(dest)
                h=hashlib.md5(open(dest,"rb").read()).hexdigest()
                if h in hashes:
                    os.remove(dest); row.update(fichier="",taille_octets=0,pages="",hash_md5=h,statut=f"DOUBLON_IGNORÉ (identique à {hashes[h]})")
                else:
                    hashes[h]=fname; done+=1
                    row.update(fichier=dest,taille_octets=size,pages=pages,hash_md5=h,statut="TELECHARGE_VERIFIE",url_reference=final)
                print(" ",row["statut"],"|",titre[:75],"|",row["pages"],"p | total:",count_pdfs())
            except Exception as e:
                row.update(fichier="",taille_octets=0,pages="",hash_md5="",statut=f"ECHEC: {e}")
                print("  ECHEC |",titre[:75],"|",str(e)[:100])
            rows.append(row); time.sleep(0.4)
    fields=["titre","auteur","organisme","annee","matiere","niveau","langue","format","fichier","taille_octets","pages","hash_md5","source","url_reference","licence","priorite","statut"]
    out=os.path.join(BASE,"00_Catalogue_General","catalogue_vague3_mit.csv")
    with open(out,"w",newline="",encoding="utf-8") as f:
        w=csv.DictWriter(f,fieldnames=fields); w.writeheader(); w.writerows(rows)
    print(f"\nMIT vague3: {sum(1 for r in rows if r['statut']=='TELECHARGE_VERIFIE')} nouveaux vérifiés. Total bibliothèque: {count_pdfs()} / cible {TARGET}")

if __name__=="__main__": main()
