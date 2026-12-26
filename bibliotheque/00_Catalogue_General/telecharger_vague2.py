#!/usr/bin/env python3
import csv, hashlib, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from telecharger_bibliotheque import download, pdf_pages, slugify, BASE

ENTRIES2 = [
 ("16_Documentations_Logiciels","SciPy_Lectures","Scipy Lecture Notes (édition 2022.1)","SciPy community","scipy-lectures.org",2022,"Licence/Master","en","https://scipy-lectures.org/_downloads/ScipyLectures-simple.pdf","https://scipy-lectures.org/_downloads/ScipyLectures-simple.pdf",2,"CC BY (SciPy Lectures)"),
 ("16_Documentations_Logiciels","SymPy","SymPy 1.14 documentation (PDF officiel)","SymPy contributors","sympy.org / GitHub",2025,"Licence/Master","en","https://github.com/sympy/sympy/releases/download/1.14.0/sympy-docs-pdf-1.14.0.pdf","https://github.com/sympy/sympy/releases/download/1.14.0/sympy-docs-pdf-1.14.0.pdf",2,"BSD (documentation SymPy)"),
 ("15_Articles_Theses","PINNs","Physics Informed Deep Learning Part I (arXiv:1711.10561)","M. Raissi, P. Perdikaris, G.E. Karniadakis","arXiv / JCP 2019",2017,"Master/Recherche","en","https://arxiv.org/abs/1711.10561","https://arxiv.org/pdf/1711.10561",3,"arXiv (usage éducatif)"),
 ("15_Articles_Theses","PINNs","Physics Informed Deep Learning Part II (arXiv:1711.10566)","M. Raissi, P. Perdikaris, G.E. Karniadakis","arXiv / JCP 2019",2017,"Master/Recherche","en","https://arxiv.org/abs/1711.10566","https://arxiv.org/pdf/1711.10566",3,"arXiv (usage éducatif)"),
 ("08_Dynamique_Physique","Physique_Generale","University Physics Volume 1","OpenStax (Rice University)","OpenStax",2016,"Licence","en","https://openstax.org/details/books/university-physics-volume-1","https://assets.openstax.org/oscms-prodcms/media/documents/UniversityPhysicsVolume1-LR.pdf",2,"CC BY 4.0"),
 ("02_Statique_Mecanique_RDM","RDM_Cours","Résistance des matériaux II (Univ. Biskra)","B. Guerira","Univ. Biskra / ResearchGate",2020,"Licence","fr","https://www.researchgate.net/profile/Belhi-Guerira/publication/344490936_COURS_RDM/links/5f7c3285a6fdccfd7b4a879a/COURS-RDM.pdf","https://www.researchgate.net/profile/Belhi-Guerira/publication/344490936_COURS_RDM/links/5f7c3285a6fdccfd7b4a879a/COURS-RDM.pdf",1,"Dépôt auteur (ResearchGate)"),
 ("08_Dynamique_Physique","Dynamique_Structures","Dynamique des structures — notes (Univ. Batna 2)","H. Messaoudi","Univ. Batna 2",None,"Master","fr","https://staff.univ-batna2.dz/sites/default/files/messaoudi-hachemi/files/dynamique_des_structure.pdf","https://staff.univ-batna2.dz/sites/default/files/messaoudi-hachemi/files/dynamique_des_structure.pdf?m=1728798796",2,"Dépôt universitaire ouvert"),
 ("08_Dynamique_Physique","Dynamique_Structures","Dynamique des solides et des structures (EMSE)","S. Drapier","École des Mines Saint-Étienne",2012,"Master","fr","https://www.emse.fr/~drapier/index_fichiers/CoursPDF/Dynamique-3A/Dynamique-SDrapier-janvier2012.pdf","https://www.emse.fr/~drapier/index_fichiers/CoursPDF/Dynamique-3A/Dynamique-SDrapier-janvier2012.pdf",2,"Dépôt universitaire ouvert"),
]
rows=[]
for (dom,sub,titre,auteur,org,annee,niveau,langue,src,url,prio,lic) in ENTRIES2:
    dest=os.path.join(BASE,dom,sub,slugify(titre)+".pdf")
    row=dict(titre=titre,auteur=auteur,organisme=org,annee=annee or "",matiere=dom+"/"+sub,niveau=niveau,langue=langue,format="PDF",source=src,url_reference=url,licence=lic,priorite=prio)
    try:
        final,size=download(url,dest); pages=pdf_pages(dest)
        h=hashlib.md5(open(dest,"rb").read()).hexdigest()
        row.update(fichier=dest,taille_octets=size,pages=pages,hash_md5=h,statut="TELECHARGE_VERIFIE")
    except Exception as e:
        row.update(fichier="",taille_octets=0,pages="",hash_md5="",statut=f"ECHEC: {e}")
    rows.append(row); print(row["statut"],"|",titre[:70],"|",row["pages"],"p")
fields=["titre","auteur","organisme","annee","matiere","niveau","langue","format","fichier","taille_octets","pages","hash_md5","source","url_reference","licence","priorite","statut"]
out=os.path.join(BASE,"00_Catalogue_General","catalogue_vague2.csv")
with open(out,"w",newline="",encoding="utf-8") as f:
    w=csv.DictWriter(f,fieldnames=fields); w.writeheader(); w.writerows(rows)
print("OK vague2:", sum(1 for r in rows if r["statut"].startswith("TELECHARGE")), "/", len(rows))
