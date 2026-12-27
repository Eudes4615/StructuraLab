# StructuraLab — Hypothèses scientifiques du MVP

**Statut :** note de travail — revue scientifique et arbitrage humain requis avant gel.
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

## 3. Repère, signes et unités — décisions à arbitrer

Le fichier `docs/scientific/conventions.md` et `contracts/simulation.schema.md` sont des propositions v0.1 non validées. Ils utilisent notamment le déplacement `v`, des unités SI en N et Pa, et une forme de requête `model/support_configuration`.

Les directives générales de collaboration fournies pour cette mission imposent pour leur part les symboles `w` et les unités de référence `m, kN, kPa`, ainsi qu'une requête compacte `beam` et une liste `supports`. Ces deux descriptions ne sont pas interchangeables sans décision explicite.

**Aucun schéma partagé n'est donc déclaré canonique dans cette branche.** Avant de publier les schémas JSON SimulationRequest et SimulationResult, le responsable humain et les responsables scientifique/technique doivent arbitrer :
1. le symbole du déplacement transversal (`w` ou `v`) ;
2. les unités internes du contrat (N/Pa ou kN/kPa) et les conversions ;
3. la forme canonique de la requête (contrat détaillé existant ou forme compacte avec appuis explicites) ;
4. les noms exacts des champs de résultat et l'enveloppe d'erreur.

En attendant, les agents doivent lire les deux propositions existantes sans les modifier ni créer un second contrat concurrent.

## 4. Règle de validité

Une simulation ne peut être présentée comme valide que si le moteur a effectivement calculé le résultat et que les contrôles requis ont été exécutés. Un tuteur ne doit jamais produire ou compléter une valeur absente. Une donnée invalide ou un modèle hors périmètre doit être refusé avec un code explicite, sans diagramme ni résultat partiel présenté comme valide.

## 5. Références internes

- `docs/scientific/conventions.md` — proposition de conventions v0.1.
- `contracts/simulation.schema.md` — proposition de contrat de données v0.1.
- `contracts/api.md` — proposition de contrat HTTP v0.1.
- `docs/architecture.md` et `docs/api.md` sur la branche de documentation PR #7 — photographie du dépôt et écarts à arbitrer.

**Décision attendue :** revue humaine conjointe. Cette note ne modifie ni ne valide les conventions existantes.
