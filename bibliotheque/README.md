# Bibliothèque scientifique StructuraLab

Bibliothèque de références librement accessibles constituée pour fonder et valider les calculs du moteur scientifique StructuraLab (équations, hypothèses, conventions de signe, solutions analytiques et exemples de calcul indépendants).

## Contenu

- `00_Catalogue_General/` — catalogue général (CSV et Excel), rapport détaillé, journaux et scripts de téléchargement reproductibles.
- `01_Mathematiques/` à `16_Documentations_Logiciels/` — documents classés par domaine et sous-domaine : mathématiques, statique/RDM, analyse des structures, méthode des éléments finis, méthodes numériques, génie civil et matériaux, normes et réglementations, dynamique et physique, IA et science des données, génie logiciel scientifique, pédagogie, TD/exercices corrigés, TP/projets, benchmarks et validation, articles et thèses, documentations officielles de logiciels.

## État de la collection (vague 3 — objectif 150 atteint)

150 documents téléchargés et vérifiés (environ 17 800 pages) : manuels OpenStax (CC BY), notes et devoirs MIT OpenCourseWare (CC BY-NC-SA), polycopiés universitaires ouverts (USTO, Biskra, Mila, Batna, EMSE, Lyon 1, Toulouse, Bechar, EPFL…), articles arXiv (PINNs) et documentations officielles gratuites (SciPy Lectures, SymPy). Aucune norme protégée (Eurocodes, BAEL, CM66, CCM97) n'est incluse : seuls des documents librement accessibles ont été collectés, sans contournement de restrictions.

Note GitHub : deux manuels OpenStax dépassant la limite de 100 Mio par fichier (Algebra and Trigonometry 2e, Precalculus 2e) sont téléchargés et vérifiés mais exclus de ce dépôt ; le dépôt contient 150 PDF, les 2 manuels exclus portant le total vérifié à 152 entrées catalogue. Voir le rapport dans `00_Catalogue_General/`.

## Catalogue et limites

Le détail (titre, auteur, organisme, année, matière, niveau, langue, fichier, taille, pages, hash MD5, source, URL, licence, priorité, statut de vérification) est dans `00_Catalogue_General/StructuraLab_Catalogue_General.csv` et `.xlsx`. Les échecs de téléchargement, les doublons (aucun), les ressources payantes non collectées et les domaines insuffisamment documentés (génie civil/matériaux, normes gratuites, pédagogie, benchmarks autonomes…) sont consignés dans `00_Catalogue_General/StructuraLab_Rapport_Bibliotheque.md`.
