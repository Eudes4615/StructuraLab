# StructuraLab

**Plateforme intelligente d'expérimentation, de simulation, d'apprentissage et d'exploration scientifique.**

StructuraLab permet à un utilisateur de découvrir un phénomène, construire un modèle, définir ses paramètres, exécuter une simulation, observer et interpréter les résultats, interroger un tuteur contextualisé, tester des hypothèses, réaliser des exercices et suivre un parcours d'apprentissage adapté. Le premier domaine est la **mécanique des structures** (poutres 2D Euler–Bernoulli), sans que l'architecture soit limitée à cette discipline.

> **À lire d'abord — deux horizons à ne pas confondre**
>
> Le document d'architecture de référence (PDF, 79 pages) distingue explicitement :
>
> | Horizon | Signification |
> |---|---|
> | **Architecture cible** | La vision complète et évolutive de StructuraLab (26 systèmes, 12 ensembles conceptuels). Ce n'est **pas** livré. |
> | **MVP ConstructEd 2026** | Le premier périmètre démontrable visé par le sprint de décembre 2026. |
>
> Aucune fonction de la feuille de route ne doit être présentée comme livrée tant qu'elle n'est pas implémentée et testée dans le dépôt.

---

## 1. Vision cible (document d'architecture)

StructuraLab réunit **cinq dimensions fondamentales** :

- **Expérimenter** — construire, manipuler, observer ;
- **Simuler** — calculer et représenter les phénomènes ;
- **Comprendre** — expliquer les relations entre variables et résultats ;
- **Apprendre** — acquérir, exercer et consolider les connaissances ;
- **Progresser** — mesurer la maîtrise et adapter les parcours.

Elle repose sur **dix principes architecturaux** : modularité, extensibilité, interopérabilité, fiabilité scientifique (les calculs sont produits par des moteurs contrôlés, jamais inventés par un LLM), traçabilité, contextualisation, personnalisation, séparation des responsabilités, vérifiabilité et évolutivité.

L'architecture cible s'organise en **12 ensembles conceptuels** : (1) utilisateurs et expériences, (2) interfaces et interaction, (3) orchestration et services applicatifs, (4) laboratoires, (5) moteurs scientifiques, (6) intelligence artificielle, (7) système pédagogique, (8) graphe de connaissances, (9) gestion des contenus, (10) données et mémoire, (11) infrastructure et exploitation, (12) sécurité, gouvernance et qualité transversales. Le document de référence détaille ces ensembles en 26 systèmes fonctionnels (identités, laboratoires, moteurs, validation, visualisation, tuteur, RAG, graphe de connaissances, diagnostic, apprentissage adaptatif, exercices, espace enseignant, contenus, recherche, analytique, rapports, plugins, backend/API, données, infrastructure, observabilité, sécurité, qualité…). **Cette liste décrit une cible, pas 26 fonctions livrées.**

Le flux pédagogique visé pour un laboratoire est : **construire → vérifier → calculer → valider → visualiser → interpréter (IA contextualisée) → explorer → apprendre**.

## 2. MVP ConstructEd 2026 visé

Le périmètre du MVP défini dans le document d'architecture comprend :

- un laboratoire de poutres 2D : poutre simplement appuyée et console, charges ponctuelles et uniformément réparties, propriétés mécaniques essentielles (L, E, I) ;
- réactions d'appuis, efforts tranchants V(x), moments M(x), déformée et flèche, références analytiques et contrôles scientifiques ;
- une interface interactive de construction et de visualisation ;
- un tuteur IA contextualisé, fondé sur les résultats réels de la simulation, avec RAG sur **10 à 15 fiches vérifiées** ;
- une persistance minimale (état backend en mémoire + `localStorage` côté frontend, pas de base de données pendant le sprint) ;
- une démonstration reproductible de bout en bout.

Le MVP **exclut** explicitement : moteur FEM général, structures 3D complètes, bibliothèque multi-disciplines, graphe de connaissances à grande échelle, diagnostic pédagogique avancé, parcours adaptatifs complets, système de classes complet, infrastructure distribuée, mémoire pédagogique durable et système multi-agents avancé. Ces composants appartiennent à l'architecture cible.

