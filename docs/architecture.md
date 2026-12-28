# Architecture StructuraLab

Ce document décrit l’architecture unifiée actuellement implémentée dans le dépôt : un frontend central intégrant les cinq Labs (`labs/lab1` à `labs/lab5`) et le laboratoire MVP v1.0, servi avec un backend API opérationnel.

## Vue d’ensemble

| Composant | Emplacement | Rôle |
|---|---|---|
| Serveur unifié (port 3000) | `server.ts`, `server/beamContract.ts`, `server/tutorService.ts` | Express + Vite middlewares (dev) / build statique (prod), routes `/health`, `/simulate`, `/tutor/ask`, `/api/health`, `/api/tutor`. |
| Frontend unifié | `frontend/src/` | Routeur central React (`/` + `/lab1/*`..`/lab5/*` + `/mvp` + page 404), client API typé `SimulationApiClient`, visualisations SVG, exercice P4-A2. |
| Backend Python FastAPI | `backend/app/main.py`, `backend/app/models/`, `backend/app/services/` | API FastAPI + Pydantic v2, gestionnaire d’erreurs 400/422 conforme au contrat v1.0 et intégration Gemini côté serveur. |
| Moteur scientifique Python | `scientific_engine/analytical/beam_solver.py` | Solveur analytique Euler–Bernoulli Phase 1 et contrôles d’équilibre / conditions aux limites. |
| Contrats & corpus | `contracts/`, `bibliotheque/fiches_scientifiques/` | Schémas v1.0 et fiches scientifiques sourcées utilisées pour le grounding des citations du tuteur. |

## Contrats et flux

1. **Laboratoire MVP (`/mvp`)** : `BeamLaboratory` → `SimulationApiClient.simulate()` → `POST /simulate` → `mapSimulationResult` → `BeamVisualizations`. Les erreurs HTTP 400/422 et les erreurs métier HTTP 200 (`status: "error"`) bloquent tout affichage de diagramme.
2. **Laboratoire Structures (`/lab1/lab-structural` & `/lab1/ai-tutor`)** : calcul EF 2D déterministe et interprétation pédagogique via `POST /api/tutor` (Gemini côté serveur).
3. **Domaines complémentaires (`/lab2` à `/lab5`)** : géotechnique, hydraulique, matériaux, apprentissage adaptatif, validation NAFEMS V&V et gouvernance recherche intégrés directement dans le même bundle React.
