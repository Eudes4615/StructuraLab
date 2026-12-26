# Bibliothèque scientifique StructuraLab

Bibliothèque de références librement accessibles constituée pour fonder et valider les calculs du moteur scientifique StructuraLab (équations, hypothèses, conventions de signe, solutions analytiques et exemples de calcul indépendants).

## Contenu

- `00_Catalogue_General/` — catalogue général (CSV et Excel), rapport détaillé, journaux et scripts de téléchargement reproductibles.
- `01_Mathematiques/` à `16_Documentations_Logiciels/` — documents classés par domaine et sous-domaine : mathématiques, statique/RDM, analyse des structures, méthode des éléments finis, méthodes numériques, génie civil et matériaux, normes et réglementations, dynamique et physique, IA et science des données, génie logiciel scientifique, pédagogie, TD/exercices corrigés, TP/projets, benchmarks et validation, articles et thèses, documentations officielles de logiciels.
- `scripts/` — vérification automatique reproductible : `python bibliotheque/scripts/audit_library.py` (intégrité, doublons, cohérence catalogue ↔ fichiers), `rebuild_catalog.py` (reconstruction du catalogue depuis les fichiers réels), `download_supplements.py` (compléments ciblés vérifiés).

## État de la collection (audit 2026-12-26, branche `docs/library-audit-and-repair`)

172 documents présents dans le dépôt (15 391 pages, ~634 Mio), 0 PDF corrompu, 0 doublon exact, catalogue 100 % cohérent avec les fichiers (chemins relatifs uniquement, titres non tronqués, statuts de téléchargement/vérification/redistribution distincts). Sources : manuels OpenStax (CC BY), notes et devoirs MIT OpenCourseWare (CC BY-NC-SA 4.0, attribution au catalogue), polycopiés universitaires ouverts, HAL, arXiv (PINNs), documentations officielles gratuites (SciPy Lectures, SymPy). Aucune norme protégée (Eurocodes, BAEL, CM66, CCM97) n'est incluse.

Note GitHub : deux manuels OpenStax dépassant la limite de 100 Mio par fichier (Algebra and Trigonometry 2e, Precalculus 2e) sont téléchargés et vérifiés mais exclus de ce dépôt ; ils portent le statut `EXCLU_DEPOT_TAILLE` au catalogue (174 entrées au total). Voir `00_Catalogue_General/RAPPORT_AUDIT.md` et `LICENCES.md`.

## Catalogue et limites

Le détail (ID, titre, auteur, institution, année, domaine, sous-domaine, licence, statuts, taille, pages, démonstrations/exercices/corrigés, priorité) est dans `00_Catalogue_General/StructuraLab_Catalogue_General.csv` et `.xlsx`. Les anomalies corrigées, la couverture par matière, les documents exclus et les domaines insuffisamment documentés sont consignés dans `00_Catalogue_General/RAPPORT_AUDIT.md` ; les conditions de redistribution par famille de sources dans `LICENCES.md`.
