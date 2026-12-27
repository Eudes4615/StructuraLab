# Architecture StructuraLab

**État de cette note :** photographie du dépôt au 27 décembre 2026. Elle documente la cible et l’implémentation observée ; elle ne valide ni les propositions scientifiques v0.1 ni une architecture technique qui n’existe pas encore.

## Vision cible

StructuraLab vise un laboratoire scientifique extensible permettant de construire un modèle, modifier ses paramètres, exécuter une simulation, en vérifier les résultats, visualiser les phénomènes, interroger un tuteur contextualisé, diagnostiquer les difficultés et soutenir un parcours d’apprentissage reproductible. Le génie civil et la mécanique des structures forment le premier domaine, sans limiter l’architecture à cette discipline.

La vision de référence regroupe 26 systèmes : (1) identités/rôles/permissions, (2) laboratoire interactif, (3) bibliothèque des domaines et modèles, (4) modélisation scientifique, (5) moteurs de calcul, (6) validation scientifique, (7) visualisation, (8) orchestration IA, (9) tuteur, (10) RAG, (11) graphe de connaissances, (12) diagnostic pédagogique, (13) apprentissage adaptatif, (14) exercices/évaluations, (15) espace enseignant, (16) gestion de contenus, (17) environnement de recherche, (18) analytique, (19) rapports/exports, (20) plugins/interopérabilité, (21) backend/API, (22) données/persistance, (23) infrastructure/déploiement, (24) observabilité, (25) sécurité/gouvernance et (26) qualité/tests.

Cette liste décrit une architecture cible évolutive, pas 26 fonctions livrées.

## MVP prioritaire

Le MVP visé comprend un laboratoire de poutres 2D (poutre simplement appuyée et console), charges ponctuelles et uniformément réparties, réactions, diagrammes V et M, déformée, contrôles scientifiques, interface, API et tuteur fondé sur des résultats réels. Un RAG de 10–15 fiches vérifiées est conditionnel au calendrier. La MEF et les fonctions avancées d’apprentissage, d’enseignement et de recherche sont secondaires ou reportables.

## Structure réellement présente

| Zone | État observé | Limites connues |
|---|---|---|
| `scientific_engine/analytical/beam_solver.py` | Solveur analytique Python présent | Périmètre limité aux cas et charges décrits dans le code et les tests ; ne pas confondre avec une résolution générale.
| `scientific_engine/tests/` | Tests pytest présents | pytest n’est pas installé dans l’environnement de cette mission et aucune dépendance n’est épinglée dans le dépôt ; rapport historique distinct.
| `scientific_engine/validation/` | Cas de référence documentés | Le document est en brouillon et en attente de relecture croisée.
| `contracts/` | Contrat API et schéma détaillé v0.1 | Statut provisoire/à confirmer ; ne pas remplacer par une autre représentation sans validation humaine.
| `docs/scientific/conventions.md` | Conventions de poutres documentées | Le fichier dit explicitement que les conventions restent à valider.
| `bibliotheque/` | Catalogue et documents scientifiques présents | Cela ne constitue pas encore un corpus RAG validé, indexé ou cité par un tuteur.
| Backend, frontend, visualisations, tuteur, RAG, persistance | Absents de l’arbre suivi observé | Aucun manifeste ou commande de lancement n’est présent.

## Contrats et flux attendus

Le flux visé est : éditeur de laboratoire → requête `SimulationRequest` → API → moteur scientifique → `SimulationResult` → visualisations et tuteur. Le moteur est la source des valeurs numériques ; le LLM, lorsqu’il sera livré, devra expliquer ces valeurs sans les recalculer.

Le contrat existant décrit `POST /simulate`, `POST /tutor/ask` et `GET /health`. Il définit notamment des quantités SI explicites, des charges de type `point_force`/`uniformly_distributed_load` et une configuration d’appui choisie parmi `simply_supported` et `cantilever`. Ces détails sont encore provisoires selon les fichiers sources.

### Écart bloquant à résoudre

La mission de l’interface demande la création et suppression d’appuis individuels `pin`, `roller` et `fixed`. Le schéma actuellement présent ne transporte pas une liste d’appuis individuels : il ne porte que `model.support_configuration` (`simply_supported` ou `cantilever`). Il ne peut donc pas exprimer arbitrairement les appuis et positions demandés. De plus, les exigences sommaires initiales `beam: {length, E, I}` ne sont pas la forme du schéma détaillé `model.geometry/material/section` avec unités SI. L’interface et le client typé ne doivent pas masquer cet écart par une conversion improvisée. Décision attendue des responsables avant intégration.

## Principes d’évolution

- Préserver les contrats et conventions validés ; toute modification exige une revue humaine.
- Ne pas annoncer une fonction de roadmap comme livrée.
- Ne pas afficher un résultat invalide comme résultat scientifique.
- Vérifier les interfaces, tests et responsabilités avant intégration.
- Utiliser des branches dédiées et des PR ; ne pas fusionner directement dans `main`.
- Garder les responsabilités des moteurs et endpoints attribués aux autres agents séparées.
