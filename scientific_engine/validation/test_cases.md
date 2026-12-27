# StructuraLab — Cas de validation (Phase 1)

**Version :** 0.2 — conventions et cas approuvés ; seuils numériques provisoires
**Références :** `docs/scientific/conventions.md` (§3 signes, §4 hypothèses, §6 cas, §7 tolérances, §8 entrées invalides) ; `contracts/simulation.schema.md`

## 1. Conventions et tolérances

- Unités SI : m, N, N·m, N/m, Pa, m^4. Charges vers le bas positives, réactions vers le haut positives, M sagittant positif, flèche v positive vers le bas.
- Données communes : E = 200 000 000 000 Pa, I = 0,00008 m^4, donc EI = 16 000 000 N·m². Ces données sont des choix d'essai ; les attendus s'en déduisent.
- Référence non nulle : cible relative `1e-6`, provisoire hors des cas et échelles réellement éprouvés.
- Référence nulle : seuils de régression `1e-9 N`, `1e-9 N·m` et `1e-12 m`, non validés comme seuils universels.
- Équilibre dans les cas de base : seuils absolus `1e-9 N` et `1e-9 N·m` (moments pris en x = 0). L’étude d’échelle ci-dessous dépasse le seuil absolu du résidu de moment.

**Méthode (origine de toutes les formules)** : statique pour les réactions, coupe pour V et M, puis double intégration de EI v'' = −M (conventions §3) avec les conditions aux limites (§5). Les maxima correspondent à conventions §6.

## 1.1 Étude numérique des échelles — 2026-12-27

Le solveur a été exécuté sur 448 scénarios : quatre cas analytiques, sept longueurs (`1e-3` à `1e3 m`), quatre modules d’Young (`1e6` à `1e12 Pa`) et quatre inerties (`1e-12` à `1e-2 m^4`). Les charges ont été calculées à partir du paramètre `d = 1e-4 L` : `P = 3EI d/L^3` et `w = 8EI d/L^4`. Cela donne une flèche maximale `d` pour les consoles, `d/16` pour SS-01 et `5d/48` pour SS-02. Chaque résolution a utilisé 201 points d’échantillonnage. Les maxima calculés ont été comparés aux formules évaluées avec `Decimal` à 70 chiffres, à partir des valeurs binaires effectivement transmises.

| Cas | Scénarios | Erreur relative max. M | Erreur relative max. v | Erreur absolue max. M (N·m) | Erreur absolue max. v (m) | Résultat du solveur |
|---|---:|---:|---:|---:|---:|---|
| SS-01 | 112 | `9,44e-17` | `2,99e-16` | `1,85e-8` | `8,78e-19` | 112 `valid` |
| SS-02 | 112 | `1,87e-16` | `3,27e-16` | `3,59e-8` | `1,62e-18` | 112 `valid` |
| C-01 | 112 | `9,44e-17` | `3,63e-16` | `7,39e-8` | `1,93e-17` | 112 `numerical_warning` |
| C-02 | 112 | `1,67e-16` | `4,84e-16` | `1,43e-7` | `2,92e-17` | 112 `numerical_warning` |

Les écarts relatifs des maxima restent sous `5e-16` dans cette grille. Les déplacements aux appuis cinématiques et les moments aux appuis simples ou à l’extrémité libre valent exactement zéro dans les sorties mesurées. Le résidu d’équilibre des forces atteint `0 N` ; celui des moments atteint `7,45e-9 N·m`, au-dessus du seuil absolu `1e-9 N·m` de cette spécification.

Les 224 avertissements des consoles viennent du contrôle de bord du solveur : il exige un déplacement nul aux deux extrémités, y compris au bout libre d’une console où la flèche est non nulle. Le contrôle de bord ne permet donc pas de valider l’état `valid` des consoles. Le moteur n’a pas été modifié dans cette mise à jour documentaire. Les seuils restent provisoires jusqu’à correction du contrôle et nouvelle étude.

