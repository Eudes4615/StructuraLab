# Backend StructuraLab — squelette P1-A5

Ce dossier fournit le point d’entrée FastAPI, les DTO Pydantic v2 du contrat de simulation v1.0 et des tests de modèles. Il ne contient pas encore de route métier.

## Installation et lancement du squelette

Depuis la racine du dépôt :

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements-dev.txt
uvicorn backend.app.main:app --reload
```

Le serveur expose uniquement les routes techniques générées par FastAPI (`/docs`, `/redoc`, `/openapi.json`). Les routes StructuraLab `/health`, `/simulate` et `/tutor/ask` ne sont volontairement pas implémentées dans ce livrable : OpenCode en est le responsable principal et leur ajout doit être coordonné.

## Modèles

Les modèles sont dans `backend/app/models/simulation.py` et sont exportés par `backend.app.models`. Ils couvrent la forme v1.0 de `SimulationRequest` et les résultats succès/erreur `SimulationResult`. Ils s’alignent sur le schéma v1.0 et les décisions MVP consignées dans la PR #11, sans modifier les fichiers de contrat.

Les DTO rejettent les champs inconnus, imposent les unités canoniques et refusent les nombres non finis. Les règles métier dépendant du calcul (positions relatives à la longueur, stabilité, propriétés physiques et codes d’erreur) restent à implémenter dans la couche coordonnée. Le contrat API prévoit notamment que les erreurs métier soient retournées en HTTP 200, tandis qu’une structure invalide reçoit 422 : les routes ne doivent pas laisser les erreurs Pydantic de FastAPI imposer un comportement HTTP différent.

## Tests

```bash
python -m pytest -q backend/tests
python -m pytest -q scientific_engine/tests
```

Les tests backend valident les DTO et leur compatibilité avec une sortie actuelle du solveur; ils ne constituent pas des tests d’endpoint HTTP.
