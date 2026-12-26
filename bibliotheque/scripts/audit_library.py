#!/usr/bin/env python3
"""StructuraLab library audit.

Usage (from repo root):  python bibliotheque/scripts/audit_library.py
Checks every PDF under bibliotheque/: integrity, emptiness, text extractability,
exact duplicates (MD5), generic filenames, size>100MiB (GitHub limit), and
coherence with bibliotheque/00_Catalogue_General/StructuraLab_Catalogue_General.csv
(relative paths only). Writes bibliotheque/00_Catalogue_General/audit_rapport.json
and prints a summary. Exit code 1 if blocking anomalies persist.
"""
import csv, hashlib, os, re, sys, json, collections

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
BIBLIO = os.path.dirname(SCRIPT_DIR)                      # .../bibliotheque
REPO = os.path.dirname(BIBLIO)
CAT_CSV = os.path.join(BIBLIO, "00_Catalogue_General", "StructuraLab_Catalogue_General.csv")
OUT_JSON = os.path.join(BIBLIO, "00_Catalogue_General", "audit_rapport.json")
MAX_BYTES = 100 * 1048576
GENERIC = re.compile(r"^(a|lec\d+|lecture\d+|mit[\w_]*|hw\d+|homework|document|fichier|untitled.*)\.pdf$", re.I)

def rel(path): return os.path.relpath(path, REPO)

def pdf_info(path):
    info = {"pages": None, "text_chars_first_page": None, "error": None, "title_meta": None}
    try:
        from pypdf import PdfReader
        r = PdfReader(path)
        info["pages"] = len(r.pages)
        try:
            info["title_meta"] = (r.metadata or {}).get("/Title")
        except Exception:
            pass
        if r.pages:
            t = r.pages[0].extract_text() or ""
            info["text_chars_first_page"] = len(t.strip())
    except Exception as e:
        info["error"] = f"{type(e).__name__}: {e}"
    return info

def main():
    pdfs = []
    for root, dirs, files in os.walk(BIBLIO):
        if "hors_github_trop_volumineux" in root:
            continue
        for fn in files:
            if fn.lower().endswith(".pdf"):
                pdfs.append(os.path.join(root, fn))
    pdfs.sort()

    anomalies = []          # blocking
    warnings = []
    hashes = collections.defaultdict(list)
    records = []
    for p in pdfs:
        rp = rel(p); size = os.path.getsize(p)
        head = open(p, "rb").read(4) if size else b""
        is_pdf = head == b"%PDF"
        info = pdf_info(p) if is_pdf else {"pages": None, "text_chars_first_page": None, "error": "signature %PDF absente", "title_meta": None}
        h = hashlib.md5(open(p, "rb").read()).hexdigest() if size else ""
        if h: hashes[h].append(rp)
        rec = {"chemin_relatif": rp, "taille_octets": size, "pages": info["pages"],
               "texte_page1_chars": info["text_chars_first_page"], "hash_md5": h,
               "titre_metadonnee": info["title_meta"]}
        records.append(rec)
        if size == 0: anomalies.append(f"VIDE: {rp}")
        if not is_pdf: anomalies.append(f"PDF_INVALIDE (signature): {rp}")
        if info["error"] and is_pdf: anomalies.append(f"PDF_ILLISIBLE ({info['error']}): {rp}")
        if size > MAX_BYTES: anomalies.append(f"DEPASSE_100Mio_GITHUB ({round(size/1048576,1)} Mio): {rp}")
        if GENERIC.match(os.path.basename(p)): warnings.append(f"NOM_GENERIQUE: {rp}")
        if info["text_chars_first_page"] == 0: warnings.append(f"SANS_TEXTE_PAGE1 (scanné?): {rp}")

    doublons = {h: v for h, v in hashes.items() if len(v) > 1}
    for h, v in doublons.items():
        anomalies.append(f"DOUBLON_EXACT md5={h}: {' | '.join(v)}")

    # Catalogue coherence
    cat_issues = []
    if os.path.exists(CAT_CSV):
        with open(CAT_CSV, encoding="utf-8") as f:
            rows = list(csv.DictReader(f))
        cat_paths = set()
        for i, r in enumerate(rows, 2):
            chemin = (r.get("chemin_relatif") or "").strip()
            statut_dl = (r.get("statut_telechargement") or "").strip()
            if chemin.startswith("/home/") or chemin.startswith("/"):
                cat_issues.append(f"ligne {i}: chemin local non portable: {chemin[:80]}")
            if chemin:
                cat_paths.add(chemin)
                if not os.path.exists(os.path.join(REPO, chemin)) and "ABSENT" not in statut_dl.upper() and "EXCLU" not in statut_dl.upper():
                    cat_issues.append(f"ligne {i}: fichier catalogue absent du dépôt: {chemin}")
            titre = (r.get("titre") or "").strip()
            if not titre: cat_issues.append(f"ligne {i}: titre manquant")
            if titre.endswith("...") or titre.endswith("…"): cat_issues.append(f"ligne {i}: titre tronqué: {titre[:70]}")
        disk_rel = {rel(p) for p in pdfs}
        for rp in sorted(disk_rel - cat_paths):
            cat_issues.append(f"fichier présent sans entrée catalogue: {rp}")
    else:
        cat_issues.append("catalogue CSV introuvable")

    report = {
        "nb_pdf_scannes": len(pdfs),
        "pages_totales": sum(r["pages"] or 0 for r in records),
        "taille_totale_octets": sum(r["taille_octets"] for r in records),
        "anomalies_bloquantes": anomalies,
        "avertissements": warnings,
        "doublons_exacts": doublons,
        "problemes_catalogue": cat_issues,
        "documents": records,
    }
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=1)

    print(f"PDF scannés: {len(pdfs)} | pages: {report['pages_totales']} | taille: {round(report['taille_totale_octets']/1048576,1)} Mio")
    print(f"Anomalies bloquantes: {len(anomalies)}")
    for a in anomalies: print("  [BLOQUANT]", a)
    print(f"Avertissements: {len(warnings)}")
    for w in warnings[:40]: print("  [WARN]", w)
    print(f"Problèmes catalogue: {len(cat_issues)}")
    for c in cat_issues[:60]: print("  [CAT]", c)
    print(f"Rapport JSON: {rel(OUT_JSON)}")
    return 1 if (anomalies or cat_issues) else 0

if __name__ == "__main__":
    sys.exit(main())
