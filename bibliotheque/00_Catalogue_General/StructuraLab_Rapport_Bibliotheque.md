# Bibliothèque scientifique StructuraLab — Rapport (vague 3, objectif 150)

**Date :** 26 décembre 2026 · **Méthode :** téléchargement réel de documents librement accessibles (MIT OpenCourseWare CC BY-NC-SA, OpenStax CC BY, dépôts universitaires ouverts, HAL, arXiv, documentations officielles gratuites), vérification systématique de chaque PDF (signature %PDF, taille, nombre de pages, hash MD5, détection de doublons). Aucun document paywallé contourné ; aucune norme protégée téléchargée illégalement.

## 1. Résultats chiffrés

- **Objectif vague 3 atteint : 150 documents vérifiés** sur disque (cible 150), à partir de 162 tentatives cataloguées (7 échecs ou exclusions consignées au §5).
- **17773 pages** au total dans le catalogue, **803.4 Mio** de documents vérifiés (catalogue).
- Vague 3 : moissonnage MIT OCW (notes de cours et devoirs corrigés des cours 18.01, 18.02, 18.03, 2.080J, 2.092, 2.094, 16.07, 16.20) + manuels OpenStax (University Physics 2-3, algèbre/trigonométrie) + polycopiés universitaires (mécanique des fluides, transferts thermiques, vibrations, analyse numérique, algèbre linéaire, équations différentielles).

| Priorité | Documents vérifiés |
|---|---|
| Priorité 1 | 112 |
| Priorité 2 | 39 |
| Priorité 3 | 4 |
- **Algebra and Trigonometry 2e** (110,9 Mio) et **Precalculus 2e** (109,1 Mio), OpenStax : téléchargés et vérifiés, mais **exclus du dépôt GitHub** (limite GitHub de 100 Mio par fichier). Ils sont conservés localement dans `00_Catalogue_General/hors_github_trop_volumineux/` avec leurs entrées au catalogue. Le décompte « 150 vérifiés » inclut ces deux manuels ; le dépôt GitHub contient donc 148 PDF.

## 2. Inventaire des matières couvertes et couverture des 167 sous-sujets

| Domaine | Sous-sujets demandés | Docs vérifiés | Sous-domaines effectivement pourvus |
|---|---|---|---|
| 01_Mathematiques | 13 | 61 | Algebre_Lineaire, Algebre_Trigonometrie, Analyse_Calculus, Analyse_Calculus_MIT_18.01, Analyse_Vectorielle_MIT_18.02, Equations_Differentielles, Equations_Differentielles_MIT_18.03, Probabilites_Statistiques |
| 02_Statique_Mecanique_RDM | 20 | 18 | Mecanique_Structures_MIT_16.20, Mecanique_Structures_MIT_2.080J, RDM_Cours |
| 03_Analyse_Structures | 14 | 1 | Structures_Hyperstatiques |
| 04_Methode_Elements_Finis | 22 | 13 | MEF_Cours_FR, MEF_MIT_2.092, MEF_MIT_2.094_FE_II |
| 05_Methodes_Numeriques | 14 | 2 | Analyse_Numerique |
| 06_Genie_Civil_Materiaux | 16 | 0 | — aucun document |
| 07_Normes_Reglementations | 16 | 0 | — aucun document |
| 08_Dynamique_Physique | 11 | 15 | Dynamique_MIT_16.07, Dynamique_Structures, Mecanique_Fluides, Physique_Generale, Transferts_Thermiques, Vibrations_Mecaniques |
| 09_IA_Data_Science | 16 | 0 | — aucun document |
| 10_Genie_Logiciel_Scientifique | 14 | 0 | — aucun document |
| 11_Pedagogie_Apprentissage | 11 | 0 | — aucun document |
| 12_TD_Exercices_Corriges | — | 41 | Problem_Sets_MIT_16.07, Problem_Sets_MIT_18.03, Problem_Sets_MIT_2.092, Problem_Sets_MIT_2.094 |
| 13_TP_Projets | — | 0 | — aucun document |
| 14_Benchmarks_Validation | — | 0 | — aucun document |
| 15_Articles_Theses | — | 2 | PINNs |
| 16_Documentations_Logiciels | — | 2 | SciPy_Lectures, SymPy |

