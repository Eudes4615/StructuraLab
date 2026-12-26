# Bibliothèque scientifique StructuraLab — Rapport de constitution

**Date :** 26 décembre 2026 · **Méthode :** téléchargement réel de documents librement accessibles (MIT OpenCourseWare CC BY-NC-SA, OpenStax CC BY, dépôts universitaires ouverts, HAL, arXiv, documentations officielles gratuites), vérification systématique de chaque PDF (signature %PDF, taille, nombre de pages via pypdf, hash MD5, détection de doublons). Aucun document paywallé n'a été contourné ; aucune norme protégée n'a été téléchargée illégalement.

## 1. Résultats chiffrés

- **39 documents tentés, 36 téléchargés et vérifiés** (3 échecs consignés, voir §5), soit un taux de réussite de 92 %.
- **9965 pages** au total, **314.9 Mio** de documents.
- Fichiers PDF présents sur disque (scan indépendant) : **36**.

| Priorité | Documents vérifiés |
|---|---|
| Priorité 1 | 29 |
| Priorité 2 | 5 |
| Priorité 3 | 2 |

## 2. Inventaire des matières couvertes et taux de couverture

| Domaine | Docs vérifiés | Sous-domaines effectivement pourvus |
|---|---|---|
| 01_Mathematiques | 5 | Algebre_Lineaire, Analyse_Calculus, Probabilites_Statistiques |
| 02_Statique_Mecanique_RDM | 10 | Mecanique_Structures_MIT_2.080J, RDM_Cours |
| 03_Analyse_Structures | 1 | Structures_Hyperstatiques |
| 04_Methode_Elements_Finis | 12 | MEF_Cours_FR, MEF_MIT_2.092 |
| 05_Methodes_Numeriques | 0 | — aucun document téléchargé |
| 06_Genie_Civil_Materiaux | 0 | — aucun document téléchargé |
| 07_Normes_Reglementations | 0 | — aucun document téléchargé |
| 08_Dynamique_Physique | 4 | Dynamique_Structures, Physique_Generale |
| 09_IA_Data_Science | 0 | — aucun document téléchargé |
| 10_Genie_Logiciel_Scientifique | 0 | — aucun document téléchargé |
| 11_Pedagogie_Apprentissage | 0 | — aucun document téléchargé |
| 12_TD_Exercices_Corriges | 0 | — aucun document téléchargé |
| 13_TP_Projets | 0 | — aucun document téléchargé |
| 14_Benchmarks_Validation | 0 | — aucun document téléchargé |
| 15_Articles_Theses | 2 | PINNs |
| 16_Documentations_Logiciels | 2 | SciPy_Lectures, SymPy |

Lecture honnête de la couverture : la **Priorité 1** (fondations du moteur : mathématiques, RDM, analyse des structures, MEF 1D/poutres, dynamique) est substantiellement pourvue. Les domaines 06 (génie civil/matériaux), 07 (normes), 09–11 (IA, génie logiciel, pédagogie) et 12–14 (TD/TP/benchmarks séparés) ne sont que partiellement ou pas encore pourvus en fichiers — les TD corrigés et exercices sont ici intégrés aux cours eux-mêmes (USTO, Mila), faute de sources autonomes librement accessibles identifiées dans cette passe. C'est le principal manque à combler en vague 3.

## 3. Meilleures références par matière (sélection)

| Titre | Matière | Pages | Langue |
|---|---|---|---|
| SymPy 1.14 documentation (PDF officiel) | 16_Documentations_Logiciels/SymPy | 3622 | en |
| University Physics Volume 1 | 08_Dynamique_Physique/Physique_Generale | 998 | en |
| Calculus Volume 3 | 01_Mathematiques/Analyse_Calculus | 913 | en |
| Introductory Statistics 2e | 01_Mathematiques/Probabilites_Statistiques | 847 | en |
| Calculus Volume 1 | 01_Mathematiques/Analyse_Calculus | 769 | en |
| Calculus Volume 2 | 01_Mathematiques/Analyse_Calculus | 737 | en |
| Scipy Lecture Notes (édition 2022.1) | 16_Documentations_Logiciels/SciPy_Lectures | 674 | en |
| Résistance des matériaux (Univ. Biskra) | 02_Statique_Mecanique_RDM/RDM_Cours | 259 | fr |
| Dynamique des solides et des structures (EMSE) | 08_Dynamique_Physique/Dynamique_Structures | 195 | fr |
| MIT 18.06 Linear Algebra — Lecture notes (G. Strang) | 01_Mathematiques/Algebre_Lineaire | 126 | en |
| Méthode des éléments finis — cadre général (Toulouse) | 04_Methode_Elements_Finis/MEF_Cours_FR | 112 | fr |
| Résistance des matériaux — Cours et exercices corrigés (USTO) | 02_Statique_Mecanique_RDM/RDM_Cours | 109 | fr |

