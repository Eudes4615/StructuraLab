# StructuraLab — Moteur MEF Euler–Bernoulli (`scientific_engine/fem/`)

Implémentation numérique par éléments finis (MEF/FEM) pour poutres droites Euler–Bernoulli à deux nœuds (`[v1, theta1, v2, theta2]`), strictement alignée avec les conventions consolidées du dépôt (`docs/scientific/conventions.md`, `contracts/api.md`, `contracts/simulation.schema.md`).

> **Statut :** En attente de validation humaine (Gate H8). Ne pas intégrer dans le chemin critique MVP tant que le responsable scientifique n'a pas approuvé cette Pull Request.

## Architecture

| Fichier | Rôle |
|---|---|
| `types.py` | Structures de données immuables (`BeamModelSpec`, `BeamMesh`, `SupportSpec`, `PointLoadSpec`, `DistributedLoadSpec`, `FEMSolution`, `SolverDiagnostics`), constantes de tolérance et exception contrat `FEMError`. |
| `element.py` | Matrice de rigidité élémentaire 4×4 `K_e`, fonctions de forme cubiques d'Hermite `N(xi)` et dérivées `N'`, `N''`, `N'''`, évaluation Hermite brute et évaluation locale exacte avec bulle d'encastrement pour charge répartie uniforme. |
| `loads.py` | Vecteurs de charges nodales équivalentes cohérentes (`equivalent_udl_vector`, `equivalent_point_load_vector`, intégration partielle exacte) et assemblage du vecteur global `F`. |
| `mesh.py` | Génération du maillage 1D avec insertion exacte de nœuds aux appuis, positions de charges ponctuelles et bornes de charges réparties (ou maillage personnalisé validé). |
| `assembly.py` | Connectivité des DDL et assemblage de la matrice globale symétrique `K`. |
| `boundary_conditions.py` | Association des appuis aux DDL, détection des appuis insuffisants (`INSUFFICIENT_SUPPORTS`), coïncidents/redondants (`SINGULAR`) et mécanismes de corps rigide par rang SVD (`UNSTABLE`). |
| `solver.py` | Résolution directe équilibrée (`D^{-1/2} K_ff D^{-1/2}`), détection explicite de singularité (sans stabilisation artificielle), calcul des réactions `R = KU - F`, API `solve_beam_model` et enveloppe compatible contrat `solve`. |
| `postprocess.py` | Récupération des efforts nodaux élémentaires `f_int = K_e u_e - f_eq`, évaluation gauche/droite aux nœuds (`evaluate_at`), échantillonnage des diagrammes `V(x)`, `M(x)`, `v(x)`, `theta(x)` avec discontinuités explicites (`left_value`/`right_value`) et extrema. |
| `validation.py` | Contrôles scientifiques indépendants : symétrie de `K`, équilibre global forces/moments, conditions aux limites, continuité inter-éléments, sauts d'effort tranchant, continuité du moment, résidu linéaire. |
| `tests/test_fem_beam_solver.py` | Suite pytest de convergence (SS-01, SS-02, C-01, C-02), charge ponctuelle excentrée, stabilité/singularité et cohérence numérique. |

## Conventions de signe

- Axe `x` vers la droite, `v(x)` positif vers le bas, `theta(x) = dv/dx` positif horaire.
- Charges `P` et `w(x)` positives vers le bas.
- Réactions verticales positives vers le haut ; réactions de moment positives antihoraires.
- `dV/dx = -w(x)`, `dM/dx = V(x)`, `EI v''(x) = -M(x)`.
- Saut sous force ponctuelle descendante `P` en `x=a` : `V(a+) - V(a-) = -P`.

## Limite numérique connue (conditionnement double précision)

La matrice de rigidité réduite d'une poutre Euler–Bernoulli présente un conditionnement qui croît en `O(n^4)` avec le raffinement du maillage (`cond_scaled ~ 8e4` pour SS-02 à 20 éléments, `~8.4e5` pour C-01/C-02 à 20 éléments). En IEEE-754 double précision (`eps ~ 2.22e-16`), les grandeurs non nulles restent précises à `~1e-12` relatif (8 ordres de grandeur sous le critère `1e-4`), mais les références analytiques exactement nulles évaluées par différentiation locale (`V(3)` pour SS-02 à `n=20`, `M(3)` pour C-01 à `n=20`, `V(3)` pour C-02 à `n=10, 20`) peuvent atteindre `1.4e-9` à `4.1e-8` (soit `~1e-13` à `3.4e-12` relativement aux efforts maximaux `12 000 N` / `15 000 N·m`), ce qui dépasse localement la tolérance absolue non dimensionnée `1e-9` de `test_cases.md`.

## Exécution des tests

```bash
python -m pytest scientific_engine/fem/tests/test_fem_beam_solver.py -v
```
