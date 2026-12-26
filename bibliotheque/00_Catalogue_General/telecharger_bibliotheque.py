#!/usr/bin/env python3
"""StructuraLab Library downloader — only legally open sources. Verifies each PDF."""
import csv, hashlib, os, re, sys, time
import requests
from pypdf import PdfReader

BASE = "/home/ubuntu/StructuraLab_Library"
UA = {"User-Agent": "Mozilla/5.0 StructuraLabLibraryResearch/1.0 (educational open-access collection)"}
TIMEOUT = 90

def mit_pdf(course_path, resource_slug):
    """Resolve MIT OCW resource page to its static PDF url via /download redirect chain."""
    url = f"https://ocw.mit.edu/courses/{course_path}/resources/{resource_slug}/"
    return url  # requests follows redirect to static PDF when ?download=1 appended handled below

# Each entry: (domaine, sous_dossier, titre, auteur, organisme, annee, niveau, langue, source_url, download_url, priorite, licence)
# download_url None => resolve_url used (MIT OCW resource pages redirect to PDF with download=1)
ENTRIES = [
 # PRIORITE 1
 ("01_Mathematiques","Analyse_Calculus","Calculus Volume 1","OpenStax (Rice University)","OpenStax",2016,"Licence","en","https://openstax.org/details/books/calculus-volume-1","https://assets.openstax.org/oscms-prodcms/media/documents/calculus-volume-1_-_WEB.pdf",1,"CC BY 4.0"),
 ("01_Mathematiques","Analyse_Calculus","Calculus Volume 2","OpenStax (Rice University)","OpenStax",2016,"Licence","en","https://openstax.org/details/books/calculus-volume-2","https://assets.openstax.org/oscms-prodcms/media/documents/calculus-volume-2_-_WEB.pdf",1,"CC BY 4.0"),
 ("01_Mathematiques","Analyse_Calculus","Calculus Volume 3","OpenStax (Rice University)","OpenStax",2016,"Licence","en","https://openstax.org/details/books/calculus-volume-3","https://assets.openstax.org/oscms-prodcms/media/documents/calculus-volume-3_-_WEB.pdf",1,"CC BY 4.0"),
 ("01_Mathematiques","Probabilites_Statistiques","Introductory Statistics 2e","OpenStax (Rice University)","OpenStax",2012,"Licence","en","https://openstax.org/details/books/introductory-statistics-2e","https://assets.openstax.org/oscms-prodcms/media/documents/introductory-statistics-2e_-_WEB.pdf",1,"CC BY 4.0"),
 ("01_Mathematiques","Algebre_Lineaire","MIT 18.06 Linear Algebra — Lecture notes (G. Strang)","Gilbert Strang","MIT",2021,"Licence","en","https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/","https://web.mit.edu/18.06/www/Spring21/Lecture%20notes.pdf",1,"MIT OCW / usage éducatif"),
 ("02_Statique_Mecanique_RDM","RDM_Cours","Introduction à la résistance des matériaux (HAL)","(HAL CEL)","HAL / Univ.",2011,"Licence","fr","https://cel.hal.science/cel-00594957","https://cel.hal.science/cel-00594957v1/file/RDM.pdf",1,"HAL — dépôt auteur"),
 ("02_Statique_Mecanique_RDM","RDM_Cours","Résistance des matériaux — Cours et exercices corrigés (USTO)","H. Lazreg (et al.)","Univ. Oran (USTO)",None,"Licence","fr","https://www.univ-usto.dz/images/coursenligne/RM_HL.pdf","https://www.univ-usto.dz/images/coursenligne/RM_HL.pdf",1,"Dépôt universitaire ouvert"),
 ("02_Statique_Mecanique_RDM","RDM_Cours","Résistance des matériaux (Univ. Biskra)","S. Bensaada","Univ. Biskra",None,"Licence/Master","fr","https://www.univ-biskra.dz/enseignant/bensaada/RDM.pdf","https://www.univ-biskra.dz/enseignant/bensaada/RDM.pdf",1,"Dépôt universitaire ouvert"),
 ("03_Analyse_Structures","Structures_Hyperstatiques","Calcul des structures hyperstatiques — Cours et exercices (USTO)","M. Mekki","Univ. Oran (USTO)",None,"Licence","fr","https://www.univ-usto.dz/images/coursenligne/Polycopie_MEKKI.pdf","https://www.univ-usto.dz/images/coursenligne/Polycopie_MEKKI.pdf",1,"Dépôt universitaire ouvert"),
 ("08_Dynamique_Physique","Dynamique_Structures","Dynamique des structures 1 — Cours et exercices corrigés","G. Abdelheq","Univ. Mila",2024,"Master","fr","https://dspace.univ-mila.dz/jspui/bitstream/123456789/3289/1/Polycopie%20DDS1%20%C3%A0%20l%27impression%20f.pdf","https://dspace.univ-mila.dz/jspui/bitstream/123456789/3289/1/Polycopie%20DDS1%20%C3%A0%20l%27impression%20f.pdf",1,"Dépôt universitaire ouvert"),
 ("04_Methode_Elements_Finis","MEF_Cours_FR","Méthode des Éléments Finis (HAL)","(HAL CEL)","HAL",2012,"Master","fr","https://cel.hal.science/cel-00763690","https://cel.hal.science/cel-00763690v6/file/livre_v6.pdf",1,"HAL — dépôt auteur"),
 ("04_Methode_Elements_Finis","MEF_Cours_FR","Méthode des éléments finis : élasticité plane","Y. Debard","IUT Le Mans",2011,"Licence/Master","fr","https://iut.univ-lemans.fr/ydlogi/cours/mef_elas_2d.pdf","https://iut.univ-lemans.fr/ydlogi/cours/mef_elas_2d.pdf",1,"Dépôt universitaire ouvert"),
 ("04_Methode_Elements_Finis","MEF_Cours_FR","Introduction à la méthode des Éléments Finis (CMAP)","S. Spillane et al.","CMAP / Mines ParisTech",2021,"Master","fr","http://www.cmap.polytechnique.fr/~spillane/EF/NotesdeCours.pdf","http://www.cmap.polytechnique.fr/~spillane/EF/NotesdeCours.pdf",1,"Dépôt universitaire ouvert"),
 ("04_Methode_Elements_Finis","MEF_Cours_FR","Méthode des éléments finis — cadre général (Toulouse)","A. Bendali","Univ. Toulouse",None,"Master","fr","https://www.math.univ-toulouse.fr/~abendali/gmm4_EF_bendali.pdf","https://www.math.univ-toulouse.fr/~abendali/gmm4_EF_bendali.pdf",1,"Dépôt universitaire ouvert"),
]