## 2. SS-01 — Appuyée-appuyée, P au milieu

L = 6 m ; P = 12 000 N en x = 3 m.

- R_A = R_B = P/2 = 6 000 N.
- Pour x ≤ L/2 : M = Px/2 ; EI v' = P(L²/16 − x²/4) car v'(L/2) = 0 ; v = Px(3L² − 4x²)/(48EI).
- M_max = PL/4 = 18 000 N·m en x = 3 m.
- v_max = PL³/(48EI) = 0,003375 m en x = 3 m.
- V = +6 000 N à gauche de x = 3 m, −6 000 N à droite.
- Contrôle à x = 1,5 m : M = 9 000 N·m ; v = 0,0023203125 m.
- Références nulles : v(0), v(6), M(0), M(6).

## 3. SS-02 — Appuyée-appuyée, charge répartie

L = 6 m ; w = 4 000 N/m sur [0, 6].

- R_A = R_B = wL/2 = 12 000 N.
- V = wL/2 − wx ; M = wLx/2 − wx²/2 ; v = wx(L³ − 2Lx² + x³)/(24EI).
- |V|_max = 12 000 N aux deux appuis.
- M_max = wL²/8 = 18 000 N·m en x = 3 m.
- v_max = 5wL⁴/(384EI) = 0,00421875 m en x = 3 m.
- Contrôle à x = 1,5 m : V = 6 000 N ; M = 13 500 N·m ; v = 0,003005859375 m.
- Références nulles : V(3), v(0), v(6), M(0), M(6).

## 4. C-01 — Console, P à l'extrémité libre

Encastrement en x = 0 ; L = 3 m ; P = 5 000 N en x = 3 m.

- Réaction verticale = P = 5 000 N ; moment d'encastrement de module PL = 15 000 N·m.
- V = P = 5 000 N pour 0 ≤ x < L (saut à 0 au-delà de la charge) ; M = −P(L − x).
- |M|_max = 15 000 N·m en x = 0.
- v = Px²(3L − x)/(6EI) ; v_max = PL³/(3EI) = 0,0028125 m en x = 3 m.
- Contrôle à x = 1,5 m : M = −7 500 N·m ; v = 0,00087890625 m.
- Références nulles : v(0), v'(0), M(3).

## 5. C-02 — Console, charge répartie

Encastrement en x = 0 ; L = 3 m ; w = 4 000 N/m sur [0, 3].

- Réaction verticale = wL = 12 000 N ; moment d'encastrement de module wL²/2 = 18 000 N·m.
- V = w(L − x) ; M = −w(L − x)²/2.
- |V|_max = 12 000 N et |M|_max = 18 000 N·m en x = 0.
- v = wx²(6L² − 4Lx + x²)/(24EI) ; v_max = wL⁴/(8EI) = 0,00253125 m en x = 3 m.
- Contrôle à x = 1,5 m : V = 6 000 N ; M = −4 500 N·m ; v = 0,000896484375 m.
- Références nulles : v(0), v'(0), V(3), M(3).

## 6. Décisions de convention retenues pour v0.1

