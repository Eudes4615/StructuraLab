# StructuraLab

Plateforme de laboratoire scientifique interactif associant simulation, visualisation, expérimentation et apprentissage adaptatif. Le premier domaine visé est la mécanique des structures (poutres 2D Euler–Bernoulli). La vision complète et le MVP sont distincts : le dépôt ne doit pas laisser entendre que toutes les fonctions de la feuille de route sont déjà disponibles.

> **État du dépôt (28 décembre 2026, mission Manus P1–P5).** Le moteur analytique Python est corrigé et vérifié (P0 stable, PR #19 fusionnée). Un squelette FastAPI et des modèles Pydantic v1.0 existent côté backend (P1-A5, PR #13 fusionnée) ; les routes métier restent la responsabilité du responsable principal des endpoints (OpenCode) et ne sont pas encore implémentées. Le frontend React est intégré : laboratoire interactif (P2-A1), client API typé (P2-A5) et visualisations V/M/déformée (P2-A3) sont présents et testés, mais ils n’affichent de résultat que si le backend répond réellement. L’exercice optionnel P4-A2 est présent en version interactive et documentaire. Le tuteur IA/RAG n’est pas implémenté.

## Contenu actuel

- `scientific_engine/analytical/` : solveur analytique pour les cas de référence documentés.
- `scientific_engine/tests/` : tests du solveur, écrits avec pytest.
- `scientific_engine/validation/` : cas de validation de référence et rapport P0.
- `backend/app/` : squelette FastAPI et modèles Pydantic v1.0 ; routes métier différées (coordination OpenCode).
- `frontend/src/features/laboratories/` : laboratoire interactif P2-A1 (formulaire L/E/I, appuis canoniques, charges, bouton de simulation, états loading/error/success).
- `frontend/src/features/visualizations/` : diagrammes V(x), M(x), déformée amplifiée comparée à la géométrie initiale (P2-A3).
- `frontend/src/features/exercises/` : exercice optionnel à trous P4-A2 (aucun profil apprenant : mécanisme absent du dépôt).
- `frontend/src/services/api.ts` : client API typé v1.0 (P2-A5).
- `docs/scientific/conventions.md` : conventions scientifiques documentées.
- `contracts/` : contrat API et schéma de simulation v1.0.
- `bibliotheque/fiches_scientifiques/` : fiches scientifiques sourcées (SS-01, SS-02, C-01, C-02), statut `NEEDS_REVIEW`.

## Installation et lancement (vérifiés le 28 décembre 2026)

### Backend et moteur

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements-dev.txt
PYTHONPATH=. python -m pytest -q backend/tests scientific_engine/tests
uvicorn backend.app.main:app --reload
```

Résultat vérifié : **49 tests passés** (backend + moteur). Uvicorn démarre uniquement le squelette : `/health`, `/simulate` et `/tutor/ask` ne sont pas encore exposées (responsabilité du responsable principal des endpoints). Le solveur Python interne reste utilisable directement via `scientific_engine/analytical/beam_solver.py`.

### Frontend

```bash
cd frontend
pnpm install --frozen-lockfile
pnpm test        # 29 tests Vitest (convertis + nouveaux P2-A1/P2-A3/P4-A2)
pnpm typecheck   # tsc --noEmit
pnpm build       # build de production Vite
pnpm dev         # serveur de développement (par défaut http://localhost:5173)
```

Résultat vérifié : **29/29 tests**, typecheck propre, build OK. Sans backend démarré sur le même origine (ou via la configuration du client), le bouton de simulation affiche une erreur explicite et aucun résultat fabriqué.

## Documentation

- [Architecture et état d’implémentation](docs/architecture.md)
- [Contrat API et limites actuelles](docs/api.md)
- [Guide utilisateur / état du MVP](docs/user_guide.md)
- [Conventions scientifiques](docs/scientific/conventions.md)
- [Contrat API existant](contracts/api.md)
- [Schéma de simulation](contracts/simulation.schema.md)
- [Squelette backend et démarrage](backend/README.md)
- [Rapport de mission Manus](docs/mission/MANUS_MISSION_REPORT.md)

## Prochaines étapes de livraison

1. Coordonner avec le responsable principal des endpoints avant d’ajouter `/health`, `/simulate` ou `/tutor/ask`.
2. Relier le frontend déployé à un backend exposant réellement `/simulate`, puis tester le parcours complet de bout en bout.
3. Faire relire scientifiquement les fiches `NEEDS_REVIEW` (P3-A3) avant tout usage RAG.
4. Décider du mécanisme de profil apprenant avant d’étendre l’exercice P4-A2 au-delà de la correction locale.
