# StructuraLab — Conventions de modélisation scientifique
**Fichier cible :** `docs/scientific/conventions.md`  
**Version :** 0.1 — Phase 1, fondations scientifiques  
**Statut :** conventions détaillées soumises à revue scientifique ; décisions d'interface MVP partiellement approuvées par le responsable humain le 2026-12-27
**Domaine couvert :** poutres droites, théorie d'Euler–Bernoulli, comportement élastique linéaire

L'approbation partielle fixe pour le contrat MVP les unités SI internes, le déplacement `v` positif vers le bas et le mapping des seuls cas canoniques d'appuis (poutre simplement appuyée et console). Elle ne vaut pas revue scientifique indépendante de toutes les équations, conventions de signe, tolérances ou contrôles décrits ci-dessous.

---

## 1. Objet et portée

Ce document fixe les conventions physiques, géométriques, mécaniques et numériques communes au premier moteur de calcul de StructuraLab. Il constitue le contrat scientifique de référence pour le solveur analytique, les tests indépendants et les visualisations.

Le périmètre initial comprend :
- une poutre simplement appuyée ;
- une poutre encastrée à une extrémité et libre à l'autre (console) ;
- une force ponctuelle verticale ;
- une charge uniformément répartie ;
- le calcul des réactions, de l'effort tranchant, du moment fléchissant et de la flèche.

Ce document ne prétend pas définir les modèles futurs (poutres continues, portiques, plasticité, grands déplacements, dynamique, flambement ou comportement non linéaire).

## 2. Repère, géométrie et unités

### 2.1 Repère global

La poutre est orientée suivant l'axe global `x`, de gauche à droite :
- `x=0` : extrémité gauche ;
- `x=L` : extrémité droite ;
- `L>0` : portée de la poutre.

Le déplacement transversal `v` est positif vers le bas. Les rotations et les grandeurs dérivées suivent cette convention.

### 2.2 Unités

Les calculs internes utilisent le SI :
- longueur : m ;
- force : N ;
- moment : N·m ;
- charge répartie : N/m ;
- contrainte et module d'Young : Pa ;
- inertie quadratique : m⁴ ;
- rotation : rad.

Toute conversion d'unité doit être explicite à l'entrée ou à la restitution. Les valeurs numériques ne doivent jamais être interprétées sans leur unité.

## 3. Conventions mécaniques et de signe

- Les charges verticales descendantes sont positives.
- Les réactions d'appui ascendantes sont positives.
- L'effort tranchant `V` est positif selon la convention de la face droite du tronçon gauche.
- Le moment fléchissant interne `M` est positif en flexion sagissante (fibre inférieure tendue).
- Le moment de réaction d’un encastrement est positif dans le sens antihoraire autour de l’axe global. Pour une console soumise à une charge descendante, le moment de réaction est donc positif, tandis que le moment fléchissant interne à `x=0` est négatif : `M(0) = -M_reaction`.
- Le déplacement `v` est positif vers le bas.

Avec ces conventions, les relations locales retenues sont :

`dV/dx = -w(x)`

`dM/dx = V(x)`

`EI d²v/dx² = -M(x)`

Une force ponctuelle descendante `P` appliquée en `x=a` produit le saut :

`V(a+) - V(a-) = -P`

En l'absence de couple ponctuel appliqué en `a`, le moment fléchissant reste continu en ce point.

## 4. Hypothèses du modèle Euler–Bernoulli

Le modèle initial suppose :
- poutre droite, élancée et de section constante ;
- matériau homogène, isotrope et élastique linéaire ;
- module d'Young `E` constant ;
- inertie quadratique `I` constante ;
- petites déformations et petites rotations ;
- sections planes restant planes et perpendiculaires à la fibre moyenne ;
- déformation de cisaillement négligée ;
- analyse statique ;
- poids propre non ajouté automatiquement.

La rigidité en flexion est `EI`. Toute situation ne respectant pas ces hypothèses doit être signalée comme non prise en charge ou faire l'objet d'un modèle distinct.

## 5. Conditions aux limites

### 5.1 Poutre simplement appuyée

Pour une poutre de portée `L` :
- `v(0)=0` ;
- `v(L)=0` ;
- `M(0)=0` ;
- `M(L)=0`.

### 5.2 Console encastrée en `x=0`, libre en `x=L`

À l'encastrement :
- `v(0)=0` ;
- `v'(0)=0`.

À l'extrémité libre, en l'absence d'action terminale :
- `V(L)=0` ;
- `M(L)=0`.

Si une force ou un couple est appliqué à l'extrémité libre, les conditions naturelles doivent intégrer cette action et ne doivent pas être remplacées par les conditions nulles ci-dessus.

## 6. Cas analytiques de référence

