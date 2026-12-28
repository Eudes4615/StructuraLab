# Guide utilisateur — état actuel et parcours MVP

**État au 28 décembre 2026 :** le dépôt contient le moteur analytique corrigé (P0 stable, PR #19), un squelette FastAPI avec modèles Pydantic v1.0, et un frontend React intégré (laboratoire P2-A1, visualisations P2-A3, client API P2-A5, exercice optionnel P4-A2). Les endpoints métier (`/health`, `/simulate`, `/tutor/ask`) ne sont pas encore implémentés côté backend : ils restent la responsabilité du responsable principal. Ce document distingue le parcours réellement utilisable aujourd’hui du parcours cible.

## Pour les étudiants

L’application frontend existe et se lance en développement (voir ci-dessous). Le parcours est :

1. Choisir une configuration d’appuis canonique : poutre simplement appuyée (`pin + roller`) ou console (`fixed + extrémité libre`). Le contrat v1.0 ne transporte pas d’appuis individuels arbitraires.
2. Renseigner la longueur `L` (m), le module d’Young `E` (Pa) et le moment quadratique `I` (m^4), avec unités explicites.
3. Ajouter une force ponctuelle ou une charge uniformément répartie (ajout/suppression possibles ; signes positifs = charges descendantes), dans les bornes `[0, L]`.
4. Lancer la simulation. L’interface appelle `POST /simulate` selon le contrat v1.0.
5. Si le backend répond avec un résultat valide, consulter les diagrammes d’effort tranchant V(x), de moment fléchissant M(x) et la déformée (amplifiée, comparée à la géométrie initiale, avec facteur d’amplification réglable).
6. Si le moteur refuse le modèle (erreur métier) ou si le backend est indisponible, un message explicite s’affiche et **aucun diagramme n’est présenté** — ni résultat précédent réutilisé, ni valeur inventée.
7. L’exercice optionnel à trous (section dédiée) permet de vérifier les quatre cas de référence SS-01, SS-02, C-01, C-02 avec correction automatique (tolérance relative 1e-6). Aucun profil apprenant n’est mis à jour : ce mécanisme n’existe pas encore.

Le tuteur IA/RAG reste à venir : aucune explication automatique n’est disponible aujourd’hui.

## Lancer le frontend

```bash
cd frontend
pnpm install --frozen-lockfile
pnpm dev         # http://localhost:5173 par défaut
pnpm test        # 29 tests Vitest
pnpm typecheck
pnpm build
```

Sans backend exposant `/simulate`, le bouton de simulation affichera une erreur réseau/HTTP explicite. C’est le comportement attendu tant que l’endpoint n’est pas livré par le responsable principal.

## Pour lancer le squelette backend

Depuis la racine du dépôt, avec Python 3.12 :

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements-dev.txt
uvicorn backend.app.main:app --reload
```

Le serveur expose la documentation technique FastAPI (`/docs`, `/redoc`, `/openapi.json`). Il n’expose pas les routes StructuraLab `/health`, `/simulate` ou `/tutor/ask`. Le lancement du squelette ne permet donc pas d’effectuer une simulation HTTP.

Pour exécuter les tests présents :

```bash
PYTHONPATH=. python -m pytest -q backend/tests scientific_engine/tests
pnpm --prefix frontend test
```

Résultats vérifiés le 28 décembre 2026 : backend+moteur **49 tests passés** ; frontend **29/29 tests**, typecheck propre, build OK. Les tests backend couvrent les modèles Pydantic, pas l’intégration HTTP. La suite scientifique teste le moteur analytique dans son périmètre ; elle ne certifie ni un solveur général ni l’acceptation finale des tolérances.

## Résumé du contrat

Le contrat de simulation v1.0 utilise des unités SI aux échanges et distingue une réponse `status: "ok"` d’une réponse `status: "error"`. Les configurations canoniques sont `simply_supported` (`pin@0 + roller@L`) et `cantilever` (`fixed@0 + extrémité libre@L`) ; le payload v1.0 ne reçoit pas une liste arbitraire `supports[]`.

En cas d’erreur métier, l’interface n’affiche aucun résultat de calcul et ne réutilise jamais les résultats de la simulation précédente. Une réponse `numerical_warning` reste présentée avec son avertissement. Un statut de transport réussi ne vaut pas validation scientifique.

Pour les formats précis, les codes d’erreur et les règles de transport, consulter le [contrat API](../contracts/api.md), le [schéma de simulation](../contracts/simulation.schema.md) et la [documentation API de l’implémentation](api.md).

## Limites et état de validation

Le modèle scientifique de référence est Euler–Bernoulli, linéaire, statique, à petites déformations, avec `E` et `I` constants et poids propre exclu. Les charges ascendantes et les couples ponctuels sont hors périmètre initial. Les limites exactes du solveur figurent dans le code et les tests de `scientific_engine/`.

Le P0 est corrigé et fusionné (PR #19) : les consoles respectent leurs conditions aux limites (balayage d’échelles 448/448 `valid`). L’exercice optionnel P4-A2 est donc débloqué et livré en version interactive, sans profil apprenant. Les fiches scientifiques restent en statut `NEEDS_REVIEW` tant qu’une relecture humaine n’a pas validé leur contenu et leurs conventions de signe. Les PR #11/#12 (contrat/conventions) restent ouvertes.

## Documentation développeur

- [README du dépôt](../README.md) — installation, commandes et état général.
- [Guide du squelette backend](../backend/README.md) — lancement, modèles et limites des routes.
- [Architecture](architecture.md) — composants présents et responsabilités restantes.
- [API](api.md) — distinction entre contrat cible et endpoints réellement exposés.
- [Rapport de mission Manus](mission/MANUS_MISSION_REPORT.md) — phases P1–P5, dépendances et limites.
