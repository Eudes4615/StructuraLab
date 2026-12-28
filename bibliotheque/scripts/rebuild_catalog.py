#!/usr/bin/env python3
"""Rebuild StructuraLab_Catalogue_General.csv/.xlsx from real files in bibliotheque/.
- Relative repo paths only (bibliotheque/...).
- No truncated titles: full titles from source catalogues; INCONNU/À VÉRIFIER if unknown.
- Separate statuses: telechargement / verification / redistribution.
- Redistribution: A (licence ouverte vérifiée), B (incertaine/non vérifiée), C (restreint).
Run from repo root: python bibliotheque/scripts/rebuild_catalog.py
"""
import csv, os, re, sys, json, hashlib, glob, collections

SCRIPT_DIR=os.path.dirname(os.path.abspath(__file__))
BIBLIO=os.path.dirname(SCRIPT_DIR); REPO=os.path.dirname(BIBLIO)
CATDIR=os.path.join(BIBLIO,"00_Catalogue_General")
OUT_CSV=os.path.join(CATDIR,"StructuraLab_Catalogue_General.csv")
OUT_XLSX=os.path.join(CATDIR,"StructuraLab_Catalogue_General.xlsx")

def rel(p): return os.path.relpath(p,REPO)

def clean_title(t):
    t=(t or "").strip()
    t=re.sub(r"\s*\(<a.*$","",t).strip()
    t=re.sub(r"\s*\(PDF[^)]*\)\s*\(<a.*$","",t).strip()
    t=re.sub(r"\s+"," ",t)
    return t

def licence_class(lic):
    l=(lic or "").lower()
    if "cc by 4.0" in l or "cc by-nc-sa" in l or "cc by-nc" in l or l.strip()=="bsd (documentation sympy)" or "cc by (scipy lectures)" in l:
        return ("A — Redistribuable (licence ouverte, attribution au catalogue)", lic or "CC")
    if any(k in l for k in ["hal","arxiv","dépôt","depot","universitaire","exo7","femto","mit ocw / usage","usage éducatif"]):
        return ("B — Accessible, redistribution non vérifiée individuellement", lic or "À VÉRIFIER")
    return ("B — Accessible, redistribution non vérifiée individuellement", lic or "À VÉRIFIER")

def type_ressource(titre, matiere):
    t=(titre+" "+matiere).lower()
    if "problem set" in t or "homework" in t or "assignments" in t or "recitations" in t: return "TD / devoir"
    if "lecture" in t or "notes" in t: return "Notes de cours"
    if "documentation" in t or "lectures" in t and "scipy" in t: return "Documentation officielle"
    if "arxiv" in t or "physics informed" in t: return "Article scientifique"
    return "Cours / manuel"

def demos_exos(titre):
    t=titre.lower()
    demos="Oui" if any(k in t for k in ["cours","manuel","lecture","notes","calculus","physics","documentation","textbook"]) else "À VÉRIFIER"
    exos="Oui" if any(k in t for k in ["exercices","problem set","homework","assignments","recitations"]) else "Non / À VÉRIFIER"
    corr="Oui" if ("sol" in t and ("hw" in t or "homework" in t or "problem" in t)) or "corrigés" in t or "solutions" in t else "Non / À VÉRIFIER"
    return demos,exos,corr

# 1) Load all source catalogues (old waves) keyed by basename and by url
sources=[]
for fn in ["catalogue_brut.csv","catalogue_vague2.csv","catalogue_vague3_mit.csv","catalogue_vague3_directs.csv","catalogue_vague3_mit_b.csv","catalogue_supplements.csv"]:
    p=os.path.join(CATDIR,fn)
    if os.path.exists(p):
        with open(p,encoding="utf-8") as f:
            for r in csv.DictReader(f): sources.append(r)
by_basename={}; by_url={}
for r in sources:
    f=(r.get("fichier") or "").strip()
    if f: by_basename.setdefault(os.path.basename(f),r)
    u=(r.get("url_reference") or "").strip()
    if u: by_url.setdefault(u,r)
    s=(r.get("source") or "").strip()
    if s: by_url.setdefault(s,r)

