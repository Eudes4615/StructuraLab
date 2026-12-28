# Architecture StructuraLab

**État de cette note :** photographie du dépôt au 28 décembre 2026 (mission Manus P1–P5). Elle distingue le squelette technique et le frontend maintenant présents des fonctions métier toujours à implémenter (endpoints, tuteur/RAG, profil apprenant) ; elle ne certifie pas au-delà des tests réellement exécutés.

## Vision cible

StructuraLab vise un laboratoire scientifique extensible permettant de construire un modèle, modifier ses paramètres, exécuter une simulation, en vérifier les résultats, visualiser les phénomènes, interroger un tuteur contextualisé, diagnostiquer les difficultés et soutenir un parcours d’apprentissage reproductible. Le génie civil et la mécanique des structures forment le premier domaine, sans limiter l’architecture à cette discipline.

La vision de référence regroupe 26 systèmes : (1) identités/rôles/permissions, (2) laboratoire interactif, (3) bibliothèque des domaines et modèles, (4) modélisation scientifique, (5) moteurs de calcul, (6) validation scientifique, (7) visualisation, (8) orchestration IA, (9) tuteur, (10) RAG, (11) graphe de connaissances, (12) diagnostic pédagogique, (13) apprentissage adaptatif, (14) exercices/évaluations, (15) espace enseignant, (16) gestion de contenus, (17) environnement de recherche, (18) analytique, (19) rapports/exports, (20) plugins/interopérabilité, (21) backend/API, (22) données/persistance, (23) infrastructure/déploiement, (24) observabilité, (25) sécurité/gouvernance et (26) qualité/tests.

Cette liste décrit une architecture cible évolutive, pas 26 fonctions livrées.

## MVP prioritaire

Le MVP visé comprend un laboratoire de poutres 2D (poutre simplement appuyée et console), charges ponctuelles et uniformément réparties, réactions, diagrammes V et M, déformée, contrôles scientifiques, interface, API et tuteur fondé sur des résultats réels. Un RAG de 10–15 fiches vérifiées est conditionnel au calendrier. La MEF et les fonctions avancées d’apprentissage, d’enseignement et de recherche sont secondaires ou reportables.

## Structure réellement présente

| Zone | État observé | Limites connues |
|---|---|---|
| `scientific_engine/analytical/beam_solver.py` | Solveur analytique Python présent et corrigé (P0, PR #19 fusionnée) | Périmètre limité aux cas et charges décrits dans le code et les tests; ne pas confondre avec une résolution générale. |
| `scientific_engine/tests/` | Suite pytest présente; backend+moteur : 49 tests réussis le 28 décembre 2026 | La version de pytest est bornée dans `backend/requirements-dev.txt`, sans verrouillage à une version exacte. |
| `scientific_engine/validation/` | Cas de référence, étude de 448 scénarios et rapport P0 | Balayage d’échelles : 448/448 scénarios `valid`, 0 échec aux limites (28 décembre 2026). |
| `backend/app/` | Squelette FastAPI et DTO Pydantic `SimulationRequest`/`SimulationResult` présents | Aucun endpoint métier; la responsabilité de leur implémentation reste au responsable des endpoints. |
| `backend/tests/` | Tests des modèles Pydantic présents | Pas de tests d’intégration HTTP ni d’endpoints. |
| `contracts/` | Contrat v1.0 et décisions MVP documentés dans la PR #11 | Six choix MVP approuvés; PR #11 toujours ouverte. |
| `docs/scientific/conventions.md` | Convention de signe et quatre cas approuvés | PR #12 ouverte; chevauchement de fichier avec PR #11 à résoudre avant fusion combinée. |
| `bibliotheque/fiches_scientifiques/` | Quatre fiches sourcées SS-01, SS-02, C-01, C-02 (statut `NEEDS_REVIEW`) | Pas encore un corpus RAG validé, indexé ou cité par un tuteur ; relecture scientifique requise. |
| `frontend/src/features/laboratories/` | Laboratoire interactif P2-A1 intégré dans `App.tsx` | Dépend d’un `/simulate` réel pour afficher des résultats ; erreurs explicites sinon. |
| `frontend/src/features/visualizations/` | Diagrammes V/M et déformée amplifiée SVG (P2-A3) | Proposition isolée v0 (Next.js, fixtures) non intégrée ; implémentation v1.0 via `mapSimulationResult`. |
| `frontend/src/features/exercises/` | Exercice optionnel à trous P4-A2 (SS-01→C-02, diagnostics D01/D04/D05) | Aucun profil apprenant : mécanisme absent du dépôt, abstention explicite. |
| `frontend/src/services/api.ts` | Client typé v1.0, états loading/error/success (P2-A5) | Endpoints non implémentés côté backend (OpenCode) ; validation stricte des réponses. |
| Tuteur, RAG applicatif | Absents | Aucun service tuteur ; `/tutor/ask` reste à implémenter par le responsable principal. |

## Contrats et flux attendus

Le flux présent côté frontend est : laboratoire P2-A1 → `SimulationApiClient.simulate()` → `POST /simulate` (contrat v1.0) → `mapSimulationResult` → visualisations P2-A3. Le maillon HTTP backend reste à livrer par le responsable principal des endpoints ; tant qu’il est absent, l’interface affiche l’erreur sans résultat. Le moteur est la source des valeurs numériques ; le LLM, lorsqu’il sera livré, devra expliquer ces valeurs sans les recalculer.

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
