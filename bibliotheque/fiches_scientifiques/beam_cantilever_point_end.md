---
document_id: beam_cantilever_point_end
language: fr
status: NEEDS_REVIEW
validation_scope: scientific_content_and_sign_conventions
source_license: dépôt StructuraLab (conventions scientifiques)
anchors:
  - model
  - reactions
  - internal_forces
  - deflection
  - worked_reference_case
---

# Console encastrée sous force ponctuelle descendante à l’extrémité libre (C-01)

Pour une console encastrée en `x = 0` et libre en `x = L`, soumise à une force ponctuelle descendante `P` à l’extrémité libre, le moment fléchissant est maximal à l’encastrement et la flèche maximale se trouve à l’extrémité libre. Les expressions ci-dessous valent pour le modèle linéaire d’Euler–Bernoulli à rigidité constante `EI`. [1]

## model — Modèle et conditions aux limites

On note `L` la portée, `P` l’intensité de la force descendante, `E` le module d’Young et `I` le moment quadratique de la section. L’origine `x = 0` est à l’encastrement. Conditions aux limites :

- à l’encastrement : `v(0) = 0` et `v'(0) = 0` ;
- à l’extrémité libre, en l’absence d’autre action terminale : `V(L) = 0` et `M(L) = 0`.

Si une force est appliquée à l’extrémité libre, la condition naturelle en `x = L` intègre cette action et ne doit pas être remplacée par `V(L) = 0`. [1]

## reactions — Réactions d’encastrement

L’équilibre vertical et l’équilibre des moments donnent :

```text
R_A = P            (verticale, vers le haut)
M_A = P L          (moment de réaction, sens opposé à la charge)
```

## internal_forces — Effort tranchant et moment

Avec la convention StructuraLab (moment sagissant positif ; ici le moment est donc négatif) :

```text
V(x) = P                    pour 0 ≤ x < L
M(x) = -P (L - x)
```

Le moment vaut `-P L` à l’encastrement et `0` à l’extrémité libre. [1]

## deflection — Déformée

La flèche maximale se trouve à l’extrémité libre, vers le bas :

```text
vmax = P L³ / (3 E I)       en x = L
```

Point clé : imposer `v(L) = 0` à l’extrémité libre d’une console est faux ; seule la condition d’encastrement impose une flèche nulle. C’est la correction qui a rendu le P0 stable pour les consoles. [1]

## worked_reference_case — Cas de référence chiffré

`L = 3 m`, `P = 5 000 N` en `x = 3 m`, `E = 200 GPa`, `I = 8×10⁻⁵ m⁴` :

- `R_A = 5 000 N`, `M_A = 15 000 N·m` ;
- `|M|max = 15 000 N·m` en `x = 0` ;
- `vmax = 5 000 × 27 / (3 × 200×10⁹ × 8×10⁻⁵) = 0,0028125 m` en `x = L`.

Tolérance de référence des conventions : `1e-6` relatif. [1]

## Sources

[1] `docs/scientific/conventions.md`, §5.2 (conditions aux limites de la console) et §6, cas C-01 du dépôt StructuraLab.
