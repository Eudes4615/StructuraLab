# Rapport de mission Manus — StructuraLab (P1–P5)

**Date :** 28 décembre 2026 · **Branche :** `feat/manus-mission-p1-p5-2026-12-28` · **Agent :** Manus (développement et documentation)

## Synthèse

La mission individuelle Manus couvre les phases P1-A5 (backend initial), P2-A1 (laboratoire interactif), P2-A3 (visualisation), P2-A5 (connexion API), P3-A3 (fiches scientifiques/RAG), P4-A2 (exercice optionnel) et P5-A2 (documentation). Toutes les tâches suspendues dont les dépendances sont validées ont été reprises ; celles dont la dépendance reste ouverte sont conservées explicitement ci-dessous.

Règle respectée dans tout le rapport : **aucun résultat scientifique n’est inventé**. Le frontend n’affiche de diagramme que sur réponse réelle du backend ; les fiches reprennent les conventions du dépôt ; l’exercice utilise les attendus déjà vérifiés du document pédagogique.

## État par phase

### P1-A5 — Backend initial (squelette, modèles, tests, démarrage)

- Squelette FastAPI présent dans `backend/app/main.py` (aucune route métier enregistrée), modèles Pydantic v1.0 dans `backend/app/models/simulation.py`, tests dans `backend/tests/`.
- **Limite assumée :** OpenCode est le responsable principal des endpoints `/simulate`, `/tutor/ask`, `/health`. Aucun de ces fichiers n’a été modifié en parallèle dans cette mission. La remise consiste en le squelette + les modèles + la documentation de démarrage (`backend/README.md`, README racine).
- Vérification : `PYTHONPATH=. pytest backend/tests scientific_engine/tests` → **49 passed** (28 décembre 2026).

### P2-A1 — Laboratoire interactif

- `frontend/src/features/laboratories/BeamLaboratory.tsx` : formulaire longueur/E/I en SI, `SupportSelector` (configurations canoniques v1.0 uniquement : `simply_supported` = pin+roller, `cantilever` = fixed+libre), `LoadEditor` réutilisé (charges ponctuelles et réparties ajoutables/supprimables), validation locale, bouton de simulation.
- Intégré dans `App.tsx` ; spec App mise à jour (aucun résultat avant réponse backend).

### P2-A5 — Connexion API

