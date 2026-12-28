# API StructuraLab — contrat v1.0 et routes opérationnelles

Les endpoints StructuraLab sont implémentés dans deux runtimes synchronisés :
- **Serveur unifié Node.js (`server.ts`, port 3000)** : sert le frontend unifié et toutes les routes API sur une même origine.
- **Serveur Python FastAPI (`backend/app/main.py`)** : implémentation FastAPI + Pydantic v2 adossée au solveur `scientific_engine/analytical/beam_solver.py`.

## Routes exposées

| Méthode | Route | Rôle | État |
|---|---|---|---|
| `GET` | `/health` | Santé du serveur (`{ "status": "ok" }`) | Opérationnelle |
| `GET` | `/api/health` | Santé API + disponibilité `GEMINI_API_KEY` (`tutorConfigured`) | Opérationnelle |
| `POST` | `/simulate` | Validation v1.0 et calcul analytique Euler–Bernoulli | Opérationnelle |
| `POST` | `/tutor/ask` | Explication pédagogique sur `SimulationResult` via Gemini + fiches scientifiques | Opérationnelle (requiert `GEMINI_API_KEY`) |
| `POST` | `/api/tutor` | Tuteur IA du Lab 1 (`explanation`, `equations`, `hints`, `citations`) | Opérationnelle (requiert `GEMINI_API_KEY`) |

## Comportement HTTP appliqué (`POST /simulate`)

Conforme à `contracts/api.md` et `contracts/simulation.schema.md` :
- `200` : calcul réussi (`status: "ok"`) ou erreur physique/métier (`status: "error"`, sans résultats partiels).
- `400` : corps JSON mal formé.
- `422` : JSON lisible mais structurellement non conforme au schéma v1.0 (`SimulationFailure` avec `error.code = "INVALID_REQUEST"`).
- Priorité métier : `INVALID_GEOMETRY` → `MISSING_MATERIAL` → `INVALID_LOAD` → `INSUFFICIENT_SUPPORTS` → `UNSTABLE` → `SINGULAR` → `UNSUPPORTED_MODEL`.

Note : le serveur Node `server/beamContract.ts` supporte en plus la superposition de plusieurs charges et les forces ponctuelles hors milieu demandées par l’éditeur interactif du MVP (`/mvp`), tout en validant les 4 cas de référence Phase 1 (`SS-01`, `SS-02`, `C-01`, `C-02`).

## Comportement HTTP appliqué (`POST /tutor/ask` et `POST /api/tutor`)

- `GEMINI_API_KEY` reste strictement côté serveur (`process.env.GEMINI_API_KEY` / `os.environ["GEMINI_API_KEY"]`).
- En l’absence de `GEMINI_API_KEY` ou en cas d’indisponibilité du fournisseur, les endpoints renvoient **`503`** sans jamais fabriquer de réponse simulée.
- `/tutor/ask` rejette en `422` toute question manquante ou > 2 000 caractères ou tout `SimulationResult` non conforme.
