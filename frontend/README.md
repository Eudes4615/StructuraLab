# Frontend StructuraLab

Scaffold React, TypeScript, Vite et Vitest destiné au laboratoire interactif P2-A1. Il fournit le point d’entrée, le shell provisoire et une configuration de test; l’éditeur, les appels de simulation et les visualisations ne sont pas encore intégrés.

Depuis ce dossier, installer les dépendances puis lancer l’application :

```bash
pnpm install
pnpm dev
```

Validation locale :

```bash
pnpm typecheck
pnpm test
pnpm build
```

Vitest découvre uniquement les fichiers `src/**/*.spec.ts` et `src/**/*.spec.tsx`. Ce filtre évite de lancer les anciens tests auto-exécutés sous `*.test.ts` présents dans la proposition de composants séparée; ceux-ci devront être migrés ou raccordés explicitement lors de l’intégration.

Les composants métier de P2-A1 vont dans `src/features/laboratories/`. Ils devront consommer les types et services partagés validés, afficher les unités explicites et ne jamais présenter de valeurs de démonstration comme des résultats calculés.
