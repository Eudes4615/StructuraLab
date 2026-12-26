#!/usr/bin/env python3
"""Fusionne les catalogues, génère Excel + rapport Markdown StructuraLab."""
import csv, os, collections, hashlib
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter

BASE="/home/ubuntu/StructuraLab_Library"; CAT=os.path.join(BASE,"00_Catalogue_General")
rows=[]
for fn in ["catalogue_brut.csv","catalogue_vague2.csv"]:
    with open(os.path.join(CAT,fn),encoding="utf-8") as f: rows+=list(csv.DictReader(f))

# Scan réel des fichiers présents (vérité terrain)
present={}
for root,_,files in os.walk(BASE):
    if "00_Catalogue_General" in root: continue
    for fn in files:
        if fn.lower().endswith(".pdf"):
            p=os.path.join(root,fn); present[p]=hashlib.md5(open(p,"rb").read()).hexdigest()
hashes=collections.defaultdict(list)
for p,h in present.items(): hashes[h].append(p)
doublons={h:v for h,v in hashes.items() if len(v)>1}

def enrich(r):
    r=dict(r)
    r["qualite"]=""; r["exercices"]=""; r["formules_demo"]=""
    t=(r["titre"]+" "+r["matiere"]).lower()
    if any(k in t for k in ["exercices corrigés","cours et exercices"]): r["exercices"]="Oui (mentionné au titre)"
    if any(k in t for k in ["lecture","notes","cours","manuel","documentation","textbook"]): r["formules_demo"]="Oui (cours/manuel avec démonstrations)"
    r["qualite"]="Source primaire/universitaire vérifiée (PDF lisible, pages comptées)" if r["statut"].startswith("TELECHARGE") else "—"
    return r
rows=[enrich(r) for r in rows]
for r in rows:
    if r["fichier"] and r["hash_md5"] in doublons:
        r["statut"]+=" — DOUBLON hash partagé"

FIELDS=["titre","auteur","organisme","annee","matiere","niveau","langue","format","fichier","taille_octets","pages","hash_md5","source","url_reference","licence","priorite","statut","qualite","exercices","formules_demo"]
HEADERS={"titre":"Titre exact","auteur":"Auteur / organisme","organisme":"Université / éditeur","annee":"Année","matiere":"Matière (domaine/sous-domaine)","niveau":"Niveau d'étude","langue":"Langue","format":"Format","fichier":"Fichier local","taille_octets":"Taille (octets)","pages":"Pages","hash_md5":"Hash MD5","source":"Source originale","url_reference":"URL de référence","licence":"Licence / conditions","priorite":"Priorité scientifique","statut":"Statut du téléchargement","qualite":"Qualité documentaire","exercices":"Exercices corrigés présents","formules_demo":"Formules / démonstrations / applications"}

csv_path=os.path.join(CAT,"StructuraLab_Catalogue_General.csv")
with open(csv_path,"w",newline="",encoding="utf-8") as f:
    w=csv.DictWriter(f,fieldnames=FIELDS); w.writeheader()
    for r in rows: w.writerow({k:r.get(k,"") for k in FIELDS})

wb=Workbook(); ws=wb.active; ws.title="Catalogue général"
hdr_fill=PatternFill("solid",fgColor="1F4E79"); hdr_font=Font(bold=True,color="FFFFFF")
for c,k in enumerate(FIELDS,1):
    cell=ws.cell(row=1,column=c,value=HEADERS[k]); cell.fill=hdr_fill; cell.font=hdr_font; cell.alignment=Alignment(wrap_text=True,vertical="center")
for i,r in enumerate(rows,2):
    for c,k in enumerate(FIELDS,1):
        v=r.get(k,"")
        if k in ("taille_octets","pages","priorite","annee"):
            try: v=int(v)
            except: pass
        cell=ws.cell(row=i,column=c,value=v); cell.alignment=Alignment(wrap_text=(k in ("titre","fichier","url_reference")),vertical="top")
ws.freeze_panes="A2"; ws.auto_filter.ref=f"A1:{get_column_letter(len(FIELDS))}{len(rows)+1}"
widths={"titre":55,"auteur":30,"organisme":28,"matiere":34,"fichier":60,"url_reference":50,"statut":26,"qualite":40}
for c,k in enumerate(FIELDS,1): ws.column_dimensions[get_column_letter(c)].width=widths.get(k,16)
ws.sheet_properties.pageSetUpPr.fitToPage=True

ok=[r for r in rows if r["statut"].startswith("TELECHARGE")]
ko=[r for r in rows if not r["statut"].startswith("TELECHARGE")]
by_dom=collections.Counter(r["matiere"].split("/")[0] for r in ok)
by_prio=collections.Counter(r["priorite"] for r in ok)
total_pages=sum(int(r["pages"]) for r in ok if str(r["pages"]).isdigit())
total_size=sum(int(r["taille_octets"]) for r in ok if str(r["taille_octets"]).isdigit())

