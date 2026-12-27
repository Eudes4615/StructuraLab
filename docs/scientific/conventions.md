# StructuraLab — Conventions de modélisation scientifique
**Fichier cible :** `docs/scientific/conventions.md`  
**Version :** 0.2 — revue des conventions et cas analytiques
**Statut :** conventions de signe et quatre cas analytiques approuvés par le responsable humain le 2026-12-27 ; tolérances numériques encore provisoires après l’étude du solveur
**Domaine couvert :** poutres droites, théorie d'Euler–Bernoulli, comportement élastique linéaire

Le responsable humain a explicitement approuvé la convention de signe complète et les quatre cas analytiques de référence. Les charges ascendantes et les couples ponctuels restent hors du périmètre initial. L’approbation ne valide pas à elle seule les seuils numériques, qui doivent être justifiés par les résultats du solveur.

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

La cible relative des cas analytiques est `1e-6`. Les seuils absolus des références nulles (`1e-9 N`, `1e-9 N·m` et `1e-12 m`) restent provisoires hors des échelles testées. L’étude du 2026-12-27 a comparé 448 résultats aux formules analytiques calculées avec `Decimal` : les erreurs relatives maximales des moments et flèches sont restées sous `5e-16`, mais le résidu absolu d’équilibre des moments a atteint `7,45e-9 N·m`, au-delà du seuil de test `1e-9 N·m`.

Le solveur utilise actuellement une constante unique `ABS_TOLERANCE = 1e-9`, sans seuil distinct par unité. Il l’emploie aussi pour le contrôle de déplacement aux limites, alors que les tests définissent `1e-12 m` pour une référence nulle de flèche. Les contrôles d’équilibre combinent le plancher absolu avec une tolérance relative dépendant de l’échelle ; ils n’appliquent donc pas les mêmes critères absolus que la spécification de test.

Les 224 simulations de console ont toutes renvoyé `numerical_warning`. Le contrôle de bord exige à tort un déplacement nul aux deux extrémités d’une console, y compris à son extrémité libre. Le moteur n’a pas été modifié dans cette mise à jour documentaire. Les seuils restent provisoires jusqu’à correction de ce contrôle et répétition de l’étude ; le détail des scénarios et mesures figure dans `scientific_engine/validation/test_cases.md`.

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

## 10. Décisions scientifiques et périmètre validés

Le responsable humain a approuvé la convention complète de signe et les quatre cas analytiques de référence le 2026-12-27. Les charges ascendantes et les couples ponctuels sont explicitement exclus du périmètre initial. Les tolérances absolues et l’état numérique des consoles restent en attente de la correction du contrôle de bord par le responsable du moteur.

---

**Statut de validation :** la convention de signe et les quatre cas analytiques sont approuvés par le responsable humain. Les 22 tests de `scientific_engine/tests` passent. L’étude de 448 scénarios confirme la précision relative des maxima dans la grille testée, mais relève un résidu de moment supérieur au seuil absolu et des avertissements erronés pour toutes les consoles. Les tolérances restent donc provisoires ; le solveur n’a pas été modifié.
