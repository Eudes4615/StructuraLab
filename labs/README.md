# StructuraLab — Labs 1 à 5 intégrés

Fusion des dépôts personnels `LAB1`, `lab2`, `lab3`, `lab4`, `lab5` dans StructuraLab, réalisée le 28 décembre 2026 à la demande de Kira Senju. Chaque Lab est intégré comme **application isolée** sous `labs/labN/` : aucun fichier du frontend principal (`frontend/`), du backend (`backend/`), du moteur (`scientific_engine/`) ni des contrats (`contracts/`) n’a été modifié par cette intégration.

## Provenance

| Dossier local | Dépôt source | Nom / thème (metadata.json) | Contenu principal |
|---|---|---|---|
| `labs/lab1/` | `Eudes4615/LAB1` | StructuraLab — laboratoire de mécanique des structures (solveur FEM 2D, N/V/M, bibliothèque, tuteur IA) | `src/` (solveur, composants structuraux), `server.ts` (Express + Gemini côté serveur), `design/` |
| `labs/lab2/` | `Eudes4615/lab2` | Workbench géotechnique, hydraulique et matériaux | `src/labs/` (Geotech, Hydraulics, Materials), `src/physics/solvers.ts` |
| `labs/lab3/` | `Eudes4615/lab3` | Apprentissage adaptatif, espace enseignant, laboratoires Maths/Physique/Robotique/Calcul/Mécanique | `src/components/learning/`, `teacher/`, `labs/` |
| `labs/lab4/` | `Eudes4615/lab4` | Espace transversal : validation V&V NAFEMS, historique, imports/exports, notifications, documentation | `src/components/views/`, `src/utils/scientific.ts`, images |
| `labs/lab5/` | `Eudes4615/lab5` | Plateforme intégrée : recherche reproductible, pédagogie, gouvernance IA | `src/components/views/` (chercheur, enseignant, admin), Recharts |

Les dossiers `.git` internes des dépôts sources n’ont pas été copiés : l’historique reste dans les dépôts d’origine. Les artefacts de vérification (`node_modules/`, `dist/`, lockfiles générés pendant le test) ont été retirés après validation.

## Lancer chaque Lab

Chaque Lab est une application Vite/React autonome avec son propre `package.json` :

```bash
cd labs/lab1   # ou lab2 … lab5
pnpm install
pnpm dev       # serveur Vite du Lab (port selon son vite.config.ts)
pnpm build     # vérification de production
```

Vérifié le 28 décembre 2026 : `pnpm install` puis `pnpm build` réussissent pour les cinq Labs (lab1 à lab5), chacun isolément.

## Dépendances et secrets

- Dépendances front communes : React 19, Vite 8, Tailwind CSS 4, lucide-react ; lab5 ajoute Recharts ; lab1 ajoute Express + `@google/genai` côté serveur.
- **Aucun secret réel** dans les copies intégrées : seuls les `.env.example` factices (`GEMINI_API_KEY="MY_GEMINI_API_KEY"`) sont présents. Le serveur de lab1 lit `GEMINI_API_KEY` depuis l’environnement et renvoie une erreur 503 explicite si la clé est absente ; aucune clé n’est embarquée côté client.
- Les Labs sont des prototypes AI Studio : leurs solveurs et données d’interface sont internes à chaque Lab et ne remplacent ni le moteur analytique de `scientific_engine/`, ni les contrats v1.0, ni les endpoints dont le responsable principal reste OpenCode.

## Limites de cette intégration

- Intégration par copie isolée, sans fusion de code source entre Labs : les cinq applications conservent leurs propres `App.tsx`, types, styles et `vite.config.ts`, ce qui évite toute collision avec le frontend StructuraLab déjà validé (`frontend/`, 29 tests).
- Aucune unification fonctionnelle (navigation commune, API partagée, moteur unique) n’est réalisée dans cette étape ; elle nécessiterait une décision d’architecture séparée.
- Le tuteur IA de lab1 dépend d’une clé Gemini configurée côté serveur ; sans clé, la fonction tuteur est indisponible mais le reste du Lab fonctionne.