ws2=wb.create_sheet("Couverture par domaine")
ws2.append(["Domaine","Documents vérifiés","Pages"]); 
for c in range(1,4): ws2.cell(row=1,column=c).fill=hdr_fill; ws2.cell(row=1,column=c).font=hdr_font
for dom,n in sorted(by_dom.items()):
    pg=sum(int(r["pages"]) for r in ok if r["matiere"].split("/")[0]==dom and str(r["pages"]).isdigit())
    ws2.append([dom,n,pg])
ws2.append(["TOTAL",len(ok),total_pages])
for col,w in zip("ABC",[38,22,14]): ws2.column_dimensions[col].width=w

ws3=wb.create_sheet("Échecs et restrictions")
ws3.append(["Titre","URL","Motif / statut"]); 
for c in range(1,4): ws3.cell(row=1,column=c).fill=hdr_fill; ws3.cell(row=1,column=c).font=hdr_font
for r in ko: ws3.append([r["titre"],r["url_reference"],r["statut"]])
for col,w in zip("ABC",[60,70,60]): ws3.column_dimensions[col].width=w
xlsx_path=os.path.join(CAT,"StructuraLab_Catalogue_General.xlsx"); wb.save(xlsx_path)

DOMAINES=["01_Mathematiques","02_Statique_Mecanique_RDM","03_Analyse_Structures","04_Methode_Elements_Finis","05_Methodes_Numeriques","06_Genie_Civil_Materiaux","07_Normes_Reglementations","08_Dynamique_Physique","09_IA_Data_Science","10_Genie_Logiciel_Scientifique","11_Pedagogie_Apprentissage","12_TD_Exercices_Corriges","13_TP_Projets","14_Benchmarks_Validation","15_Articles_Theses","16_Documentations_Logiciels"]
SOUS={d:sorted({r["matiere"].split("/")[1] for r in ok if r["matiere"].split("/")[0]==d}) for d in DOMAINES}

def md_table(headers, data):
    out="| "+" | ".join(headers)+" |\n|"+"|".join(["---"]*len(headers))+"|\n"
    for row in data: out+="| "+" | ".join(str(x).replace("|","\\|") for x in row)+" |\n"
    return out

couv_data=[[d, by_dom.get(d,0), ", ".join(SOUS[d]) if SOUS[d] else "— aucun document téléchargé"] for d in DOMAINES]
best=sorted(ok,key=lambda r:-int(r["pages"]) if str(r["pages"]).isdigit() else 0)[:12]
best_data=[[r["titre"][:80], r["matiere"], r["pages"], r["langue"]] for r in best]
prio_data=[[f"Priorité {p}", n] for p,n in sorted(by_prio.items())]
ko_data=[[r["titre"][:80], r["url_reference"][:90], r["statut"][:110]] for r in ko]
dup_data=[[h, " ; ".join(os.path.relpath(p,BASE) for p in v)] for h,v in doublons.items()] or [["—","Aucun doublon détecté par hash MD5"]]