Les cas ci-dessous servent de références indépendantes pour le solveur et les tests. `P>0`, `w>0`, `L>0`, `E>0`, `I>0`.

### SS-01 — Poutre simplement appuyée, force ponctuelle au milieu

- `RA = RB = P/2` ;
- `V = +P/2` à gauche de la charge et `V = -P/2` à droite ;
- diagramme de moment triangulaire ;
- `Mmax = PL/4` ;
- `vmax = PL³/(48EI)` au milieu, vers le bas.

### SS-02 — Poutre simplement appuyée, charge uniformément répartie

- `RA = RB = wL/2` ;
- `V(x) = wL/2 - wx` ;
- `M(x) = wLx/2 - wx²/2` ;
- `Mmax = wL²/8` ;
- `vmax = 5wL⁴/(384EI)` au milieu, vers le bas.

### C-01 — Console, force ponctuelle descendante à l'extrémité libre

- réaction verticale d'encastrement : `P` vers le haut ;
- moment fléchissant : `M(x) = -P(L-x)` ;
- effort tranchant : `V(x) = P` pour `0 ≤ x < L` ;
- flèche maximale à l'extrémité libre : `vmax = PL³/(3EI)` vers le bas.

### C-02 — Console, charge uniformément répartie descendante

- réaction verticale d'encastrement : `wL` vers le haut ;
- moment fléchissant : `M(x) = -w(L-x)²/2` ;
- effort tranchant : `V(x) = w(L-x)` ;
- flèche maximale à l'extrémité libre : `vmax = wL⁴/(8EI)` vers le bas.

## 7. Contrôles scientifiques obligatoires

Le solveur doit vérifier et exposer au minimum :
1. équilibre global des forces verticales ;
2. équilibre global des moments ;
3. cohérence entre charge répartie et pente de l'effort tranchant ;
4. cohérence entre effort tranchant et pente du moment ;
5. sauts d'effort tranchant aux forces ponctuelles ;
6. continuité du moment en l'absence de couple ponctuel ;
7. respect des conditions aux limites ;
8. comparaison aux solutions analytiques de référence.

Pour les cas analytiques, la tolérance relative cible est `1e-6`. Pour les références nulles, les tolérances absolues v0.1 retenues dans `scientific_engine/validation/test_cases.md` sont : `1e-9 N` pour les forces, `1e-9 N·m` pour les moments et `1e-12 m` pour les déplacements. Ces seuils sont des critères de tests de référence en double précision, pas des garanties universelles pour toute échelle ou tout modèle. Le rapport de validation doit préciser les grandeurs comparées, les unités et les erreurs observées.

## 8. Entrées invalides et limites

Le système doit refuser ou signaler explicitement :
- `L ≤ 0`, `E ≤ 0` ou `I ≤ 0` (erreurs métier `INVALID_GEOMETRY`) ;
- charge ou force non finie ;
- unités absentes ou incompatibles ;
- position de charge hors de `[0,L]` ;
- configuration d'appuis non prise en charge ;
- modèle ne respectant pas les hypothèses annoncées.

États scientifiques : `valid` et `numerical_warning` sont exposés dans `validation.state` pour une réponse calculée ; `invalid_input` et `unsupported_model` conduisent à une réponse d’erreur (`status: error`) avec un code métier adapté ou `UNSUPPORTED_MODEL`. Les erreurs de structure/version utilisent `INVALID_REQUEST` (HTTP 422).

## 9. Restitution minimale

Un résultat de simulation doit exposer :
- le type de modèle et ses hypothèses ;
- la géométrie, les propriétés et les unités ;
- les charges et leurs positions ;
- les réactions d'appui ;
- les diagrammes `V(x)` et `M(x)` ;
- la déformée `v(x)` ;
- les valeurs maximales et leurs positions ;
- les contrôles d'équilibre et de cohérence ;
- les avertissements éventuels et la version du solveur.

## 10. Points scientifiques et d'implémentation restant à valider

Le contrat v1.0 fixe déjà la représentation des charges ponctuelles et réparties, les unités SI et les valeurs latérales d'une discontinuité. Restent à vérifier ou à décider avant stabilisation scientifique complète :
- revue indépendante des conventions de signe des charges, réactions, effort tranchant et moment ;
- choix et justification des tolérances absolues ;
- prise en charge des charges ascendantes et des couples ponctuels.

---

**Statut de validation :** le responsable humain a approuvé le 2026-12-27 les six décisions d'interface MVP consignées dans `contracts/api.md` §1.1. La suite `scientific_engine/tests` a été exécutée sur `main` après les fusions #7–#9 (22 tests réussis), mais cela ne vaut pas revue scientifique indépendante de chaque équation, convention de signe ou tolérance. Les éléments hors de ces six décisions restent soumis à vérification et revue avant d'être considérés comme définitivement approuvés.
