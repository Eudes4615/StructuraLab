# StructuraLab — P4-A2 : exercice optionnel « Lire et vérifier un résultat de simulation »

**Mission :** P4-A2 — exercice optionnel (système cible 14, exercices/évaluations).
**Statut :** généré le 2026-12-28 après correction du contrôle de bord des consoles (PR #19) ; attendus vérifiés par exécution du solveur analytique corrigé (voir le test `scientific_engine/tests/test_p4_a2_exercise.py`).
**Prérequis moteur :** P0 corrigé — les quatre cas de référence renvoient `validation.state = "valid"`.

---

## 1. Objectif pédagogique

À partir d'un résultat de simulation réel du moteur analytique, l'apprenant doit :

1. identifier les réactions d'appui et leurs unités ;
2. lire les maxima de moment fléchissant et de flèche, avec leurs positions ;
3. vérifier les conditions aux limites propres à chaque configuration ;
4. distinguer une grandeur valide d'une simple absence d'erreur de transport.

L'exercice n'utilise que les cas de référence approuvés (conventions §6) : SS-01, SS-02, C-01 et C-02. Aucune valeur n'est inventée : chaque attendu est celui produit par le solveur.

## 2. Conventions rappelées

- Unités SI : m, N, N·m, N/m, Pa, m⁴. Charges descendantes positives, réactions ascendantes positives, moment sagittant positif, flèche `v` positive vers le bas.
- Données communes : `E = 200 GPa`, `I = 8×10⁻⁵ m⁴`, donc `EI = 1,6×10⁷ N·m²`.
- Tolérance de comparaison : relative `1e-6` (cible des cas analytiques).

## 3. Énoncés

### Q1 — SS-01 : poutre simplement appuyée, force centrée

`L = 6 m`, `P = 12 000 N` en `x = 3 m`.

1. Quelles sont les réactions verticales en A et en B ?
2. Où se trouvent `Mmax` et `vmax`, et quelles sont leurs valeurs ?
3. Que valent les flèches aux deux appuis ?

### Q2 — SS-02 : poutre simplement appuyée, charge répartie pleine portée

`L = 6 m`, `w = 4 000 N/m` sur `[0, 6]`.

1. Quelles sont les réactions verticales en A et en B ?
2. Où se trouvent `Mmax` et `vmax`, et quelles sont leurs valeurs ?
3. Que vaut le moment fléchissant aux deux extrémités ?

### Q3 — C-01 : console, force à l'extrémité libre

`L = 3 m`, encastrement en `x = 0`, `P = 5 000 N` en `x = 3 m`.

1. Quelles sont la réaction verticale et le moment de réaction à l'encastrement ?
2. Où se trouvent `Mmax` et `vmax`, et quelles sont leurs valeurs ?
3. La flèche à l'extrémité libre doit-elle être nulle ? Justifier par la condition aux limites applicable.

### Q4 — C-02 : console, charge répartie pleine portée

`L = 3 m`, encastrement en `x = 0`, `w = 4 000 N/m` sur `[0, 3]`.

1. Quelles sont la réaction verticale et le moment de réaction à l'encastrement ?
2. Où se trouvent `Mmax` et `vmax`, et quelles sont leurs valeurs ?
3. Que valent l'effort tranchant et le moment à l'extrémité libre ?

## 4. Attendus (vérifiés par le solveur corrigé)

| Cas | Réactions | Mmax (position) | vmax (position) | Conditions aux limites |
|---|---|---|---|---|
| SS-01 | RA = RB = 6 000 N | 18 000 N·m (x = 3 m) | 0,003375 m (x = 3 m) | v(0) = v(L) = 0 ; M(0) = M(L) = 0 |
| SS-02 | RA = RB = 12 000 N | 18 000 N·m (x = 3 m) | 0,00421875 m (x = 3 m) | v(0) = v(L) = 0 ; M(0) = M(L) = 0 |
| C-01 | RA = 5 000 N ; MA = 15 000 N·m | 15 000 N·m (x = 0) | 0,0028125 m (x = 3 m) | v(0) = 0, v′(0) = 0 ; M(L) = 0 ; V(L) = P = 5 000 N |
| C-02 | RA = 12 000 N ; MA = 18 000 N·m | 18 000 N·m (x = 0) | 0,00253125 m (x = 3 m) | v(0) = 0, v′(0) = 0 ; M(L) = 0 ; V(L) = 0 |

Formules de référence : SS-01 `PL/4` et `PL³/(48EI)` ; SS-02 `wL²/8` et `5wL⁴/(384EI)` ; C-01 `PL` et `PL³/(3EI)` ; C-02 `wL²/2` et `wL⁴/(8EI)`.

Point clé de Q3 : à l'extrémité libre d'une console, la flèche est **maximale et non nulle** (`vmax = PL³/(3EI)`). Imposer `v(L) = 0` est l'erreur qui rendait toutes les consoles « invalides » avant la correction du P0.

## 5. Diagnostics pédagogiques associés (règles D01–D05 de la PR #10)

| Règle | Erreur ciblée | Déclencheur dans cet exercice | Piste de correction |
|---|---|---|---|
| D01 | Réaction d'appui incorrecte | Réaction différente de l'attendu au-delà de `1e-6` relatif | Reprendre le diagramme de corps libre ; vérifier ΣF = 0 et ΣM = 0 |
| D02 | Confusion V / M | Valeur d'effort tranchant donnée en N·m (ou inverse) | V est un effort (N) ; M est un moment (N·m) |
| D03 | Erreur d'unité | Unité différente de celle attendue (ex. kN sans conversion) | Convertir avant de comparer ; jamais comparer deux nombres sans leurs unités |
| D04 | Erreur de signe | Magnitude juste, signe opposé (ex. réaction négative pour une charge descendante) | Revenir à la convention : réactions ascendantes positives |
| D05 | Mauvaise lecture de la déformée | Flèche annoncée nulle à l'extrémité libre d'une console, ou vers le haut | v est positif vers le bas ; en console la flèche libre est maximale en x = L |

## 6. Critères de réussite

- Les quatre cas sont lus avec `validation.state = "valid"` et aucun avertissement.
- Chaque valeur citée est accompagnée de son unité SI.
- La condition aux limite de l'extrémité libre d'une console est correctement distinguée de celle d'un appui simple.

## 7. Limites

Exercice optionnel de lecture/vérification : il ne remplace ni l'enseignant ni une évaluation complète. Les attendus proviennent du solveur analytique des cas de référence uniquement ; toute configuration hors périmètre (charge excentrée, appuis individuels, couples ponctuels) doit être refusée par le moteur avec un code explicite.