# MIT OCW lecture notes (resolved to PDF via resource page redirect)
MIT_COURSES = [
 ("02_Statique_Mecanique_RDM","Mecanique_Structures_MIT_2.080J","2-080j-structural-mechanics-fall-2013","T. Wierzbicki","MIT OCW 2.080J Structural Mechanics",2013,"Graduate","en",
  [("mit2_080jf13_lecture2","Lecture 2: The Concept of Strain"),("mit2_080jf13_lecture3","Lecture 3: Concept of Stress and Equilibrium"),
   ("mit2_080jf13_lecture4","Lecture 4: Constitutive Equations — Continuum, Beams and Plates"),("mit2_080jf13_lecture5","Lecture 5: Solution Method for Beam Deflections"),
   ("mit2_080jf13_lecture8","Lecture 8: Energy Methods in Elasticity"),("mit2_080jf13_lecture9","Lecture 9: Stability of Elastic Structures"),
   ("mit2_080jf13_lecture10","Lecture 10: Advanced Column Buckling"),("mit2_080jf13_lecture12","Lecture 12: Structural Plasticity")]),
 ("04_Methode_Elements_Finis","MEF_MIT_2.092","2-092-finite-element-analysis-of-solids-and-fluids-i-fall-2009","K.-J. Bathe / S. Ham","MIT OCW 2.092 Finite Element Analysis I",2009,"Licence","en",
  [("mit2_092f09_lec01","Lecture 1: Introduction to FEA"),("mit2_092f09_lec02","Lecture 2: The FEA Process"),
   ("mit2_092f09_lec04","Lecture 4: Principle of Virtual Work"),("mit2_092f09_lec05","Lecture 5: Finite Element Formulation"),
   ("mit2_092f09_lec06","Lecture 6: FE Solution Process"),("mit2_092f09_lec10","Lecture 10: Nonlinear FEA"),
   ("mit2_092f09_lec13","Lecture 13: Gauss Elimination"),("mit2_092f09_lec15","Lecture 15: Dynamic Equilibrium Equations"),
   ("mit2_092f09_lec21","Lecture 21: Generalized Eigenvalue Problem")]),
]

def slugify(s):
    s = re.sub(r"[^A-Za-z0-9À-ÿ -]", "", s).strip()
    return re.sub(r"\s+", "_", s)[:90]

