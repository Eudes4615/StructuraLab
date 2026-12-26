#!/usr/bin/env python3
"""Vague 3 directs: OpenStax + polycopiés universitaires ouverts. S'arrête à 150 vérifiés."""
import csv, hashlib, os, sys, glob, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from telecharger_bibliotheque import download, pdf_pages, slugify, BASE

TARGET=150
ENTRIES=[
 ("08_Dynamique_Physique","Physique_Generale","University Physics Volume 2","OpenStax (Rice University)","OpenStax",2016,"Licence","en","https://openstax.org/details/books/university-physics-volume-2","https://assets.openstax.org/oscms-prodcms/media/documents/UniversityPhysicsVolume2-LR.pdf",2,"CC BY 4.0"),
 ("08_Dynamique_Physique","Physique_Generale","University Physics Volume 3","OpenStax (Rice University)","OpenStax",2016,"Licence","en","https://openstax.org/details/books/university-physics-volume-3","https://assets.openstax.org/oscms-prodcms/media/documents/UniversityPhysicsVolume3-LR.pdf",2,"CC BY 4.0"),
 ("01_Mathematiques","Algebre_Trigonometrie","Algebra and Trigonometry 2e","OpenStax (Rice University)","OpenStax",2015,"Licence","en","https://openstax.org/details/books/algebra-and-trigonometry-2e","https://assets.openstax.org/oscms-prodcms/media/documents/algebra-and-trigonometry-2e_-_WEB.pdf",1,"CC BY 4.0"),
 ("01_Mathematiques","Algebre_Trigonometrie","Precalculus 2e","OpenStax (Rice University)","OpenStax",2014,"Licence","en","https://openstax.org/details/books/precalculus-2e","https://assets.openstax.org/oscms-prodcms/media/documents/precalculus-2e_-_WEB.pdf",1,"CC BY 4.0"),
 ("01_Mathematiques","Algebre_Trigonometrie","College Algebra 2e","OpenStax (Rice University)","OpenStax",2015,"Licence","en","https://openstax.org/details/books/college-algebra-2e","https://assets.openstax.org/oscms-prodcms/media/documents/college-algebra-2e_-_WEB.pdf",1,"CC BY 4.0"),
 ("08_Dynamique_Physique","Mecanique_Fluides","Mécanique des fluides I — Cours et applications (USTO)","(USTO)","Univ. Oran (USTO)",None,"Licence","fr","https://www.univ-usto.dz/images/coursenligne/mdf_sarr.pdf","https://www.univ-usto.dz/images/coursenligne/mdf_sarr.pdf",2,"Dépôt universitaire ouvert"),
 ("08_Dynamique_Physique","Mecanique_Fluides","Mécanique des fluides — Cours et exercices corrigés (Batna 2)","A. Chaabane","Univ. Batna 2",None,"Licence","fr","https://staff.univ-batna2.dz/sites/default/files/abdou_chaabane/files/notions-mecanique-des-fluides.pdf","https://staff.univ-batna2.dz/sites/default/files/abdou_chaabane/files/notions-mecanique-des-fluides.pdf",2,"Dépôt universitaire ouvert"),
 ("08_Dynamique_Physique","Mecanique_Fluides","Cours de mécanique des fluides (femto-physique.fr)","","femto-physique.fr",None,"Licence","fr","https://femto-physique.fr/mecanique_des_fluides/pdf/book_mecaflu.pdf","https://femto-physique.fr/mecanique_des_fluides/pdf/book_mecaflu.pdf",2,"Site pédagogique ouvert"),
 ("08_Dynamique_Physique","Mecanique_Fluides","Mécanique des fluides — Théorie et applications (Mostaganem)","L. Abbes","Univ. Mostaganem",2023,"Licence","fr","https://www.esa-mosta.dz/wp-content/uploads/2023/11/A.-POLYCOPIE-MDF_compressed.pdf","https://www.esa-mosta.dz/wp-content/uploads/2023/11/A.-POLYCOPIE-MDF_compressed.pdf",2,"Dépôt universitaire ouvert"),
 ("08_Dynamique_Physique","Mecanique_Fluides","Cours de mécanique des fluides (École Centrale, HAL)","J.-F. Sini","École Centrale / HAL",2006,"Licence/Master","fr","https://cel.hal.science/cel-00356205/file/Mecanique_des_Fluides_ECN_2008.pdf","https://cel.hal.science/cel-00356205/file/Mecanique_des_Fluides_ECN_2008.pdf",2,"HAL — dépôt auteur"),
 ("08_Dynamique_Physique","Mecanique_Fluides","Cours de mécanique des fluides (EPFL)","(EPFL)","EPFL",None,"Licence","fr","https://lhe.epfl.ch/cours/bachelor/cours-meca.pdf","https://lhe.epfl.ch/cours/bachelor/cours-meca.pdf",2,"Dépôt universitaire ouvert"),
 ("08_Dynamique_Physique","Transferts_Thermiques","Transferts thermiques — Cours en ligne (USTO)","(USTO)","Univ. Oran (USTO)",None,"Licence/Master","fr","https://www.univ-usto.dz/images/coursenligne/TT_KS.pdf","https://www.univ-usto.dz/images/coursenligne/TT_KS.pdf",3,"Dépôt universitaire ouvert"),
 ("08_Dynamique_Physique","Transferts_Thermiques","Transfert de chaleur (Univ. Biskra)","S. Bensaada","Univ. Biskra",None,"Licence/Master","fr","https://www.univ-biskra.dz/enseignant/bensaada/Transfert%20de%20chaleur.pdf","https://www.univ-biskra.dz/enseignant/bensaada/Transfert%20de%20chaleur.pdf",3,"Dépôt universitaire ouvert"),
 ("08_Dynamique_Physique","Vibrations_Mecaniques","Vibrations — Oscillateurs harmoniques (Univ. Le Mans)","C. Potel, P. Gatignol","Univ. Le Mans",None,"Licence","fr","https://perso.univ-lemans.fr/~cpotel/chap6_vibrations_1ddl_VAS1_potel_gatignol.pdf","https://perso.univ-lemans.fr/~cpotel/chap6_vibrations_1ddl_VAS1_potel_gatignol.pdf",2,"Dépôt universitaire ouvert"),
 ("08_Dynamique_Physique","Vibrations_Mecaniques","Cours de mécanique analytique et vibratoire (HAL)","(HAL)","HAL",2024,"Master","fr","https://cel.hal.science/hal-04553630v1/file/Cours%20de%20M%C3%A9canique%20Analytique%20et%20Vibratoire.pdf","https://cel.hal.science/hal-04553630v1/file/Cours%20de%20M%C3%A9canique%20Analytique%20et%20Vibratoire.pdf",2,"HAL — dépôt auteur"),
 ("05_Methodes_Numeriques","Analyse_Numerique","Analyse numérique (Univ. Lyon 1)","Pujo","Univ. Lyon 1",None,"Licence/Master","fr","https://math.univ-lyon1.fr/~pujo/analyse-num-cours.pdf","https://math.univ-lyon1.fr/~pujo/analyse-num-cours.pdf",1,"Dépôt universitaire ouvert"),
 ("05_Methodes_Numeriques","Analyse_Numerique","Cours d'analyse numérique (HAL)","(HAL CEL)","HAL",2024,"Licence/Master","fr","https://cel.hal.science/cel-00092967v2/file/anamat.pdf","https://cel.hal.science/cel-00092967v2/file/anamat.pdf",1,"HAL — dépôt auteur"),
 ("05_Methodes_Numeriques","Analyse_Numerique","Analyse numérique — Cours et exercices (Bechar)","N. Terfaya","Univ. Bechar",2023,"Licence","fr","https://www.univ-bechar.dz/site/wp-content/uploads/2023/12/Analyse_Numerique.pdf","https://www.univ-bechar.dz/site/wp-content/uploads/2023/12/Analyse_Numerique.pdf",1,"Dépôt universitaire ouvert"),
 ("01_Mathematiques","Algebre_Lineaire","Algèbre — Cours de première année (Exo7)","(Exo7)","Exo7 / Univ.",None,"Licence","fr","https://exo7.emath.fr/cours/livre-algebre-1.pdf","https://exo7.emath.fr/cours/livre-algebre-1.pdf",1,"Licence libre Exo7"),
 ("01_Mathematiques","Algebre_Lineaire","L'algèbre linéaire pour tous","A. Vallette","Univ. Paris 13",2015,"Licence","fr","https://www.math.univ-paris13.fr/~vallette/download/Alg%C3%A8bre%20lin%C3%A9aire%20pour%20tous.pdf","https://www.math.univ-paris13.fr/~vallette/download/Alg%C3%A8bre%20lin%C3%A9aire%20pour%20tous.pdf",1,"Dépôt universitaire ouvert"),
 ("01_Mathematiques","Algebre_Lineaire","Cours d'algèbre linéaire (Univ. Toulouse)","Letac","Univ. Toulouse",None,"Licence","fr","https://www.math.univ-toulouse.fr/~letac/deug105.pdf","https://www.math.univ-toulouse.fr/~letac/deug105.pdf",1,"Dépôt universitaire ouvert"),
 ("01_Mathematiques","Equations_Differentielles","Équations différentielles — Cours (Univ. Paris-Saclay)","T. Ramond","Univ. Paris-Saclay",None,"Licence","fr","https://www.imo.universite-paris-saclay.fr/~thierry.ramond/docs/cours/m318.pdf","https://www.imo.universite-paris-saclay.fr/~thierry.ramond/docs/cours/m318.pdf",1,"Dépôt universitaire ouvert"),
 ("01_Mathematiques","Equations_Differentielles","Équations différentielles ordinaires et partielles (Lyon 1)","Pujo","Univ. Lyon 1",None,"Licence/Master","fr","http://math.univ-lyon1.fr/~pujo/COURSEDO.pdf","http://math.univ-lyon1.fr/~pujo/COURSEDO.pdf",1,"Dépôt universitaire ouvert"),
 ("01_Mathematiques","Equations_Differentielles","Cours d'équations différentielles (Univ. Angers)","L. Evain","Univ. Angers",None,"Licence","fr","https://math.univ-angers.fr/~evain/_static/coursEquadiff.pdf","https://math.univ-angers.fr/~evain/_static/coursEquadiff.pdf",1,"Dépôt universitaire ouvert"),
]

