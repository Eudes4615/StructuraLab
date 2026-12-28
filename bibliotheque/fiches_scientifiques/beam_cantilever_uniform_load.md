---
document_id: beam_cantilever_uniform_load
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

# Console encastrée sous charge uniformément répartie pleine portée (C-02)

Pour une console encastrée en `x = 0` et libre en `x = L`, soumise à une charge uniformément répartie descendante `w` sur toute la portée, l’effort tranchant décroît linéairement jusqu’à zéro à l’extrémité libre, le moment est maximal à l’encastrement et la flèche maximale se trouve à l’extrémité libre. Les expressions ci-dessous valent pour le modèle linéaire d’Euler–Bernoulli à rigidité constante `EI`. [1]

## model — Modèle et conditions aux limites

On note `L` la portée, `w` l’intensité de la charge descendante, `E` le module d’Young et `I` le moment quadratique de la section. L’origine `x = 0` est à l’encastrement. Conditions aux limites :

- à l’encastrement : `v(0) = 0` et `v'(0) = 0` ;
- à l’extrémité libre, en l’absence d’action terminale : `V(L) = 0` et `M(L) = 0`. [1]

## reactions — Réactions d’encastrement

L’équilibre vertical et l’équilibre des moments donnent :

```text
R_A = w L          (verticale, vers le haut)
M_A = w L² / 2     (moment de réaction)
```

## internal_forces — Effort tranchant et moment

Avec la convention StructuraLab (moment sagissant positif ; ici le moment est négatif) :

```text
V(x) = w (L - x)
M(x) = -w (L - x)² / 2
```

À l’extrémité libre : `V(L) = 0` et `M(L) = 0`. [1]

## deflection — Déformée

La flèche maximale se trouve à l’extrémité libre, vers le bas :

```text
vmax = w L⁴ / (8 E I)       en x = L
```

## worked_reference_case — Cas de référence chiffré

`L = 3 m`, `w = 4 000 N/m` sur `[0, 3]`, `E = 200 GPa`, `I = 8×10⁻⁵ m⁴` :

- `R_A = 12 000 N`, `M_A = 18 000 N·m` ;
- `|M|max = 18 000 N·m` en `x = 0` ;
- `vmax = 4 000 × 81 / (8 × 200×10⁹ × 8×10⁻⁵) = 0,00253125 m` en `x = L`.

Tolérance de référence des conventions : `1e-6` relatif. [1]

## Sources

[1] `docs/scientific/conventions.md`, §5.2 (conditions aux limites de la console) et §6, cas C-02 du dépôt StructuraLab.
