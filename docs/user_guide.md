# Guide utilisateur StructuraLab

StructuraLab rassemble dans une interface unique cinq laboratoires disciplinaires (`Lab 1` à `Lab 5`), le laboratoire poutre contractuel v1.0 (`/mvp`) et un backend API opérationnel.

## Parcours principaux

1. **Accueil (`/`)** : sélection directe d’un des cinq Labs ou du laboratoire poutre MVP v1.0. Une barre supérieure permanente permet de basculer d’un domaine à l’autre et de changer le thème clair/sombre.
2. **Laboratoire poutre MVP (`/mvp`)** :
   - Choisir la configuration d’appuis (`simply_supported` ou `cantilever`), saisir `L` (m), `E` (Pa), `I` (m⁴) et les charges (`point_force` ou `uniformly_distributed_load`).
   - Cliquer sur **Lancer la simulation** : le client appelle `POST /simulate`, vérifie l’enveloppe v1.0 et trace `V(x)`, `M(x)` et la déformée amplifiée.
   - En cas d’erreur métier ou réseau, aucun diagramme n’est affiché.
   - L’exercice optionnel à trous (P4-A2) permet de vérifier les quatre cas `SS-01`, `SS-02`, `C-01`, `C-02`.
3. **Lab 1 — Structures & Tuteur IA (`/lab1/*`)** :
   - Simuler un portique 2D en éléments finis, comparer des scénarios, consulter la bibliothèque scientifique et interroger le tuteur IA (`POST /api/tutor`).
4. **Labs 2 à 5 (`/lab2/*` à `/lab5/*`)** :
   - Géotechnique, hydraulique, matériaux, diagnostic adaptatif, validation NAFEMS V&V, analyses comparatives et gouvernance IA.

## Lancement local

```bash
npm install
npm run dev      # Lance le serveur complet sur http://localhost:3000
npm run test     # Exécute les tests backend TS et Vitest frontend
npm run build    # Compile TypeScript et construit le bundle frontend
```

Pour activer les appels Gemini du tuteur (`/api/tutor` et `/tutor/ask`), définissez `GEMINI_API_KEY` dans l’environnement du serveur.