# 2) Audit json for pages/size/hash (fresh)
audit_path=os.path.join(CATDIR,"audit_rapport.json")
audit=json.load(open(audit_path,encoding="utf-8")) if os.path.exists(audit_path) else {"documents":[]}
by_rel={d["chemin_relatif"]:d for d in audit["documents"]}

# 3) Disk files (repo bibliotheque, excluding hors_github)
pdfs=[]
for root,dirs,files in os.walk(BIBLIO):
    if "hors_github_trop_volumineux" in root: continue
    for fn in files:
        if fn.lower().endswith(".pdf"): pdfs.append(os.path.join(root,fn))
pdfs.sort()

DOMAINES_ORDRE=["01_Mathematiques","02_Statique_Mecanique_RDM","03_Analyse_Structures","04_Methode_Elements_Finis","05_Methodes_Numeriques","06_Genie_Civil_Materiaux","07_Normes_Reglementations","08_Dynamique_Physique","09_IA_Data_Science","10_Genie_Logiciel_Scientifique","11_Pedagogie_Apprentissage","12_TD_Exercices_Corriges","13_TP_Projets","14_Benchmarks_Validation","15_Articles_Theses","16_Documentations_Logiciels"]

rows=[]; counter=collections.Counter()
for p in pdfs:
    rp=rel(p); base=os.path.basename(p)
    parts=rp.split("/")
    domaine=parts[1] if len(parts)>1 else "INCONNU"
    sous=parts[2] if len(parts)>2 else "INCONNU"
    counter[domaine]+=1
    did=f"SL-{domaine[:2]}-{counter[domaine]:03d}"
    src=by_basename.get(base) or {}
    # fallback: match by matiere+approx title not attempted (avoid false joins)
    titre=clean_title(src.get("titre") or "")
    if not titre or titre.lower().startswith("mit ocw") and " — " not in titre:
        titre=clean_title(src.get("titre") or base)
    if not titre: titre=base
    lic_raw=(src.get("licence") or "").strip()
    statut_redist, lic_out = licence_class(lic_raw)
    if not lic_raw: lic_out="À VÉRIFIER"
    demos,exos,corr=demos_exos(titre)
    a=by_rel.get(rp,{})
    rows.append({
        "id_documentaire":did,
        "titre":titre,
        "auteur":(src.get("auteur") or "INCONNU").strip() or "INCONNU",
        "institution":(src.get("organisme") or "INCONNU").strip() or "INCONNU",
        "annee":(src.get("annee") or "INCONNU").strip() or "INCONNU",
        "domaine":domaine,"sous_domaine":sous,
        "niveau":(src.get("niveau") or "À VÉRIFIER").strip() or "À VÉRIFIER",
        "langue":(src.get("langue") or "À VÉRIFIER").strip() or "À VÉRIFIER",
        "type_ressource":type_ressource(titre, rp),
        "nom_fichier":base,
        "chemin_relatif":rp,
        "url_source":(src.get("url_reference") or src.get("source") or "À VÉRIFIER").strip() or "À VÉRIFIER",
        "licence":lic_out,
        "statut_telechargement":"PRESENT_DANS_DEPOT",
        "statut_verification":"VERIFIE" if a.get("pages") else "À VÉRIFIER",
        "statut_redistribution":statut_redist,
        "taille_octets":a.get("taille_octets",""),
        "pages":a.get("pages","") if a.get("pages") is not None else "",
        "presence_demos":demos,"presence_exercices":exos,"presence_corriges":corr,
        "priorite":(src.get("priorite") or "À VÉRIFIER").strip() or "À VÉRIFIER",
        "commentaires":("Métadonnées héritées des catalogues de collecte, titre nettoyé sans troncature." if src else "À VÉRIFIER: aucune entrée source retrouvée par nom de fichier."),
    })

