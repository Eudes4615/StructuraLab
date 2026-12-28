# Frontend StructuraLab

Application unifiée React 19, TypeScript, Vite et Tailwind CSS v4 intégrant les cinq Labs (`src/labs/lab1` à `src/labs/lab5`) et le laboratoire poutre MVP v1.0 (`/mvp`) sous un routeur central (`react-router-dom`).

## Structure principale

- `src/App.tsx`, `src/layouts/GlobalLayout.tsx`, `src/navigation/labsRegistry.ts` : navigation globale et routage (`/`, `/lab1/*`..`/lab5/*`, `/mvp`).
- `src/labs/lab1` .. `src/labs/lab5` : modules intégrés des cinq domaines sans iframe.
- `src/features/laboratories/` : laboratoire poutre v1.0 (`BeamLaboratory.tsx`) relié à `POST /simulate`.
- `src/features/visualizations/` : diagrammes SVG `V(x)`, `M(x)` et déformée amplifiée (`BeamVisualizations.tsx`).
- `src/features/exercises/` : exercice optionnel P4-A2 (`OptionalExercise.tsx`).
- `src/services/api.ts` : client API typé v1.0 (`SimulationApiClient`) avec validation stricte des enveloppes succès/erreur.

## Commandes (depuis la racine du dépôt ou `frontend/`)

```bash
npm install
npm run dev --workspace=structuralab-frontend   # Vite seul sur le port 3000
npm run typecheck --workspace=structuralab-frontend
npm run test --workspace=structuralab-frontend
npm run build --workspace=structuralab-frontend
```

Pour lancer l’application complète avec le backend API sur le même port `3000`, utilisez `npm run dev` à la racine (`tsx server.ts`).
