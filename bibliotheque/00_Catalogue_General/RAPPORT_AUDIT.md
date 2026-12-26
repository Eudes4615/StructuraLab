# Rapport d’audit — Bibliothèque scientifique StructuraLab

**Branche :** `docs/library-audit-and-repair` · **Date :** 26 décembre 2026 · **Périmètre touché :** `bibliotheque/` uniquement (aucun fichier du moteur scientifique, des contrats ou des tests modifié). La Pull Request n’est pas fusionnée.

## 1. Méthode

Audit exhaustif du dossier `bibliotheque/` de la branche `main` (150 PDF), puis correction, puis complétion ciblée. Vérification automatique reproductible :

```
python bibliotheque/scripts/audit_library.py
```

Le script parcourt tous les PDF, vérifie signature/intégrité, pages, texte extractible, doublons exacts (MD5), noms génériques, taille > 100 Mio (limite GitHub), et la cohérence catalogue ↔ fichiers (chemins relatifs uniquement). Il écrit `audit_rapport.json` et retourne un code d’échec si des anomalies bloquantes persistent.

## 2. Anomalies trouvées sur l’existant (avant correction)

- **Catalogue incohérent :** l’ancien `StructuraLab_Catalogue_General.csv` (163 lignes) utilisait des chemins locaux absolus (`/home/ubuntu/StructuraLab_Library/...`), incompatibles avec le dépôt. Résultat : **150 problèmes catalogue** détectés par le script d’audit (fichiers présents sans entrée correspondante sous le même chemin).
- **Titres tronqués / noms génériques :** reliquats de moissonnage MIT (titres coupés avec fragments HTML, fichiers `lec14.pdf`, `mit1607f09hw01.pdf`, etc.). Conservés tels quels sur disque (renommer casserait les liens déjà publiés) mais signalés en avertissements ; les titres du nouveau catalogue sont nettoyés et non tronqués.
- **Fichiers sains :** 0 PDF vide, 0 PDF corrompu, 0 doublon exact sur les 150 PDF d’origine. Les avertissements « sans texte page 1 » concernent des PDF dont la première page est une couverture graphique (texte présent ensuite) — non bloquant.
- **Cinq entrées signalées examinées :**
  - *MIT OCW 2.094 / 16.07 / 2.092 Assignments* : présentes dans le dépôt (dossiers `Problem_Sets_MIT_2.094`, `Problem_Sets_MIT_16.07`, `Problem_Sets_MIT_2.092`). L’incohérence venait du catalogue (chemins locaux), pas des fichiers.
  - *Algebra and Trigonometry 2e* (110,9 Mio) et *Precalculus 2e* (109,1 Mio) : téléchargés et vérifiés localement, **exclus du dépôt** car ils dépassent la limite GitHub de 100 Mio par fichier. Ils portent désormais un statut explicite `EXCLU_DEPOT_TAILLE` dans le catalogue.

## 3. Catalogue corrigé

Reconstruit par `bibliotheque/scripts/rebuild_catalog.py` à partir des fichiers réels du dépôt et des catalogues de collecte :

- **174 entrées** : 172 documents présents dans le dépôt + 2 exclus pour taille (statut explicite).
- **Chemins exclusivement relatifs** au dépôt (`bibliotheque/…`) ; aucun chemin `/home/...` ne subsiste (vérifié par l’audit).
- **24 colonnes** : ID documentaire unique, titre exact (non tronqué), auteur, institution, année, domaine, sous-domaine, niveau, langue, type de ressource, nom de fichier, chemin relatif, URL source, licence, statut de téléchargement, statut de vérification, statut de redistribution, taille, pages, présence de démonstrations, d’exercices, de corrigés, priorité, commentaires.
- Métadonnées introuvables : `INCONNU` ou `À VÉRIFIER` (aucune invention).
- CSV et Excel synchronisés (`StructuraLab_Catalogue_General.csv/.xlsx`).

## 4. Droits de redistribution

Classification appliquée à chaque entrée (colonne `statut_redistribution`), conditions officielles vérifiées :