def download(url, dest):
    r = requests.get(url, headers=UA, timeout=TIMEOUT, allow_redirects=True)
    r.raise_for_status()
    ctype = r.headers.get("Content-Type","")
    data = r.content
    # MIT OCW resource pages are HTML containing the real static PDF href
    if data[:4] != b"%PDF" and "html" in ctype:
        m = re.findall(r'href="([^"]+\.pdf[^"]*)"', r.text)
        pdf_links = [x for x in m if "static" in x or "MIT" in x.upper() or "_" in x]
        candidates = pdf_links or m
        if not candidates:
            raise ValueError(f"No PDF link found in HTML page {url}")
        pdf_url = candidates[0]
        if pdf_url.startswith("/"):
            pdf_url = "https://ocw.mit.edu" + pdf_url
        r2 = requests.get(pdf_url, headers=UA, timeout=TIMEOUT, allow_redirects=True)
        r2.raise_for_status(); data = r2.content; url = r2.url
    if data[:4] != b"%PDF":
        raise ValueError(f"Not a PDF (content-type={ctype}, first bytes={data[:20]!r}, final_url={url})")
    if len(data) < 5000:
        raise ValueError(f"Suspiciously small PDF: {len(data)} bytes")
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest,"wb") as f: f.write(data)
    return url, len(data)

def pdf_pages(path):
    try:
        return len(PdfReader(path).pages)
    except Exception as e:
        return f"ERREUR LECTURE: {e}"

def main():
    rows=[]; hashes={}
    def add(row): rows.append(row); print(row["statut"], "|", row["titre"][:70], "|", row["pages"], "p |", row["taille_octets"])
    for (dom,sub,titre,auteur,org,annee,niveau,langue,src,url,prio,lic) in ENTRIES:
        fname = slugify(titre)+".pdf"; dest=os.path.join(BASE,dom,sub,fname)
        base_row=dict(titre=titre,auteur=auteur,organisme=org,annee=annee or "",matiere=dom+"/"+sub,niveau=niveau,langue=langue,format="PDF",source=src,url_reference=url,licence=lic,priorite=prio)
        try:
            final,size=download(url,dest); pages=pdf_pages(dest)
            h=hashlib.md5(open(dest,"rb").read()).hexdigest()
            dup = "DOUBLON (même hash que: "+hashes[h]+")" if h in hashes else ""
            hashes.setdefault(h, fname)
            base_row.update(fichier=dest, taille_octets=size, pages=pages, hash_md5=h, statut="TELECHARGE_VERIFIE"+(" — "+dup if dup else ""))
        except Exception as e:
            base_row.update(fichier="",taille_octets=0,pages="",hash_md5="",statut=f"ECHEC: {e}")
        add(base_row); time.sleep(0.5)
    for (dom,sub,course,author,org,annee,niveau,langue,lectures) in MIT_COURSES:
        for slug,ltitle in lectures:
            titre=f"{org} — {ltitle}"; fname=slugify(ltitle)+".pdf"; dest=os.path.join(BASE,dom,sub,fname)
            url=f"https://ocw.mit.edu/courses/{course}/resources/{slug}/"
            base_row=dict(titre=titre,auteur=author,organisme=org,annee=annee,matiere=dom+"/"+sub,niveau=niveau,langue=langue,format="PDF",source=url,url_reference=url,licence="CC BY-NC-SA 4.0 (MIT OCW)",priorite=1)
            try:
                final,size=download(url,dest); pages=pdf_pages(dest)
                h=hashlib.md5(open(dest,"rb").read()).hexdigest()
                dup = "DOUBLON (même hash que: "+hashes[h]+")" if h in hashes else ""
                hashes.setdefault(h, fname)
                base_row.update(fichier=dest, taille_octets=size, pages=pages, hash_md5=h, statut="TELECHARGE_VERIFIE"+(" — "+dup if dup else ""), url_reference=final)
            except Exception as e:
                base_row.update(fichier="",taille_octets=0,pages="",hash_md5="",statut=f"ECHEC: {e}")
            add(base_row); time.sleep(0.5)
    fields=["titre","auteur","organisme","annee","matiere","niveau","langue","format","fichier","taille_octets","pages","hash_md5","source","url_reference","licence","priorite","statut"]
    out=os.path.join(BASE,"00_Catalogue_General","catalogue_brut.csv")
    with open(out,"w",newline="",encoding="utf-8") as f:
        w=csv.DictWriter(f,fieldnames=fields); w.writeheader(); w.writerows(rows)
    ok=sum(1 for r in rows if r["statut"].startswith("TELECHARGE"))
    print(f"\nTOTAL: {len(rows)} tentatives, {ok} téléchargés vérifiés. Catalogue: {out}")

if __name__=="__main__": main()
