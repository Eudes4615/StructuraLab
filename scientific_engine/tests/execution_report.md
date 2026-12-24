# Rapport d'exécution — correction ciblée des rotations

**Date :** 2026-12-24
**Dépôt :** https://github.com/Eudes4615/StructuraLab
**Branche :** fix/contract-validation-after-merge
**Commit testé avant correction :** 94658490e2572aeff454fb855fc23a316b302145

## Résultat réel

- Commande exécutée : `python -m pytest scientific_engine/tests -q`
- Résultat : `22 passed, 1 warning in 0.59s`
- Échecs : 0
- Avertissement : `PytestRemovedIn10Warning` provenant du plugin Pytest/AnyIO installé dans l'environnement Python 3.14; il ne provient pas des assertions scientifiques.

## Contrôles effectivement exécutés

- Quatre cas analytiques SS-01, SS-02, C-01 et C-02.
- Réactions verticales et moments d'encastrement.
- Résidus d'équilibre des forces et des moments.
- Relations `dV/dx=-q` et `dM/dx=V`, avec exclusion explicite du saut SS-01.
- Conditions aux limites des déplacements et moments.
- Rotation nulle à l'encastrement pour C-01 et C-02.
- Rotation analytique de l'extrémité libre pour C-01 et C-02.
- Tolérance de comparaison des rotations : `1e-9 rad`, en plus de la tolérance relative de `1e-6`.
- Flèches, moments maximaux, positions d'extremum et continuité du moment.
- Saut d'effort tranchant de SS-01 et effort tranchant constant de C-01.
- Effort tranchant nul à l'extrémité libre de C-02.
- Entrées invalides, unités, booléens, NaN, infinies, champs inconnus et absence de résultats partiels.

## Contrôles non exposés dans SimulationResult

- Le schéma actuel n'expose pas de diagramme `rotation`; les rotations sont donc vérifiées directement sur les expressions analytiques internes dans les tests.
- La vérification réalisée n'utilise pas une différence finie approximative comme résultat exact de rotation.

## Limites restantes

- Le solveur reste limité aux charges uniques de Phase 1 couvertes par les quatre cas.
- Le code contractuel `SINGULAR` n'est pas produit par une matrice interne, puisque le moteur actuel est purement analytique.