- `frontend/src/services/api.ts` (fusionné PR #14) : `SimulationApiClient.simulate()`, `runWithState()` (loading/error/success), `mapSimulationResult()` (refuse les erreurs métier : aucun diagramme).
- Le laboratoire branche ces états : erreur métier HTTP 200 affichée sans diagramme ; erreur réseau/HTTP affichée avec piste de reprise ; succès → visualisations.
- Tests convertis en Vitest découverts (voir « Conversion des tests »).

### P2-A3 — Visualisation (coordination v0)

- `frontend/src/features/visualizations/` : `visualizationModel.ts` (fonctions pures : bornes, mise à l’échelle symétrique conservant la discontinuité de cisaillement, amplification auto/manuelle, déformée) et `BeamVisualizations.tsx` (SVG V(x), M(x), déformée amplifiée comparée à la géométrie initiale, axes/unités/légendes).
- **Coordination v0 :** la proposition isolée `origin/v0/p2-a3-visualization-components` (Next.js, données de démonstration) n’a pas été intégrée ni écrasée. L’implémentation livrée suit le contrat v1.0 via `mapSimulationResult` et ne présente aucune fixture comme résultat réel. Une convergence future avec v0 devra arbitrer entre ces deux approches.

### P3-A3 — Fiches scientifiques

- Fiches présentes : SS-01 (`beam_ss_point_centre.md`), SS-02 (`beam_ss_uniform_load.md`), et ajoutées dans cette mission : C-01 (`beam_cantilever_point_end.md`), C-02 (`beam_cantilever_uniform_load.md`), toutes sourcées depuis `docs/scientific/conventions.md` (§5.2, §6), statut `NEEDS_REVIEW`.
- **Limite :** aucun pipeline RAG n’existe dans le dépôt ; les fiches sont préparées et sourcées, mais aucune indexation ni citation automatique n’est livrée. Relecture scientifique humaine requise avant usage.

### P4-A2 — Exercice optionnel

- Condition de la mission : uniquement si le responsable humain confirme que le P0 est stable. Le P0 a été corrigé, vérifié (28 tests moteur ; balayage d’échelles 448/448 `valid`, 0 échec aux limites) et fusionné (PR #19). L’exercice documentaire existait déjà (`docs/pedagogy/p4-a2-optional-exercise.md`, PR #20).
- Livré dans cette mission : version interactive à trous (`frontend/src/features/exercises/OptionalExercise.tsx`) — 4 cas (SS-01, SS-02, C-01, C-02), correction tolérance relative 1e-6, diagnostics D01/D04/D05 repris du document pédagogique.
- **Abstention explicite :** le profil apprenant n’est pas mis à jour, car aucun mécanisme de profil n’existe réellement dans le dépôt.

### P5-A2 — Documentation

- Mis à jour à partir des commandes réellement vérifiées : `README.md`, `docs/architecture.md`, `docs/api.md`, `docs/user_guide.md`, et le présent rapport.
- Le nouveau développeur peut installer et lancer backend (squelette) et frontend (dev/test/build) avec les commandes du README ; les limites (endpoints OpenCode non implémentés, tuteur absent) y sont explicites.

## Conversion des tests frontend (préalable)

Les tests autonomes fusionnés (PR #14/#15) n’étaient pas découverts par Vitest (`*.spec.*` uniquement) et le typecheck échouait. Conversion réalisée sans supprimer d’assertions :

- `frontend/vite.config.ts` : découverte élargie à `*.test.{ts,tsx}`.
- Suites converties en Vitest/Testing Library : `api.test.ts`, `beamEditorTypes.test.ts`, `beamEditorComponents.test.tsx` (JSX → `.tsx`), `localProjectStorage.test.ts`, `useLocalProject.test.ts`.
- `frontend/src/test/setup.ts` : nettoyage automatique entre tests (`cleanup`).
- Résultat : **29/29 tests**, `pnpm typecheck` propre, `pnpm build` OK.

## Vérifications exécutées (28 décembre 2026)

| Vérification | Commande | Résultat |
|---|---|---|
| Backend + moteur | `PYTHONPATH=. pytest backend/tests scientific_engine/tests -q` | 49 passed |
| Frontend tests | `pnpm test` | 29 passed (10 fichiers) |
| Frontend types | `pnpm typecheck` | OK |
| Frontend build | `pnpm build` | OK |

## Dépendances et tâches suspendues conservées

| Dépendance | État | Action Manus |
|---|---|---|
| Endpoints `/simulate`, `/tutor/ask`, `/health` (OpenCode, responsable principal) | Non implémentés | Frontend prêt et testé avec fetch simulé ; parcours réel à valider dès livraison backend. Aucun endpoint créé dans cette mission. |
| Proposition v0 P2-A3 (`origin/v0/p2-a3-visualization-components`) | Isolée, sans PR | Non intégrée ; implémentation v1.0 livrée à la place, convergence à arbitrer avec v0. |
| Revue scientifique des fiches P3-A3 | `NEEDS_REVIEW` | Fiches sourcées livrées ; relecture humaine requise avant RAG. |
| Pipeline RAG / tuteur | Absent | Aucun contenu inventé ; tâche conservée. |
| Profil apprenant (P4-A2) | Mécanisme absent | Abstention explicite dans le composant ; tâche conservée. |
| PR #5 (MEF) et compatibilité `solver.method` | Hors périmètre | Non touchées, conformément aux limites de la mission. |
| PR #11/#12 (contrat/conventions) | Ouvertes | Non fusionnées par Manus ; revue humaine requise. |

## Limites respectées

- Aucune modification du moteur analytique, de la MEF, des contrats ou des endpoints principaux attribués à OpenCode.
- Aucune valeur scientifique inventée : ni fixtures présentées comme résultats, ni formules hors conventions du dépôt.
- Configurations d’appuis limitées aux deux mappings canoniques v1.0, sans correspondance arbitraire.