Lecture honnête : les mathématiques (01), la mécanique/RDM (02), la MEF (04), la dynamique/physique (08) et les TD/devoirs corrigés (12) sont substantiellement pourvus. Restent faiblement documentés : l'analyse des structures autonome (03, couverte surtout via RDM/MEF), les méthodes numériques avancées (05, analyse numérique générale seulement), le génie civil et les matériaux (06, vide), les normes gratuites (07, vide — normes payantes non contournées), l'IA au-delà des PINNs (09), le génie logiciel (10, algorithmique MIT seulement), la pédagogie (11, vide), les TP/projets (13, vide) et les benchmarks autonomes (14, vide). Une vague 4 devra cibler ces domaines avec des sources ouvertes dédiées plutôt que d'empiler des notes MIT supplémentaires.

## 3. Meilleures références par matière (sélection)

| Titre | Matière | Pages | Langue |
|---|---|---|---|
| SymPy 1.14 documentation (PDF officiel) | 16_Documentations_Logiciels/SymPy | 3622 | en |
| Algebra and Trigonometry 2e | 01_Mathematiques/Algebre_Trigonometrie | 1467 | en |
| Precalculus 2e | 01_Mathematiques/Algebre_Trigonometrie | 1411 | en |
| College Algebra 2e | 01_Mathematiques/Algebre_Trigonometrie | 1073 | en |
| University Physics Volume 1 | 08_Dynamique_Physique/Physique_Generale | 998 | en |
| Calculus Volume 3 | 01_Mathematiques/Analyse_Calculus | 913 | en |
| Introductory Statistics 2e | 01_Mathematiques/Probabilites_Statistiques | 847 | en |
| University Physics Volume 2 | 08_Dynamique_Physique/Physique_Generale | 820 | en |
| Calculus Volume 1 | 01_Mathematiques/Analyse_Calculus | 769 | en |
| Calculus Volume 2 | 01_Mathematiques/Analyse_Calculus | 737 | en |
| Scipy Lecture Notes (édition 2022.1) | 16_Documentations_Logiciels/SciPy_Lectures | 674 | en |
| University Physics Volume 3 | 08_Dynamique_Physique/Physique_Generale | 618 | en |

Recommandation d'usage pour la validation des calculs StructuraLab : MIT 2.080J (Wierzbicki) pour les équations de poutres/plaques, la stabilité et l'énergie ; MIT 2.092/2.094 (Bathe) pour la formulation MEF, le principe des travaux virtuels et les devoirs corrigés ; les polycopiés USTO (RDM, structures hyperstatiques, mécanique des fluides, transferts thermiques) et Mila/Batna/EMSE (dynamique) pour les méthodes classiques et exercices corrigés en français ; OpenStax Calculus/Physics/Statistics et les notes MIT 18.01–18.03/18.06 pour les fondations mathématiques ; SciPy Lectures + documentation SymPy officielle pour la reproductibilité numérique.

## 4. Classement par priorité scientifique

| Priorité | Documents vérifiés |
|---|---|
| Priorité 1 | 112 |
| Priorité 2 | 39 |
| Priorité 3 | 4 |

La Priorité 1 (fondations du moteur) a été téléchargée en premier ; la vague 3 l'a renforcée (18.03, 18.01, devoirs 2.080J/2.092) avant d'étendre aux priorités 2 et 3.

## 5. Échecs, exclusions et documents introuvables

