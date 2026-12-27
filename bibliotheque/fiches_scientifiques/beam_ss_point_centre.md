---
document_id: beam_ss_point_centre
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

# Poutre simplement appuyée sous une force ponctuelle centrée

Pour une poutre prismatique simplement appuyée, chargée verticalement au milieu, les réactions sont égales, le moment est triangulaire et la flèche maximale se trouve au milieu. Les expressions ci-dessous valent pour le modèle linéaire d’Euler–Bernoulli et une rigidité constante `EI`.

## model — Modèle et conditions aux limites

On note `L` la portée, `P` la force ponctuelle descendante, `E` le module d’Young et `I` le moment quadratique de la section. L’origine `x=0` se trouve à l’appui gauche et l’axe `x` va vers la droite. Les appuis empêchent le déplacement vertical, mais autorisent la rotation. Le moment interne est nul aux deux appuis. [1]

Le cas est symétrique par rapport à `x=L/2`. La solution suppose de petites déformations et un comportement élastique linéaire. Elle ne couvre ni une force décentrée, ni une poutre continue, ni les effets du cisaillement déformable. [1]

## reactions — Réactions d’appui

L’équilibre vertical et la symétrie donnent les réactions ascendantes :

```text
R_A = R_B = P / 2
```

Si `P` est exprimée en newtons, les réactions sont en newtons. Une valeur de `P` négative représente une charge dirigée vers le haut selon la convention de signe StructuraLab. [2]

## internal_forces — Effort tranchant et moment

Le moment fléchissant sagittant est continu au point d’application de la force :

```text
M(x) = P x / 2,             0 ≤ x ≤ L/2
M(x) = P (L - x) / 2,       L/2 ≤ x ≤ L
```

Son maximum en valeur absolue est `|M|max = |P|L/4`, atteint au milieu. [1]

Avec la convention de cisaillement proposée par StructuraLab, l’effort tranchant vaut `+P/2` à gauche de la force et `-P/2` à droite. Le saut est donc `V(L/2+) - V(L/2-) = -P`. Cette convention suit `docs/scientific/conventions.md`; le document de conventions est lui-même indiqué comme proposition v0.1 à valider. Les équations du support MIT utilisent leurs propres conventions de signe : ne pas reprendre un signe isolé sans vérifier la convention choisie. [2]

## deflection — Déformée

Pour `0 ≤ x ≤ L/2`, la déformée est :

```text
v(x) = P x (3L² - 4x²) / (48 E I)
```

La seconde moitié est obtenue par symétrie, en remplaçant `x` par `L-x`. La flèche au milieu, maximale en valeur absolue, vaut :

```text
v(L/2) = P L³ / (48 E I)
```

Avec `P` en newtons, `L` en mètres, `E` en pascals et `I` en mètres à la puissance quatre, `v` est en mètres. La flèche est positive vers le bas selon la convention StructuraLab. [1] [2]

## worked_reference_case — Cas de référence StructuraLab

Le cas SS-01 du jeu de validation utilise `L = 6 m`, `P = 12 000 N`, `E = 200 000 000 000 Pa` et `I = 0,00008 m⁴`. Les attendus documentés sont `R_A = R_B = 6 000 N`, `M_max = 18 000 N·m` et `v_max = 0,003375 m`, tous au milieu pour les deux dernières grandeurs. [3]

## Questions de récupération

- Quelles sont les réactions pour une poutre simplement appuyée chargée au milieu ?
- Où se trouvent les valeurs maximales du moment et de la flèche ?
- Comment la déformée varie-t-elle sur la moitié gauche de la poutre ?
- Quel saut de cisaillement résulte de la force centrée selon la convention StructuraLab ?
- Quels paramètres déterminent la flèche maximale ?

## Références

[1]: https://ocw.mit.edu/courses/2-080j-structural-mechanics-fall-2013/MIT2_080JF13_Lecture5.pdf "Tomasz Wierzbicki, 2.080J Structural Mechanics, Lecture 5: Solution Method for Beam Deflections, MIT OpenCourseWare, équations 5.48–5.55, pages imprimées 5-10–5-11, 2013. Licence CC BY-NC-SA 4.0."
[2]: https://github.com/Eudes4615/StructuraLab/blob/main/docs/scientific/conventions.md "StructuraLab, Conventions de modélisation scientifique, sections 2–6. Proposition v0.1 en attente de validation."
[3]: https://github.com/Eudes4615/StructuraLab/blob/main/scientific_engine/validation/test_cases.md "StructuraLab, Cas de validation Phase 1, cas SS-01."

## Attribution et statut

Contenu résumé et traduit en français à partir de la leçon MIT citée en [1]. La source est sous licence Creative Commons Attribution–NonCommercial–ShareAlike 4.0 International. Cette adaptation est distribuée sous la même licence. La fiche est un brouillon scientifique ; elle n’est pas encore intégrée à un pipeline RAG et attend la revue des conventions de signe par le responsable scientifique.