- Réaction de type `moment` : positive en sens antihoraire, axe global x vers la droite. Sous charge descendante, C-01 donne +15 000 N·m et C-02 +18 000 N·m ; le moment fléchissant interne vérifie M(0) = −réaction. Cette convention est reproduite dans `docs/scientific/conventions.md`.
- Lorsqu'un maximum en module n'est pas unique, sa position est la plus petite abscisse (retenu pour v0.1, conforme à l'exemple SS-01 du schéma).
- Cas « P excentrée » : P2, non inclus.

## 7. Cas de refus métier

Chaque cas part de la requête SS-01 (schéma §7.1) ; seule la modification indiquée change.

| Cas | Modification | `error.code` attendu | Niveau de test et remarque |
|---|---|---|---|
| R1 | Un seul appui | `INSUFFICIENT_SUPPORTS` | Solveur seulement |
| R2 | `length.value = 0` | `INVALID_GEOMETRY` | La charge à 3 m est alors aussi hors portée : priorité à la géométrie |
| R3 | `young_modulus.value = 0` | `INVALID_GEOMETRY` | Code retenu pour v0.1 ; schéma §5 à préciser pour E ≤ 0 |
| R4 | `position.value = 7` | `INVALID_LOAD` | Code retenu pour v0.1 ; schéma §5 à aligner (charge hors portée) |
| R5 | Deux appuis au même x | `SINGULAR` | Solveur seulement |

**R1 et R5** ne passent pas par l'API : `SimulationRequest` v0.1 n'a pas de liste d'appuis, seulement `support_configuration` (`simply_supported` ou `cantilever`). Ils se testent sur la représentation interne des appuis du solveur. Une console a légitimement un seul appui : R1 vise une poutre appuyée-appuyée privée d'un appui.

Si `status = "error"`, aucun résultat n'est retourné : `reactions`, `diagrams` et `extrema` sont absents (le schéma exclut aussi `model`, `units`, `validation`, `warnings`, `solver`).

## 8. Cas complémentaires de contrat

| Cas | Modification | Résultat attendu | Niveau |
|---|---|---|---|
| R6 | `model.type = "unsupported_beam_model"` avec structure autrement valide | `status: "error"`, `error.code = UNSUPPORTED_MODEL` | API / validation métier |
| R7 | Champ inconnu dans `SimulationRequest` | HTTP 422, code `INVALID_REQUEST`, aucun résultat de calcul | API / validation de structure |
| R8 | `schema_version` différent de `1.0` | HTTP 422, code `INVALID_REQUEST`, aucun résultat de calcul | API / validation de structure |

R2, R3 et R4 doivent atteindre la validation métier : les contraintes de positivité de `L`, `E` et `I`, ainsi que la borne relative à `L` des positions de charge, ne doivent pas être rejetées prématurément par le validateur structurel. Les erreurs de structure (R7–R8) utilisent HTTP 422 et ne sont pas des résultats `SimulationResult`.

## 9. Résultats (à remplir par l'agent de code)

| Cas | Grandeur | Attendu | Obtenu | Écart relatif | OK |
|---|---|---|---|---|---|
| SS-01 | R_A (N) | 6000 | | | |
| SS-01 | R_B (N) | 6000 | | | |
| SS-01 | M(3) (N·m) | 18000 | | | |
| SS-01 | v(3) (m) | 0,003375 | | | |
| SS-01 | v(1,5) (m) | 0,0023203125 | | | |
| SS-02 | R_A (N) | 12000 | | | |
| SS-02 | R_B (N) | 12000 | | | |
| SS-02 | M(3) (N·m) | 18000 | | | |
| SS-02 | v(3) (m) | 0,00421875 | | | |
| SS-02 | v(1,5) (m) | 0,003005859375 | | | |
| C-01 | Réaction (N) | 5000 | | | |
| C-01 | Réaction moment (N·m) | +15000 | | | |
| C-01 | M(0) (N·m) | -15000 | | | |
| C-01 | v(3) (m) | 0,0028125 | | | |
| C-01 | v(1,5) (m) | 0,00087890625 | | | |
| C-02 | Réaction (N) | 12000 | | | |
| C-02 | Réaction moment (N·m) | +18000 | | | |
| C-02 | M(0) (N·m) | -18000 | | | |
| C-02 | v(3) (m) | 0,00253125 | | | |
| C-02 | v(1,5) (m) | 0,000896484375 | | | |
| R1 | error.code | INSUFFICIENT_SUPPORTS | | sans objet | |
| R2 | error.code | INVALID_GEOMETRY | | sans objet | |
| R3 | error.code | INVALID_GEOMETRY | | sans objet | |
| R4 | error.code | INVALID_LOAD | | sans objet | |
| R5 | error.code | SINGULAR | | sans objet | |