def count(): return len(glob.glob(os.path.join(BASE,"**","*.pdf"),recursive=True))
def hashes():
    h={}
    for p in glob.glob(os.path.join(BASE,"**","*.pdf"),recursive=True):
        try: h[hashlib.md5(open(p,"rb").read()).hexdigest()]=os.path.basename(p)
        except: pass
    return h

def main():
    hs=hashes(); rows=[]
    print("Départ:",count(),"| cible:",TARGET)
    for (dom,sub,titre,auteur,org,annee,niveau,langue,src,url,prio,lic) in ENTRIES:
        if count()>=TARGET: break
        dest=os.path.join(BASE,dom,sub,slugify(titre)+".pdf")
        row=dict(titre=titre,auteur=auteur,organisme=org,annee=annee or "",matiere=dom+"/"+sub,niveau=niveau,langue=langue,format="PDF",source=src,url_reference=url,licence=lic,priorite=prio)
        try:
            final,size=download(url,dest); pages=pdf_pages(dest)
            h=hashlib.md5(open(dest,"rb").read()).hexdigest()
            if h in hs:
                os.remove(dest); row.update(fichier="",taille_octets=0,pages="",hash_md5=h,statut=f"DOUBLON_IGNORÉ (identique à {hs[h]})")
            else:
                hs[h]=os.path.basename(dest); row.update(fichier=dest,taille_octets=size,pages=pages,hash_md5=h,statut="TELECHARGE_VERIFIE")
            print(row["statut"],"|",titre[:70],"|",row["pages"],"p | total:",count())
        except Exception as e:
            row.update(fichier="",taille_octets=0,pages="",hash_md5="",statut=f"ECHEC: {e}")
            print("ECHEC |",titre[:70],"|",str(e)[:120])
        rows.append(row); time.sleep(0.4)
    fields=["titre","auteur","organisme","annee","matiere","niveau","langue","format","fichier","taille_octets","pages","hash_md5","source","url_reference","licence","priorite","statut"]
    out=os.path.join(BASE,"00_Catalogue_General","catalogue_vague3_directs.csv")
    with open(out,"w",newline="",encoding="utf-8") as f:
        w=csv.DictWriter(f,fieldnames=fields); w.writeheader(); w.writerows(rows)
    print(f"Nouveaux vérifiés (directs): {sum(1 for r in rows if r['statut']=='TELECHARGE_VERIFIE')} | Total: {count()} / {TARGET}")

if __name__=="__main__": main()
