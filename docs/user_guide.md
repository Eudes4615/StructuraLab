# Guide utilisateur — état actuel et parcours MVP

**État au 27 décembre 2026 :** le dépôt contient un moteur analytique Python, un squelette FastAPI et des modèles Pydantic v1.0. Il ne fournit pas encore d’interface frontend ni d’endpoint métier accessible. Ce document distingue donc le parcours futur des commandes réellement utilisables aujourd’hui.

## Pour les étudiants

Il n’existe pas encore d’application à ouvrir, d’URL de démonstration ou de parcours de simulation utilisable depuis une interface. L’éditeur de poutres, les visualisations et le tuteur décrits ci-dessous restent à implémenter.

Le parcours visé pour le MVP est :

1. Choisir une poutre simplement appuyée ou une console.
2. Renseigner la longueur, le module d’Young `E` et le moment quadratique `I`, avec unités explicites.
3. Ajouter une force ponctuelle ou une charge uniformément répartie dans le domaine pris en charge.
4. Lancer une simulation et consulter les erreurs, le cas échéant.
5. Pour une réponse valide, interpréter les réactions, l’effort tranchant, le moment fléchissant et la déformée.
6. Tenir compte des contrôles et avertissements scientifiques avant d’interpréter les valeurs.
7. À terme, interroger un tuteur qui expliquera uniquement les résultats effectivement calculés, sans recalculer ni inventer de valeurs.

Ce parcours est une cible, pas une fonction actuellement disponible.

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
python -m pytest -q backend/tests scientific_engine/tests
```

Les tests backend couvrent les modèles Pydantic, pas l’intégration HTTP. La suite scientifique teste le moteur analytique dans son périmètre; elle ne certifie ni un solveur général ni l’acceptation finale des tolérances. Les derniers résultats et leur date doivent être vérifiés dans le rapport de synchronisation, et non déduits de ce guide.

## Résumé du contrat prévu

Le contrat de simulation v1.0 utilise des unités SI aux échanges et distingue une réponse `status: "ok"` d’une réponse `status: "error"`. Les choix MVP documentés incluent les configurations canoniques `simply_supported` et `cantilever`; l’interface future pourra les représenter par `pin@0 + roller@L` et `fixed@0 + extrémité libre@L`, respectivement. Le payload v1.0 ne reçoit pas une liste arbitraire `supports[]`.

En cas d’erreur, l’interface future ne doit afficher aucun résultat de calcul et ne doit jamais réutiliser les résultats de la simulation précédente. Une réponse `numerical_warning` devra rester présentée avec son avertissement. Les tolérances et certains contrôles scientifiques demeurent en attente de revue; un statut de transport réussi ne vaut pas validation scientifique.

Pour les formats précis, les codes d’erreur et les règles de transport, consulter le [contrat API](../contracts/api.md), le [schéma de simulation](../contracts/simulation.schema.md) et la [documentation API de l’implémentation](api.md).

## Limites et état de validation

Le modèle scientifique de référence est Euler–Bernoulli, linéaire, statique, à petites déformations, avec `E` et `I` constants et poids propre exclu. Les charges ascendantes et les couples ponctuels sont hors périmètre initial. Les limites exactes du solveur figurent dans le code et les tests de `scientific_engine/`.

La convention de signe et les cas analytiques de référence ont été approuvés. L’étude des tolérances reste provisoire et nécessite une revue; les PR #11 et #12 relatives au contrat et aux conventions sont encore ouvertes. Aucune confirmation humaine de stabilité du P0 n’est consignée ici. L’exercice optionnel reste suspendu tant que cette confirmation explicite n’est pas donnée.

## Documentation développeur

- [README du dépôt](../README.md) — installation, commandes et état général.
- [Guide du squelette backend](../backend/README.md) — lancement, modèles et limites des routes.
- [Architecture](architecture.md) — composants présents et responsabilités restantes.
- [API](api.md) — distinction entre contrat cible et endpoints réellement exposés.