Recommandation d'usage pour la validation des calculs StructuraLab : MIT 2.080J (Wierzbicki) pour les équations de poutres/plaques, la stabilité et l'énergie ; MIT 2.092 (Bathe) pour la formulation MEF, le principe des travaux virtuels et l'élimination de Gauss ; les polycopiés USTO (RDM + structures hyperstatiques) et Mila (dynamique) pour les méthodes des forces/déplacements et les exercices corrigés en français ; OpenStax Calculus/Statistics et les notes MIT 18.06 pour les fondations mathématiques ; SciPy Lectures + documentation SymPy officielle pour la reproductibilité numérique.

## 4. Classement par priorité scientifique

| Priorité | Documents vérifiés |
|---|---|
| Priorité 1 | 29 |
| Priorité 2 | 5 |
| Priorité 3 | 2 |

La Priorité 1 a été téléchargée en premier conformément à la mission ; la vague 2 a ajouté Priorité 2 (documentation scientifique officielle) et les fondations Priorité 3 des PINNs (Raissi et al., arXiv).

## 5. Documents introuvables / échecs de téléchargement

| Titre | URL | Motif |
|---|---|---|
| Introduction à la résistance des matériaux (HAL) | https://cel.hal.science/cel-00594957v1/file/RDM.pdf | ECHEC: No PDF link found in HTML page https://cel.hal.science/cel-00594957v1/file/RDM.pdf |
| Méthode des Éléments Finis (HAL) | https://cel.hal.science/cel-00763690v6/file/livre_v6.pdf | ECHEC: No PDF link found in HTML page https://cel.hal.science/cel-00763690v6/file/livre_v6.pdf |
| Résistance des matériaux II (Univ. Biskra) | https://www.researchgate.net/profile/Belhi-Guerira/publication/344490936_COURS_RDM/links/5 | ECHEC: 403 Client Error: Forbidden for url: https://www.researchgate.net/profile/Belhi-Guerira/publication/344 |

Détail : le lien HAL `cel-00763690v6/file/livre_v6.pdf` renvoie une page HTML (le fichier n'est pas servi à cette adresse) ; ResearchGate refuse l'accès direct automatisé (HTTP 403). Ces deux références restent identifiées avec leurs URL dans le catalogue, statut « ECHEC » — jamais présentées comme téléchargées.

## 6. Ressources payantes ou soumises à restriction (non téléchargées)

- **Eurocodes 0 à 9, BAEL, CM66, CCM97 et annexes nationales** : normes protégées commercialisées (AFNOR/CEN). Seuls des extraits et guides librement accessibles peuvent être collectés ; aucun contournement effectué. Le dossier `07_Normes_Reglementations/` reste donc vide dans cette passe — à alimenter uniquement par des guides gratuits officiels (ex. documents d'accompagnement publics).
- Ouvrages commerciaux de référence (Reddy, Bathe *Finite Element Procedures*, Timoshenko) : non téléchargés ; seules les notes de cours ouvertes correspondantes (MIT OCW) ont été collectées.

## 7. Doublons et fichiers invalides

| Hash MD5 | Fichiers |
|---|---|
| — | Aucun doublon détecté par hash MD5 |

Contrôles effectués sur chaque fichier : signature PDF, taille minimale, ouverture par pypdf et comptage des pages. Aucun fichier vide ou corrompu n'a été conservé (les échecs ne laissent aucun fichier).

## 8. Matières insuffisamment documentées (à traiter en vague 3)

Génie civil et matériaux (béton armé/précontraint, construction métallique, géotechnique, fondations) ; normes et guides d'application gratuits ; méthodes numériques avancées (conditionnement, SVD, calcul parallèle) au-delà des SciPy Lectures ; IA scientifique au-delà des PINNs fondateurs ; pédagogie des sciences ; benchmarks indépendants et sujets d'examen corrigés autonomes ; théorie des plaques/coques et MEF 2D/3D détaillée (les notes MIT 2.092/2.080J en couvrent les fondations).

## 9. Fichiers livrés

- `StructuraLab_Catalogue_General.csv` et `.xlsx` (catalogue complet : titre, auteur, organisme, année, matière, niveau, langue, format, fichier, taille, pages, hash, source, URL, licence, priorité, statut, qualité, exercices, formules).
- Ce rapport, les journaux de téléchargement (`journal_telechargement.txt`, `journal_vague2.txt`) et les scripts reproductibles (`telecharger_bibliotheque.py`, `telecharger_vague2.py`) dans `00_Catalogue_General/`.
- Arborescence complète `01_` → `16_` avec sous-dossiers par matière ; le dépôt GitHub StructuraLab n'a pas été modifié.