## 3. Contenu du dépôt

```
StructuraLab/
├── backend/                 # FastAPI + modèles Pydantic v1.0 (routes /health, /simulate, /tutor/ask implémentées)
│   ├── app/main.py          #   Application FastAPI (contrat v1.0 + routes Lab 1, rate-limit tuteur)
│   ├── app/models/          #   DTO SimulationRequest / SimulationResult
│   └── tests/               #   Tests des modèles et des endpoints
├── contracts/               # Contrat API v1.0 et schéma de simulation
├── scientific_engine/       # Moteur analytique Python
│   ├── analytical/          #   Solveur de poutres (solve())
│   ├── tests/               #   Tests pytest du solveur
│   └── validation/          #   Cas de référence, balayage 448 scénarios, rapport P0
├── frontend/                # Application React/TypeScript/Vite principale
│   └── src/
│       ├── features/laboratories/    # Laboratoire interactif (P2-A1)
│       ├── features/visualizations/  # Diagrammes V/M et déformée (P2-A3)
│       ├── features/exercises/       # Exercice optionnel à trous (P4-A2)
│       └── services/api.ts           # Client API typé v1.0 (P2-A5)
├── labs/lab1/ … labs/lab5/  # Cinq applications Vite/React autonomes intégrées (PR #24)
├── bibliotheque/            # Bibliothèque scientifique + fiches sourcées
└── docs/                    # Architecture, API, guide utilisateur, conventions, design, mission
```

## 4. Bibliothèque scientifique et Labs intégrés

### Bibliothèque (`bibliotheque/`)

Collection de **150 documents librement accessibles** (environ 17 800 pages : manuels OpenStax CC BY, notes MIT OCW, polycopiés universitaires ouverts, articles arXiv, documentations officielles), classés en 16 domaines avec catalogue CSV/Excel détaillée (licence, pages, hash, statut de vérification). Aucune norme protégée n'est incluse. Deux manuels dépassant la limite GitHub de 100 Mio sont vérifiés au catalogue mais exclus du dépôt (152 entrées catalogue au total). Les **quatre fiches scientifiques** du périmètre poutres (simplement appuyée et console, charge ponctuelle et uniformément répartie) sont sourcées mais en statut `NEEDS_REVIEW` : elles fondent le moteur et serviront de base au futur RAG après relecture. Voir [bibliotheque/README.md](bibliotheque/README.md).

### Labs 1 à 5 (`labs/`)

