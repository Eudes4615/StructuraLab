# Rapport d'exécution — finalisation scientifique P1-A2

**Date :** 2025-12-24
**Dépôt :** https://github.com/Eudes4615/StructuraLab
**Branche cible :** fix/contract-validation-after-merge

## Résultats

- Commande : `python -m pytest scientific_engine/tests -q`
- Résultat : `22 passed, 1 warning in 0.51s`
- Nombre d'échecs : 0
- L'avertissement provient du plugin Pytest/AnyIO installé dans l'environnement Python 3.14 (`PytestRemovedIn10Warning`) et ne concerne pas les assertions scientifiques.

## Cas scientifiques exécutés

| Cas | Forces | Moments | Relations différentielles | Conditions aux limites | Références analytiques |
|---|---|---|---|---|---|
| SS-01 | Contrôlé | Contrôlé et résidu calculé | `dM/dx=V`, discontinuité exclue | v(0)=v(L)=0, M(0)=M(L)=0 | P=12 kN, L=6 m, EI=16e6 N·m² |
| SS-02 | Contrôlé | Contrôlé et résidu calculé | `dV/dx=-q`, `dM/dx=V` | v(0)=v(L)=0, M(0)=M(L)=0 | w=4000 N/m, L=6 m |
| C-01 | Contrôlé | Contrôlé et résidu calculé | `dM/dx=V` | v(0)=0, rotation calculée à partir de v, M(L)=0 | P=5000 N, L=3 m |
| C-02 | Contrôlé | Contrôlé et résidu calculé | `dV/dx=-q`, `dM/dx=V` | v(0)=0, rotation calculée à partir de v, V(L)=M(L)=0 | w=4000 N/m, L=3 m |

## Références consolidées vérifiées

| Cas | Grandeur | Attendu | Tolérance |
|---|---|---:|---|
| SS-01 | R_A / R_B | 6000 N / 6000 N | 1e-6 relatif, 1e-9 N absolu |
| SS-01 | Mmax | 18000 N·m | 1e-6 relatif, 1e-9 N·m absolu |
| SS-01 | vmax | 0.003375 m | 1e-6 relatif, 1e-12 m absolu |
| SS-02 | R_A / R_B | 12000 N / 12000 N | 1e-6 relatif, 1e-9 N absolu |
| SS-02 | Mmax | 18000 N·m | 1e-6 relatif, 1e-9 N·m absolu |
| SS-02 | vmax | 0.00421875 m | 1e-6 relatif, 1e-12 m absolu |
| C-01 | Réaction verticale | 5000 N | 1e-6 relatif, 1e-9 N absolu |
| C-01 | Réaction moment | +15000 N·m | 1e-6 relatif, 1e-9 N·m absolu |
| C-01 | M(0) | -15000 N·m | 1e-6 relatif, 1e-9 N·m absolu |
| C-01 | vmax | 0.0028125 m | 1e-6 relatif, 1e-12 m absolu |
| C-02 | Réaction verticale | 12000 N | 1e-6 relatif, 1e-9 N absolu |
| C-02 | Réaction moment | +18000 N·m | 1e-6 relatif, 1e-9 N·m absolu |
| C-02 | M(0) | -18000 N·m | 1e-6 relatif, 1e-9 N·m absolu |
| C-02 | vmax | 0.00253125 m | 1e-6 relatif, 1e-12 m absolu |

## Validation des entrées

Tests exécutés pour : unités incompatibles, géométries invalides, propriétés matérielles absentes, charges infinies ou NaN, booléens utilisés comme nombres, modèle non pris en charge, appui absent, appui instable, charge hors portée, champs inconnus, version de schéma incorrecte et absence de résultats partiels.

## Limites restantes

- La suite ne calcule pas un champ `rotation` dans `SimulationResult` parce que le schéma contractuel consolidé ne le définit pas dans `diagrams`; les rotations sont vérifiées analytiquement dans les tests.
- `SINGULAR` reste défini par le contrat mais aucun mécanisme interne de matrice ne produit ce code dans le solveur purement analytique actuel.
- Le périmètre demeure limité aux charges uniques de référence exigées par la Phase 1.