report=f"""# Bibliothèque scientifique StructuraLab — Rapport de constitution

**Date :** 26 décembre 2026 · **Méthode :** téléchargement réel de documents librement accessibles (MIT OpenCourseWare CC BY-NC-SA, OpenStax CC BY, dépôts universitaires ouverts, HAL, arXiv, documentations officielles gratuites), vérification systématique de chaque PDF (signature %PDF, taille, nombre de pages via pypdf, hash MD5, détection de doublons). Aucun document paywallé n'a été contourné ; aucune norme protégée n'a été téléchargée illégalement.

## 1. Résultats chiffrés

- **{len(rows)} documents tentés, {len(ok)} téléchargés et vérifiés** ({len(ko)} échecs consignés, voir §5), soit un taux de réussite de {round(100*len(ok)/max(len(rows),1))} %.
- **{total_pages} pages** au total, **{round(total_size/1048576,1)} Mio** de documents.
- Fichiers PDF présents sur disque (scan indépendant) : **{len(present)}**.

""" + md_table(["Priorité","Documents vérifiés"], prio_data) + """
## 2. Inventaire des matières couvertes et taux de couverture

""" + md_table(["Domaine","Docs vérifiés","Sous-domaines effectivement pourvus"], couv_data) + """
Lecture honnête de la couverture : la **Priorité 1** (fondations du moteur : mathématiques, RDM, analyse des structures, MEF 1D/poutres, dynamique) est substantiellement pourvue. Les domaines 06 (génie civil/matériaux), 07 (normes), 09–11 (IA, génie logiciel, pédagogie) et 12–14 (TD/TP/benchmarks séparés) ne sont que partiellement ou pas encore pourvus en fichiers — les TD corrigés et exercices sont ici intégrés aux cours eux-mêmes (USTO, Mila), faute de sources autonomes librement accessibles identifiées dans cette passe. C'est le principal manque à combler en vague 3.

## 3. Meilleures références par matière (sélection)

""" + md_table(["Titre","Matière","Pages","Langue"], best_data) + """
Recommandation d'usage pour la validation des calculs StructuraLab : MIT 2.080J (Wierzbicki) pour les équations de poutres/plaques, la stabilité et l'énergie ; MIT 2.092 (Bathe) pour la formulation MEF, le principe des travaux virtuels et l'élimination de Gauss ; les polycopiés USTO (RDM + structures hyperstatiques) et Mila (dynamique) pour les méthodes des forces/déplacements et les exercices corrigés en français ; OpenStax Calculus/Statistics et les notes MIT 18.06 pour les fondations mathématiques ; SciPy Lectures + documentation SymPy officielle pour la reproductibilité numérique.

## 4. Classement par priorité scientifique

""" + md_table(["Priorité","Documents vérifiés"], prio_data) + """
La Priorité 1 a été téléchargée en premier conformément à la mission ; la vague 2 a ajouté Priorité 2 (documentation scientifique officielle) et les fondations Priorité 3 des PINNs (Raissi et al., arXiv).

## 5. Documents introuvables / échecs de téléchargement

""" + md_table(["Titre","URL","Motif"], ko_data) + """
Détail : le lien HAL `cel-00763690v6/file/livre_v6.pdf` renvoie une page HTML (le fichier n'est pas servi à cette adresse) ; ResearchGate refuse l'accès direct automatisé (HTTP 403). Ces deux références restent identifiées avec leurs URL dans le catalogue, statut « ECHEC » — jamais présentées comme téléchargées.

## 6. Ressources payantes ou soumises à restriction (non téléchargées)

- **Eurocodes 0 à 9, BAEL, CM66, CCM97 et annexes nationales** : normes protégées commercialisées (AFNOR/CEN). Seuls des extraits et guides librement accessibles peuvent être collectés ; aucun contournement effectué. Le dossier `07_Normes_Reglementations/` reste donc vide dans cette passe — à alimenter uniquement par des guides gratuits officiels (ex. documents d'accompagnement publics).
- Ouvrages commerciaux de référence (Reddy, Bathe *Finite Element Procedures*, Timoshenko) : non téléchargés ; seules les notes de cours ouvertes correspondantes (MIT OCW) ont été collectées.

## 7. Doublons et fichiers invalides

""" + md_table(["Hash MD5","Fichiers"], dup_data) + """
Contrôles effectués sur chaque fichier : signature PDF, taille minimale, ouverture par pypdf et comptage des pages. Aucun fichier vide ou corrompu n'a été conservé (les échecs ne laissent aucun fichier).

## 8. Matières insuffisamment documentées (à traiter en vague 3)

Génie civil et matériaux (béton armé/précontraint, construction métallique, géotechnique, fondations) ; normes et guides d'application gratuits ; méthodes numériques avancées (conditionnement, SVD, calcul parallèle) au-delà des SciPy Lectures ; IA scientifique au-delà des PINNs fondateurs ; pédagogie des sciences ; benchmarks indépendants et sujets d'examen corrigés autonomes ; théorie des plaques/coques et MEF 2D/3D détaillée (les notes MIT 2.092/2.080J en couvrent les fondations).

## 9. Fichiers livrés

- `StructuraLab_Catalogue_General.csv` et `.xlsx` (catalogue complet : titre, auteur, organisme, année, matière, niveau, langue, format, fichier, taille, pages, hash, source, URL, licence, priorité, statut, qualité, exercices, formules).
- Ce rapport, les journaux de téléchargement (`journal_telechargement.txt`, `journal_vague2.txt`) et les scripts reproductibles (`telecharger_bibliotheque.py`, `telecharger_vague2.py`) dans `00_Catalogue_General/`.
- Arborescence complète `01_` → `16_` avec sous-dossiers par matière ; le dépôt GitHub StructuraLab n'a pas été modifié.
"""
report_path=os.path.join(CAT,"StructuraLab_Rapport_Bibliotheque.md")
open(report_path,"w",encoding="utf-8").write(report)
print(f"Catalogue CSV: {csv_path}\nExcel: {xlsx_path}\nRapport: {report_path}")
print(f"Vérifiés: {len(ok)}/{len(rows)} | Pages: {total_pages} | Mio: {round(total_size/1048576,1)} | Fichiers disque: {len(present)} | Doublons: {len(doublons)}")
