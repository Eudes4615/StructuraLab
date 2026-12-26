#!/usr/bin/env python3
"""Vague 3b — MIT OCW harvest #2: clean titles, excludes nav/00_Catalogue, stops at 150 verified."""
import csv, hashlib, os, re, sys, time, glob, html as htmlmod
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import requests
from telecharger_bibliotheque import download, pdf_pages, slugify, BASE

UA={"User-Agent":"Mozilla/5.0 StructuraLabLibraryResearch/1.0 (educational open-access collection)"}
TARGET=150
CAT=os.path.join(BASE,"00_Catalogue_General")

COURSES=[
 ("https://ocw.mit.edu/courses/18-01-single-variable-calculus-fall-2006/pages/lecture-notes/","01_Mathematiques","Analyse_Calculus_MIT_18.01","D. Jerison et al.","MIT OCW 18.01 Single Variable Calculus",2006,"Licence",1,20),
 ("https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/","10_Genie_Logiciel_Scientifique","Algorithmique_MIT_6.006","E. Demaine et al.","MIT OCW 6.006 Introduction to Algorithms",2020,"Licence",2,16),
 ("https://ocw.mit.edu/courses/2-094-finite-element-analysis-of-solids-and-fluids-ii-spring-2011/pages/assignments/","12_TD_Exercices_Corriges","Problem_Sets_MIT_2.094","K.-J. Bathe","MIT OCW 2.094 Assignments",2011,"Graduate",2,12),
 ("https://ocw.mit.edu/courses/16-07-dynamics-fall-2009/pages/assignments/","12_TD_Exercices_Corriges","Problem_Sets_MIT_16.07","T. P. Wallace et al.","MIT OCW 16.07 Assignments",2009,"Licence",2,12),
 ("https://ocw.mit.edu/courses/18-03-differential-equations-spring-2010/pages/assignments/","12_TD_Exercices_Corriges","Problem_Sets_MIT_18.03","A. Mattuck et al.","MIT OCW 18.03 Assignments",2010,"Licence",1,12),
 ("https://ocw.mit.edu/courses/18-02-multivariable-calculus-fall-2007/pages/assignments/","12_TD_Exercices_Corriges","Problem_Sets_MIT_18.02","D. Jerison et al.","MIT OCW 18.02 Assignments",2007,"Licence",1,10),
 ("https://ocw.mit.edu/courses/2-080j-structural-mechanics-fall-2013/pages/recitations/","12_TD_Exercices_Corriges","Recitations_MIT_2.080J","T. Wierzbicki","MIT OCW 2.080J Recitations",2013,"Graduate",1,10),
 ("https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/pages/syllabus/","01_Mathematiques","Algebre_Lineaire_MIT_18.06SC","G. Strang et al.","MIT OCW 18.06SC Linear Algebra",2011,"Licence",1,8),
]

def clean_txt(s):
    s=re.sub(r"<[^>]+>"," ",s); s=htmlmod.unescape(s); s=re.sub(r"\s+"," ",s).strip()
    s=re.sub(r"\((PDF|PDF -[^)]*)\)\s*$","",s).strip()
    s=re.sub(r"^(Session|Ses\.?|Lecture|Unit|Week)\s*#?\s*","",s).strip()
    return s.strip(" -–—()")

def resource_titles(page_html):
    out=[]; seen=set()
    for m in re.finditer(r'href="([^"]+/resources/[^"/]+/)"[^>]*>\s*PDF\s*</a>', page_html):
        rel=m.group(1); url=("https://ocw.mit.edu"+rel) if rel.startswith("/") else rel
        if url in seen: continue
        seen.add(url)
        before=page_html[max(0,m.start()-800):m.start()]
        cells=re.split(r"<t[dh][^>]*>", before)
        txt=clean_txt(cells[-1]) if cells else ""
        # drop trailing junk from previous link markup
        txt=re.split(r"\(\s*$", txt)[0].strip()
        if len(txt)<4: txt=os.path.basename(rel.rstrip("/"))
        out.append((url,txt))
    return out

def count_verified():
    n=0
    for p in glob.glob(os.path.join(BASE,"**","*.pdf"),recursive=True):
        if os.path.join(BASE,"00_Catalogue_General") in p: continue
        n+=1
    return n

def existing_hashes():
    h={}
    for p in glob.glob(os.path.join(BASE,"**","*.pdf"),recursive=True):
        try: h[hashlib.md5(open(p,"rb").read()).hexdigest()]=os.path.basename(p)
        except: pass
    return h

def main():
    hashes=existing_hashes(); rows=[]
    print(f"Départ (hors 00_Catalogue): {count_verified()} / cible {TARGET}")
    for (page,dom,sub,author,org,annee,niveau,prio,max_items) in COURSES:
        if count_verified()>=TARGET: break
        try:
            r=requests.get(page,headers=UA,timeout=60); r.raise_for_status()
        except Exception as e:
            print("PAGE ECHEC",page,e); continue
        items=resource_titles(r.text)
        print(f"\n== {org}: {len(items)} ressources candidates")
        done=0
        for (url,txt) in items:
            if done>=max_items or count_verified()>=TARGET: break
            titre=f"{org} — {txt}"; fname=slugify(txt)+".pdf"; dest=os.path.join(BASE,dom,sub,fname)
            if os.path.exists(dest): print("  déjà présent:",fname); continue
            row=dict(titre=titre,auteur=author,organisme=org,annee=annee,matiere=dom+"/"+sub,niveau=niveau,langue="en",format="PDF",source=page,url_reference=url,licence="CC BY-NC-SA 4.0 (MIT OCW)",priorite=prio)
            try:
                final,size=download(url,dest); pages=pdf_pages(dest)
                if size>100*1048576:
                    os.remove(dest); row.update(fichier="",taille_octets=size,pages=pages,hash_md5="",statut="REFUSÉ_GITHUB (>100 Mio, limite GitHub)")
                    print("  REFUSÉ_GITHUB |",titre[:75],"|",round(size/1048576,1),"Mio")
                else:
                    h=hashlib.md5(open(dest,"rb").read()).hexdigest()
                    if h in hashes:
                        os.remove(dest); row.update(fichier="",taille_octets=0,pages="",hash_md5=h,statut=f"DOUBLON_IGNORÉ (identique à {hashes[h]})")
                    else:
                        hashes[h]=fname; done+=1
                        row.update(fichier=dest,taille_octets=size,pages=pages,hash_md5=h,statut="TELECHARGE_VERIFIE",url_reference=final)
                    print(" ",row["statut"],"|",titre[:75],"|",row["pages"],"p | total:",count_verified())
            except Exception as e:
                row.update(fichier="",taille_octets=0,pages="",hash_md5="",statut=f"ECHEC: {e}")
                print("  ECHEC |",titre[:75],"|",str(e)[:100])
            rows.append(row); time.sleep(0.4)
    fields=["titre","auteur","organisme","annee","matiere","niveau","langue","format","fichier","taille_octets","pages","hash_md5","source","url_reference","licence","priorite","statut"]
    out=os.path.join(CAT,"catalogue_vague3_mit_b.csv")
    with open(out,"w",newline="",encoding="utf-8") as f:
        w=csv.DictWriter(f,fieldnames=fields); w.writeheader(); w.writerows(rows)
    print(f"\nMIT vague3b: {sum(1 for r in rows if r['statut']=='TELECHARGE_VERIFIE')} nouveaux vérifiés. Total: {count_verified()} / {TARGET}")

if __name__=="__main__": main()