Fusion des dépôts personnels `LAB1`…`lab5` (PR #24, 28 décembre 2026). Chaque Lab est une **application Vite/React autonome** avec son propre `package.json`, intégrée sans modifier le frontend principal, le backend, le moteur ni les contrats :

| Lab | Thème | Particularité |
|---|---|---|
| `labs/lab1/` | Mécanique des structures : solveur FEM 2D, N/V/M, bibliothèque, tuteur IA | Serveur Express + Gemini côté serveur (`server.ts`) |
| `labs/lab2/` | Géotechnique, hydraulique et matériaux | Solveurs internes au Lab |
| `labs/lab3/` | Apprentissage adaptatif, espace enseignant, laboratoires Maths/Physique/Robotique/Calcul/Mécanique | — |
| `labs/lab4/` | Espace transversal : validation V&V NAFEMS, historique, imports/exports, notifications, documentation | — |
| `labs/lab5/` | Plateforme intégrée : recherche reproductible, pédagogie, gouvernance IA | Ajoute Recharts |

Détails, provenance et limites : [labs/README.md](labs/README.md). **Sécurité :** aucun secret réel n'est présent dans les copies intégrées (seuls des `.env.example` factices). Le tuteur de lab1 lit `GEMINI_API_KEY` depuis l'environnement du serveur et renvoie une erreur 503 explicite si la clé est absente ; sans clé, cette fonction est indisponible mais le reste du Lab fonctionne.

## 5. Installation et lancement

> Résultats consignés le 28 décembre 2026 (vérifications de la mission et de l'intégration des Labs) : backend + moteur **49 tests pytest passés** ; frontend principal **29/29 tests Vitest, typecheck propre, build OK** ; chaque Lab (1 à 5) : `pnpm install` puis `pnpm build` OK, isolément.

### Backend et moteur scientifique

Prérequis : Python 3.12.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements-dev.txt
PYTHONPATH=. python -m pytest -q backend/tests scientific_engine/tests
uvicorn backend.app.main:app --reload
```

Le serveur FastAPI expose réellement les routes du contrat v1.0 (`/health`, `/simulate`, `/tutor/ask`) ainsi que les routes Lab 1 (`/api/health`, `/api/tutor`), avec documentation interactive sur `/docs`. Le tuteur exige la clé serveur `GEMINI_API_KEY` (erreur 503 explicite sans clé) et les routes Gemini sont bornées par un rate-limit mémoire par IP (défaut 20 req/min, `TUTOR_RATE_LIMIT_PER_MIN` ; clé optionnelle `TUTOR_API_KEY`). Un second serveur Node/Express (`server.ts`, `server/beamContract.ts`, `server/tutorService.ts`) sert le même contrat — voir §6 pour la source de vérité unique des moteurs.

### Frontend principal

Prérequis : Node.js et pnpm.

```bash
cd frontend
pnpm install --frozen-lockfile
pnpm test        # 29 tests Vitest
pnpm typecheck   # tsc --noEmit
pnpm build       # build de production Vite
pnpm dev         # http://localhost:5173 par défaut
```

Parcours réel : choisir une configuration canonique (simplement appuyée ou console), renseigner L (m), E (Pa) et I (m^4), ajouter des charges ponctuelles ou uniformément réparties, lancer la simulation contre un backend exposant `/simulate` (FastAPI ou serveur Node racine). Si le backend est indisponible, l'interface affiche une erreur explicite et **ne présente aucun diagramme** — ni résultat précédent réutilisé, ni valeur inventée.

### Labs 1 à 5

Chaque Lab se lance isolément, avec ses propres dépendances :

```bash
cd labs/lab1     # ou lab2 … lab5
pnpm install
pnpm dev         # lab1 : serveur Express (tsx server.ts) ; lab2–lab5 : Vite sur le port 3000
pnpm build       # vérification de production
```

## 6. Contrat API v1.0

Le contrat (`contracts/api.md`, `contracts/simulation.schema.md`) définit trois routes, **toutes implémentées** côté HTTP dans les deux serveurs (FastAPI `backend/app/main.py` et Node racine `server.ts`) :

| Méthode | Route | Rôle | État |
|---|---|---|---|
| `GET` | `/health` | Vérifier que le serveur répond | Implémentée (les deux serveurs) |
| `POST` | `/simulate` | Valider la requête et appeler le moteur | Implémentée (les deux serveurs) |
| `POST` | `/tutor/ask` | Question + `SimulationResult` → explication avec citations filtrées sur les fiches connues | Implémentée (clé `GEMINI_API_KEY` requise, rate-limit par IP) |
| `POST` | `/api/tutor` | Tuteur Lab 1 (contexte fourni par le client, non recalculé côté serveur) | Implémentée (clé requise, rate-limit par IP) |

**Source de vérité des moteurs (audit 2026-12-29).** Deux implémentations du même contrat coexistent : le solveur Python (`scientific_engine/analytical/beam_solver.py`, utilisé par FastAPI) est la référence ; le solveur Node (`server/beamContract.ts`) doit produire des résultats identiques. Depuis la correction d'audit, les deux appliquent la **superposition générale** (charges ponctuelles décentrées ou multiples, charges réparties partielles) par la méthode de Macaulay ; les quatre cas de référence Phase 1 restent vérifiés par les tests des deux côtés. Toute divergence future doit être traitée comme un défaut de parité.

Points clés du contrat v1.0 : modèle `beam_2d_euler_bernoulli` ; configurations canoniques uniquement — `pin@0 + roller@L` → `simply_supported`, `fixed@0 + extrémité libre@L` → `cantilever` (le payload ne transporte **pas** de liste `supports[]` arbitraire) ; quantités typées `{value, unit}` en unités SI ; réponses `status: "ok"` ou `status: "error"` avec codes métier (`UNSTABLE`, `INVALID_GEOMETRY`, `SINGULAR`, `INVALID_LOAD`, `MISSING_MATERIAL`, `INVALID_REQUEST`, `UNSUPPORTED_MODEL`, `INSUFFICIENT_SUPPORTS`). Le flux frontend actuel est : laboratoire → `SimulationApiClient.simulate()` → `POST /simulate` (contrat v1.0) → `mapSimulationResult` → visualisations. Le moteur est la source des valeurs numériques ; le tuteur explique ces valeurs sans les recalculer et ne cite que les ancres des fiches connues. Voir [docs/api.md](docs/api.md) pour le détail et un exemple de requête.

## 7. Documentation

- [Architecture et état d'implémentation](docs/architecture.md)
- [Contrat API et limites actuelles](docs/api.md)
- [Guide utilisateur / état du MVP](docs/user_guide.md)
- [Conventions scientifiques](docs/scientific/conventions.md)
- [Exercice optionnel P4-A2](docs/pedagogy/p4-a2-optional-exercise.md)
- [Contrat API v1.0](contracts/api.md) · [Schéma de simulation](contracts/simulation.schema.md)
- [Squelette backend et démarrage](backend/README.md)
- [Labs 1 à 5 intégrés](labs/README.md)
- [Bibliothèque scientifique](bibliotheque/README.md)
- [Rapport de mission Manus](docs/mission/MANUS_MISSION_REPORT.md)
- [Explorations de design](docs/design/stitch/README.md) · [Complétion design](docs/design/structuralab-completion/README.md)

## 8. Limites, responsabilités et prochaines étapes

- **Endpoints principaux** (`/health`, `/simulate`, `/tutor/ask`) : implémentés dans les deux serveurs (FastAPI et Node). Le moteur analytique Python (`scientific_engine/`) est la source de vérité ; le moteur Node doit rester en parité (tests des deux côtés). Toute modification de contrat exige une revue humaine et un schéma versionné.
- **Tuteur IA / RAG** : présent (routes Gemini avec rate-limit), mais le « RAG » reste limité aux **quatre fiches `NEEDS_REVIEW`** injectées au contexte du modèle — aucune indexation ni recherche sémantique n'est implémentée. Ces fiches devront être relues scientifiquement avant de constituer le corpus de 10–15 fiches visé par le MVP.
- **Profil apprenant** : mécanisme absent du dépôt ; l'exercice P4-A2 corrige localement sans mettre à jour de profil.
- **Labs** : prototypes isolés non unifiés (pas de navigation commune, d'API partagée ni de moteur unique). Le tuteur de lab1 exige une clé `GEMINI_API_KEY` côté serveur, jamais commitée.
- **Revues documentaires** : les PR de contrat et de conventions restent à finaliser (voir `docs/architecture.md`).

Prochaines étapes de livraison : (1) relier le frontend déployé à un backend réel et tester le parcours complet de bout en bout ; (2) faire relire les fiches scientifiques, puis étendre le corpus du tuteur ; (3) décider du mécanisme de profil apprenant avant d'étendre l'exercice ; (4) vérifier les droits de redistribution des entrées de bibliothèque signalées dans la PR #6 (une licence libre affichée ne vaut pas vérification individuelle). Les contributions se font par branches dédiées et pull requests — pas de fusion directe dans `main`.

**Déploiement statique (Vercel).** Le fichier `vercel.json` à la racine configure un déploiement **statique** du frontend (`frontend/dist`) avec réécriture SPA vers `index.html`. Les routes API (`/simulate`, `/tutor/ask`, `/api/tutor`) ne sont **pas** servies par ce déploiement : elles exigent l'un des deux serveurs (FastAPI ou Node racine) déployé séparément. Ne pas présenter le site statique comme un déploiement full-stack fonctionnel.
