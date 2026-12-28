# StructuraLab — Hypothèses scientifiques du MVP

**Statut :** note de référence du MVP — choix de contrat approuvés le 27 décembre 2026 ; revue scientifique complémentaire requise pour les sujets non couverts par cette décision.
**Périmètre :** poutres droites 2D, calcul statique, théorie d'Euler–Bernoulli.

## 1. Hypothèses physiques du modèle

Le modèle MVP ne représente que des poutres droites et élancées, de section constante, constituées d'un matériau homogène, isotrope et élastique linéaire. Le module d'Young \(E\) et le moment quadratique \(I\) sont constants sur la portée ; la rigidité de flexion vaut \(EI\).

Les hypothèses de cinématique et de comportement sont :
- petites déformations et petites rotations ;
- sections planes restant planes et perpendiculaires à la fibre moyenne ;
- déformation de cisaillement négligée ;
- comportement élastique linéaire ;
- analyse statique ;
- absence de poids propre automatique.

Le modèle n'est pas un modèle général de structures. Il ne couvre pas, dans le MVP, les poutres continues, portiques, effets du second ordre, grandes déformations, plasticité, dynamique, flambement, fissuration, matériaux non linéaires, sections variables ou charges thermiques.

## 2. Cas de structure visés

Les deux configurations prévues sont :
- poutre simplement appuyée ;
- console encastrée à gauche et libre à droite.

Les actions prévues sont une force ponctuelle verticale et une charge uniformément répartie. Les couples ponctuels et les charges variables ne sont pas présumés pris en charge.

## 3. Repère, signes et unités — décisions MVP approuvées

Les décisions suivantes ont été explicitement validées par le responsable du projet le 27 décembre 2026 dans le commentaire de la PR #10 :
- conserver le payload détaillé `SimulationRequest` / `SimulationResult` v1.0 décrit dans `contracts/simulation.schema.md` ;
- conserver les unités SI dans les échanges moteur/API (m, N, N·m, N/m, Pa, m⁴, rad) ; les conversions vers kN, kPa ou d'autres unités d'affichage doivent être explicites ;
- conserver le déplacement transversal `v`, positif vers le bas ;
- conserver le résultat détaillé avec `diagrams`, `extrema` et `validation` ;
- limiter la v1.0 aux deux configurations canoniques `simply_supported` et `cantilever` ; les appuis individuels `supports[]` relèvent d'une extension distincte ;
- appliquer les règles d'erreur : HTTP 200 pour les erreurs métier/scientifiques avec `status: error`, HTTP 400 pour un JSON syntaxiquement mal formé, HTTP 422 avec `INVALID_REQUEST` pour un JSON lisible mais structurellement invalide.

Ces décisions lèvent l'arbitrage initial du payload MVP. Elles ne valident pas l'extension candidate v2.0 des appuis individuels ni les modifications scientifiques non explicitement couvertes par cette liste.

## 4. Règle de validité

Une simulation ne peut être présentée comme valide que si le moteur a effectivement calculé le résultat et que les contrôles requis ont été exécutés. Un tuteur ne doit jamais produire ou compléter une valeur absente. Une donnée invalide ou un modèle hors périmètre doit être refusé avec un code explicite, sans diagramme ni résultat partiel présenté comme valide.

## 5. Références internes

- `docs/scientific/conventions.md` — proposition de conventions v0.1.
- `contracts/simulation.schema.md` — proposition de contrat de données v0.1.
- `contracts/api.md` — proposition de contrat HTTP v0.1.
- `docs/architecture.md` et `docs/api.md` sur la branche de documentation PR #7 — photographie du dépôt et écarts à arbitrer.

**Référence de décision :** commentaire du responsable du projet sur la PR #10, daté du 27 décembre 2026. Les conventions détaillées restent à vérifier par les tests scientifiques et une revue indépendante.
