# Backend StructuraLab

Ce dossier fournit l’API FastAPI complète et les DTO Pydantic v2 du contrat de simulation v1.0, ainsi que les services métier reliés au moteur analytique `scientific_engine/analytical/beam_solver.py` et au tuteur scientifique Gemini.

> **Note d’exécution unifiée :** à la racine du dépôt, `server.ts` expose également ces mêmes endpoints (`GET /health`, `POST /simulate`, `POST /tutor/ask`, `GET /api/health`, `POST /api/tutor`) directement sur le port `3000` avec Vite pour les environnements Node.js.

## Installation et lancement (FastAPI)

Depuis la racine du dépôt :

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements-dev.txt
uvicorn backend.app.main:app --reload
```

## Endpoints exposés

- `GET /health` : état du service (`{ "status": "ok" }`).
- `GET /api/health` : état du service et indicateur `tutorConfigured` (sans exposer `GEMINI_API_KEY`).
- `POST /simulate` : validation structurelle v1.0 (`HTTP 422` avec `INVALID_REQUEST` si non conforme, `HTTP 400` si JSON invalide) puis validation métier et résolution analytique (`HTTP 200`, `status: "ok"` ou `status: "error"` sans résultat partiel).
- `POST /tutor/ask` : interprétation pédagogique basée sur un `SimulationResult` et les fiches `bibliotheque/fiches_scientifiques/*.md` (`HTTP 503` si `GEMINI_API_KEY` est absente ou le fournisseur indisponible).
- `POST /api/tutor` : point d’accès tuteur du Lab 1 (`explanation`, `equations`, `hints`, `citations`).

## Tests

```bash
PYTHONPATH=. python -m pytest -q backend/tests scientific_engine/tests
```

Les tests couvrent les modèles Pydantic (`backend/tests/test_simulation_models.py`), les endpoints HTTP FastAPI (`backend/tests/test_endpoints.py`) et le solveur analytique (`scientific_engine/tests/`).
