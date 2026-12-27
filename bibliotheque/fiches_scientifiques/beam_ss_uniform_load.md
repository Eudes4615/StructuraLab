---
document_id: beam_ss_uniform_load
language: fr
status: NEEDS_REVIEW
validation_scope: scientific_content_and_sign_conventions
source_license: CC-BY-NC-SA-4.0
anchors:
  - model
  - reactions
  - internal_forces
  - deflection
  - worked_reference_case
---

# Poutre simplement appuyée sous charge uniformément répartie

Pour une poutre prismatique simplement appuyée soumise à une charge uniforme sur toute sa portée, le diagramme de cisaillement est linéaire, le moment est parabolique et la flèche maximale se trouve au milieu. Les expressions ci-dessous valent pour le modèle linéaire d’Euler–Bernoulli avec rigidité constante `EI`. [1]

## model — Modèle et conditions aux limites

On note `L` la portée, `q` l’intensité de la charge descendante, `E` le module d’Young et `I` le moment quadratique de la section. L’origine `x=0` est à l’appui gauche. La charge `q` agit sur `[0,L]`. Les deux appuis empêchent le déplacement vertical et autorisent la rotation. Le moment interne est nul à chaque appui. [1]

La solution suppose de petites déformations et un comportement élastique linéaire. Le poids propre n’est pas ajouté automatiquement dans la convention StructuraLab. [2]

## reactions — Réactions d’appui

L’équilibre vertical et la symétrie donnent les réactions ascendantes :

```text
R_A = R_B = q L / 2
```

Si `q` est en newtons par mètre et `L` en mètres, chaque réaction est en newtons. [1]

## internal_forces — Effort tranchant et moment

Avec la convention StructuraLab, où `V` est positif selon la convention de cisaillement du projet et le moment sagissant est positif :

```text
V(x) = q (L/2 - x)
M(x) = q x (L - x) / 2
```

L’effort tranchant s’annule au milieu. Le maximum de moment, `M_max = q L²/8`, est atteint en `x=L/2`. Le moment s’annule aux deux appuis. [1] [2]

## deflection — Déformée

La flèche positive vers le bas pour `0 ≤ x ≤ L` est :

```text
v(x) = q x (L³ - 2 L x² + x³) / (24 E I)
```

En évaluant cette expression au milieu, on obtient :

```text
v_max = 5 q L⁴ / (384 E I), à x = L/2
```

Avec `q` en `N/m`, `L` en `m`, `E` en `Pa` et `I` en `m⁴`, la déformée est en mètres. [1] [2]

## worked_reference_case — Cas de référence StructuraLab

Le cas SS-02 du jeu de validation utilise `L = 6 m`, `q = 4 000 N/m`, `E = 200 000 000 000 Pa` et `I = 0,00008 m⁴`. Les attendus documentés sont `R_A = R_B = 12 000 N`, `M_max = 18 000 N·m` et `v_max = 0,00421875 m`, tous les deux derniers au milieu. [3]

## Questions de récupération

- Quelles sont les réactions d’une poutre simplement appuyée sous charge uniforme sur toute la portée ?
- À quelle abscisse l’effort tranchant s’annule-t-il ?
- Quelle est la formule du moment fléchissant et où est-il maximal ?
- Comment calculer la flèche au milieu ?
- Quelles grandeurs font croître ou décroître la flèche maximale ?

## Références

[1]: https://ocw.mit.edu/courses/2-080j-structural-mechanics-fall-2013/MIT2_080JF13_Lecture5.pdf "Tomasz Wierzbicki, 2.080J Structural Mechanics, Lecture 5: Solution Method for Beam Deflections, MIT OpenCourseWare, équations 5.22–5.30, pages imprimées 5-4–5-5, 2013. Licence CC BY-NC-SA 4.0."
[2]: https://github.com/Eudes4615/StructuraLab/blob/main/docs/scientific/conventions.md "StructuraLab, Conventions de modélisation scientifique, sections 2–6. Proposition v0.1 en attente de validation."
[3]: https://github.com/Eudes4615/StructuraLab/blob/main/scientific_engine/validation/test_cases.md "StructuraLab, Cas de validation Phase 1, cas SS-02."

## Attribution et statut

Contenu résumé et traduit en français à partir de la leçon MIT citée en [1]. La source est sous licence Creative Commons Attribution–NonCommercial–ShareAlike 4.0 International. Cette adaptation est distribuée sous la même licence. La fiche est un brouillon scientifique ; elle n’est pas encore intégrée à un pipeline RAG et attend la revue des conventions de signe par le responsable scientifique.
