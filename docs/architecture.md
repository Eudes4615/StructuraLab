# Architecture StructuraLab

**État de cette note :** photographie du dépôt au 27 décembre 2026. Elle distingue le squelette technique maintenant présent des fonctions métier toujours à implémenter; elle ne certifie pas les tolérances scientifiques.

## Vision cible

StructuraLab vise un laboratoire scientifique extensible permettant de construire un modèle, modifier ses paramètres, exécuter une simulation, en vérifier les résultats, visualiser les phénomènes, interroger un tuteur contextualisé, diagnostiquer les difficultés et soutenir un parcours d’apprentissage reproductible. Le génie civil et la mécanique des structures forment le premier domaine, sans limiter l’architecture à cette discipline.

La vision de référence regroupe 26 systèmes : (1) identités/rôles/permissions, (2) laboratoire interactif, (3) bibliothèque des domaines et modèles, (4) modélisation scientifique, (5) moteurs de calcul, (6) validation scientifique, (7) visualisation, (8) orchestration IA, (9) tuteur, (10) RAG, (11) graphe de connaissances, (12) diagnostic pédagogique, (13) apprentissage adaptatif, (14) exercices/évaluations, (15) espace enseignant, (16) gestion de contenus, (17) environnement de recherche, (18) analytique, (19) rapports/exports, (20) plugins/interopérabilité, (21) backend/API, (22) données/persistance, (23) infrastructure/déploiement, (24) observabilité, (25) sécurité/gouvernance et (26) qualité/tests.

Cette liste décrit une architecture cible évolutive, pas 26 fonctions livrées.

## MVP prioritaire

Le MVP visé comprend un laboratoire de poutres 2D (poutre simplement appuyée et console), charges ponctuelles et uniformément réparties, réactions, diagrammes V et M, déformée, contrôles scientifiques, interface, API et tuteur fondé sur des résultats réels. Un RAG de 10–15 fiches vérifiées est conditionnel au calendrier. La MEF et les fonctions avancées d’apprentissage, d’enseignement et de recherche sont secondaires ou reportables.

## Structure réellement présente

| Zone | État observé | Limites connues |
|---|---|---|
| `scientific_engine/analytical/beam_solver.py` | Solveur analytique Python présent | Périmètre limité aux cas et charges décrits dans le code et les tests; ne pas confondre avec une résolution générale. |
| `scientific_engine/tests/` | Suite de tests pytest présente; 22 tests réussis lors de la dernière exécution réelle | La version de pytest est bornée dans `backend/requirements-dev.txt`, sans verrouillage à une version exacte. |
| `scientific_engine/validation/` | Cas de référence et étude de 448 scénarios documentés | Les tolérances restent provisoires; PR #12 ouverte et en attente de revue. |
| `backend/app/` | Squelette FastAPI et DTO Pydantic `SimulationRequest`/`SimulationResult` présents | Aucun endpoint métier; la responsabilité de leur implémentation reste au responsable des endpoints. |
| `backend/tests/` | Tests des modèles Pydantic présents | Pas de tests d’intégration HTTP ni d’endpoints. |
| `contracts/` | Contrat v1.0 et décisions MVP documentés dans la PR #11 | Six choix MVP approuvés; PR #11 toujours ouverte, pas de revue humaine visible. |
| `docs/scientific/conventions.md` | Convention de signe et quatre cas approuvés; tolérances en attente | PR #12 ouverte; chevauchement de fichier avec PR #11 à résoudre avant fusion combinée. |
| `bibliotheque/` | Catalogue et documents scientifiques présents | Cela ne constitue pas encore un corpus RAG validé, indexé ou cité par un tuteur. |
| Frontend, visualisations, tuteur, RAG applicatif et persistance | Absents de l’arbre suivi observé | Pas de parcours utilisateur/API opérationnel. |

## Contrats et flux attendus

Le flux visé est : éditeur de laboratoire → requête `SimulationRequest` → API → moteur scientifique → `SimulationResult` → visualisations et tuteur. Le moteur est la source des valeurs numériques; le LLM, lorsqu’il sera livré, devra expliquer ces valeurs sans les recalculer.

Le contrat décrit `POST /simulate`, `POST /tutor/ask` et `GET /health`. Le squelette FastAPI n’enregistre encore aucune de ces routes. Les DTO Pydantic valident la forme, les unités et les champs déclarés; la validation métier et la traduction HTTP restent à implémenter.

## Périmètre d’appuis v1.0

La mission frontend demandait des appuis individuels. Les décisions MVP approuvées limitent leur mapping aux cas canoniques : `pin@0 + roller@L` vers `simply_supported`, et `fixed@0 + extrémité libre@L` vers `cantilever`. Il ne faut pas sérialiser des appuis arbitraires ou un tableau `supports[]` dans le payload v1.0.

## Principes d’évolution

- Préserver les contrats et conventions validés; toute modification de contrat exige une revue humaine.
- Ne pas annoncer une fonction de roadmap comme livrée.
- Ne pas afficher un résultat invalide comme résultat scientifique.
- Vérifier les interfaces, tests et responsabilités avant intégration.
- Utiliser des branches dédiées et des PR; ne pas fusionner directement dans `main`.
- Garder les responsabilités des moteurs et endpoints attribués aux autres agents séparées.