| Titre | URL | Motif |
|---|---|---|
| Introduction à la résistance des matériaux (HAL) | https://cel.hal.science/cel-00594957v1/file/RDM.pdf | ECHEC: No PDF link found in HTML page https://cel.hal.science/cel-00594957v1/file/RDM.pdf |
| Méthode des Éléments Finis (HAL) | https://cel.hal.science/cel-00763690v6/file/livre_v6.pdf | ECHEC: No PDF link found in HTML page https://cel.hal.science/cel-00763690v6/file/livre_v6.pdf |
| Résistance des matériaux II (Univ. Biskra) | https://www.researchgate.net/profile/Belhi-Guerira/publication/344490936_COURS_RDM/links/5 | ECHEC: 403 Client Error: Forbidden for url: https://www.researchgate.net/profile/Belhi-Guerira/publication/344 |
| Cours de mécanique des fluides (École Centrale, HAL) | https://cel.hal.science/cel-00356205/file/Mecanique_des_Fluides_ECN_2008.pdf | ECHEC: No PDF link found in HTML page https://cel.hal.science/cel-00356205/file/Mecanique_des_Fluides_ECN_2008 |
| Cours de mécanique analytique et vibratoire (HAL) | https://cel.hal.science/hal-04553630v1/file/Cours%20de%20M%C3%A9canique%20Analytique%20et% | ECHEC: No PDF link found in HTML page https://cel.hal.science/hal-04553630v1/file/Cours%20de%20M%C3%A9canique% |
| Cours d'analyse numérique (HAL) | https://cel.hal.science/cel-00092967v2/file/anamat.pdf | ECHEC: No PDF link found in HTML page https://cel.hal.science/cel-00092967v2/file/anamat.pdf |
| Équations différentielles — Cours (Univ. Paris-Saclay) | https://www.imo.universite-paris-saclay.fr/~thierry.ramond/docs/cours/m318.pdf | ECHEC: ('Connection aborted.', RemoteDisconnected('Remote end closed connection without response')) |

Causes observées : liens HAL `cel-…/file/…pdf` renvoyant une page HTML (fichier non servi à cette adresse), ResearchGate HTTP 403, et deux manuels OpenStax dépassant la limite GitHub de 100 Mio (conservés localement, voir §1).

## 6. Ressources payantes ou soumises à restriction (non téléchargées)

- **Eurocodes 0 à 9, BAEL, CM66, CCM97 et annexes nationales** : normes protégées commercialisées (AFNOR/CEN). Seuls des extraits et guides librement accessibles peuvent être collectés ; aucun contournement effectué. Le dossier `07_Normes_Reglementations/` reste donc vide.
- Ouvrages commerciaux de référence (Reddy, Bathe *Finite Element Procedures*, Timoshenko) : non téléchargés ; seules les notes de cours ouvertes correspondantes (MIT OCW) ont été collectées.

## 7. Doublons et fichiers invalides

| Hash MD5 | Fichiers |
|---|---|
| — | Aucun doublon détecté par hash MD5 |

Contrôles effectués sur chaque fichier : signature PDF, taille minimale, ouverture par pypdf et comptage des pages, refus des fichiers >100 Mio pour le dépôt. Les échecs ne laissent aucun fichier ; trois fichiers mal nommés (`a.pdf`) de la première passe MIT ont été retirés et re-téléchargés proprement dans la passe 3b.

## 8. Matières insuffisamment documentées (cible vague 4)

Génie civil et matériaux (béton armé/précontraint, construction métallique, géotechnique, fondations) ; normes et guides d'application gratuits officiels ; méthodes numériques avancées (conditionnement, SVD, calcul parallèle) ; IA scientifique au-delà des PINNs fondateurs ; pédagogie des sciences ; benchmarks indépendants et sujets d'examen corrigés autonomes ; théorie des plaques/coques et MEF 2D/3D détaillée au-delà des notes MIT.

## 9. Fichiers livrés

- `StructuraLab_Catalogue_General.csv` et `.xlsx` (catalogue complet multi-vagues).
- Ce rapport, les journaux de téléchargement et les scripts reproductibles dans `00_Catalogue_General/`.
- Arborescence `01_` → `16_` synchronisée vers la section `bibliotheque/` du dépôt GitHub StructuraLab (hors les deux manuels >100 Mio exclus, voir §1). Le code du dépôt n'a pas été modifié.