- **A — Redistribuable (143 entrées)** : licences ouvertes vérifiées — CC BY 4.0 (OpenStax), CC BY-NC-SA 4.0 (MIT OpenCourseWare, conditions officielles consultées : redistribution autorisée avec attribution, lien vers la licence, mention des modifications, usage non commercial, partage à l’identique), CC BY (SciPy Lectures), BSD (documentation SymPy). L’attribution est assurée par les colonnes titre/auteur/institution/URL du catalogue.
- **B — Accessible, redistribution non vérifiée individuellement (31 entrées)** : dépôts universitaires ouverts et HAL/arXiv sans licence explicite vérifiée pièce par pièce. **Décision à signaler à l’humain :** ces PDF restent dans le dépôt public en l’état ; si une redistribution strictement conditionnée est exigée, ils devront être retirés et remplacés par leurs seules métadonnées + URL (catégorie B de la mission). Aucun document de catégorie C (accès restreint, paywall, compte étudiant) n’a été collecté.
- **C — Accès restreint : 0 entrée.** Eurocodes, BAEL, CM66, CCM97 et annexes nationales (normes protégées) n’ont pas été téléchargés ni contournés ; le domaine 07 reste vide.

## 5. Complétion ciblée (nouveaux documents réellement téléchargés)

22 documents ajoutés et vérifiés (`bibliotheque/scripts/download_supplements.py`, journal `journal_supplements.txt`) :

- **Génie civil (06)** — nouveau domaine pourvu : cours de béton armé (USTO, 74 p.), mécanique des sols (Constantine, 115 p.), charpente métallique (Béjaïa, 117 p.), construction métallique Tome 1 (Pau, 143 p.).
- **TD / exercices corrigés (12)** : devoirs MIT 16.20 Structural Mechanics (14 vérifiés), examens MIT 2.092 (4 vérifiés).

Échec consigné : le polycopié HAL « Mécanique des sols — Initiation à la géotechnique » renvoie une page HTML à l’adresse testée (lien direct inopérant) ; non ajouté, référence conservée au journal.

## 6. Couverture par matière (172 présents)

| Domaine | Présents | État |
|---|---:|---|
| 01 Mathématiques | 59 | Largement pourvu |
| 02 Statique / Mécanique / RDM | 18 | Pourvu |
| 03 Analyse des structures | 1 | Faible (couvert via 02/12) |
| 04 Méthode des éléments finis | 12 | Pourvu |
| 05 Méthodes numériques | 2 | Faible |
| 06 Génie civil / Matériaux | 4 | Amorçé (béton armé, sols, métallique) |
| 07 Normes / Réglementations | 0 | Vide (normes protégées, non contournées) |
| 08 Dynamique / Physique | 14 | Pourvu |
| 09 IA / Science des données | 0 | Vide hors PINNs (15) |
| 10 Génie logiciel scientifique | 0 | Vide |
| 11 Pédagogie / Apprentissage | 0 | Vide |
| 12 TD / Exercices corrigés | 58 | Largement pourvu |
| 13 TP / Projets | 0 | Vide |
| 14 Benchmarks / Validation | 0 | Vide |
| 15 Articles / Thèses | 2 | PINNs fondateurs |
| 16 Documentations logiciels | 2 | SciPy Lectures, SymPy |

Domaines encore insuffisamment documentés (à traiter ensuite, sans empiler de PDF au hasard) : normes gratuites officielles (07), IA scientifique au-delà des PINNs (09), génie logiciel scientifique (10), pédagogie (11), TP/projets (13), benchmarks indépendants (14), béton précontraint, structures mixtes, fondations détaillées, analyse sismique, plaques/coques avancées.

## 7. Bilan des tests

- `python bibliotheque/scripts/audit_library.py` → **code 0** : 172 PDF scannés, 15 391 pages, 633,6 Mio, **0 anomalie bloquante, 0 problème catalogue**, 45 avertissements non bloquants (noms génériques hérités et couvertures sans texte page 1).
- Contrôles catalogue : 0 chemin local, 0 titre tronqué (`...`), 172 présents + 2 exclus explicites = 174 entrées.
- Aucun test du moteur scientifique n’a été modifié ni lancé (périmètre bibliothèque uniquement).

## 8. Décisions nécessitant une revue humaine

1. **Catégorie B (31 documents)** : confirmer si leur maintien dans le dépôt public est acceptable ou s’il faut les retirer au profit de métadonnées + URL uniquement.
2. **Deux manuels > 100 Mio** : accepter l’exclusion GitHub, ou migrer vers Git LFS.
3. **Domaines vides 07/09/10/11/13/14** : valider les prochaines cibles de complétion.

## 9. Fichiers livrés (branche `docs/library-audit-and-repair`)

Catalogue CSV/Excel corrigés, ce rapport, `LICENCES.md`, scripts d’audit/reconstruction/téléchargement (`bibliotheque/scripts/`), journaux de collecte, et 22 nouveaux PDF vérifiés. Aucune fusion dans `main`.