# 4) Absent/excluded entries: the 2 >100MiB OpenStax manuals (downloaded, excluded from GitHub)
absents=[
 ("SL-01-EX01","Algebra and Trigonometry 2e","OpenStax (Rice University)","OpenStax","2015","01_Mathematiques","Algebre_Trigonometrie","Licence","en","Cours / manuel","Algebra_and_Trigonometry_2e.pdf","bibliotheque/01_Mathematiques/Algebre_Trigonometrie/Algebra_and_Trigonometry_2e.pdf","https://assets.openstax.org/oscms-prodcms/media/documents/algebra-and-trigonometry-2e_-_WEB.pdf","CC BY 4.0","EXCLU_DEPOT_TAILLE (>100 Mio, limite GitHub)","VERIFIE (local)","A — Redistribuable (licence ouverte, attribution au catalogue)",116281063,1467,"Oui","Oui","Non / À VÉRIFIER","1","Téléchargé et vérifié localement; exclu du dépôt GitHub pour taille. Conservé hors dépôt."),
 ("SL-01-EX02","Precalculus 2e","OpenStax (Rice University)","OpenStax","2014","01_Mathematiques","Algebre_Trigonometrie","Licence","en","Cours / manuel","Precalculus_2e.pdf","bibliotheque/01_Mathematiques/Algebre_Trigonometrie/Precalculus_2e.pdf","https://assets.openstax.org/oscms-prodcms/media/documents/precalculus-2e_-_WEB.pdf","CC BY 4.0","EXCLU_DEPOT_TAILLE (>100 Mio, limite GitHub)","VERIFIE (local)","A — Redistribuable (licence ouverte, attribution au catalogue)",114386806,1411,"Oui","Oui","Non / À VÉRIFIER","1","Téléchargé et vérifié localement; exclu du dépôt GitHub pour taille. Conservé hors dépôt."),
]
FIELDS=["id_documentaire","titre","auteur","institution","annee","domaine","sous_domaine","niveau","langue","type_ressource","nom_fichier","chemin_relatif","url_source","licence","statut_telechargement","statut_verification","statut_redistribution","taille_octets","pages","presence_demos","presence_exercices","presence_corriges","priorite","commentaires"]
for ab in absents:
    rows.append(dict(zip(FIELDS,ab)))

rows.sort(key=lambda r:(DOMAINES_ORDRE.index(r["domaine"]) if r["domaine"] in DOMAINES_ORDRE else 99, r["chemin_relatif"]))
with open(OUT_CSV,"w",newline="",encoding="utf-8") as f:
    w=csv.DictWriter(f,fieldnames=FIELDS); w.writeheader(); w.writerows(rows)

from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
wb=Workbook(); ws=wb.active; ws.title="Catalogue général"
fill=PatternFill("solid",fgColor="1F4E79"); font=Font(bold=True,color="FFFFFF")
for c,k in enumerate(FIELDS,1):
    cell=ws.cell(row=1,column=c,value=k); cell.fill=fill; cell.font=font; cell.alignment=Alignment(wrap_text=True,vertical="center")
for i,r in enumerate(rows,2):
    for c,k in enumerate(FIELDS,1):
        v=r.get(k,"")
        if k in ("taille_octets","pages"):
            try: v=int(v)
            except: pass
        cell=ws.cell(row=i,column=c,value=v); cell.alignment=Alignment(wrap_text=(k in ("titre","chemin_relatif","url_source","commentaires")),vertical="top")
ws.freeze_panes="A2"; ws.auto_filter.ref=f"A1:{get_column_letter(len(FIELDS))}{len(rows)+1}"
widths={"titre":60,"chemin_relatif":55,"url_source":45,"commentaires":45,"statut_redistribution":40}
for c,k in enumerate(FIELDS,1): ws.column_dimensions[get_column_letter(c)].width=widths.get(k,16)
ws.sheet_properties.pageSetUpPr.fitToPage=True
wb.save(OUT_XLSX)
present=[r for r in rows if r["statut_telechargement"]=="PRESENT_DANS_DEPOT"]
print(f"Catalogue reconstruit: {len(rows)} entrées ({len(present)} présents + {len(rows)-len(present)} exclus taille)")
print(f"CSV: {rel(OUT_CSV)}\nXLSX: {rel(OUT_XLSX)}")
print("A:",sum(1 for r in rows if r['statut_redistribution'].startswith('A')),"B:",sum(1 for r in rows if r['statut_redistribution'].startswith('B')),"C:",sum(1 for r in rows if r['statut_redistribution'].startswith('C')))
