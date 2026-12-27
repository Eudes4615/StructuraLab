# StructuraLab

Plateforme de laboratoire scientifique interactif associant simulation, visualisation, expérimentation et apprentissage adaptatif. Le premier domaine visé est la mécanique des structures (poutres 2D Euler–Bernoulli). La vision complète et le MVP sont distincts : le dépôt ne doit pas laisser entendre que toutes les fonctions de la feuille de route sont déjà disponibles.

> **État du dépôt (27 décembre 2026).** Le moteur analytique Python et sa suite de tests sont présents. Un squelette FastAPI, des modèles Pydantic v1.0 et des dépendances backend sont maintenant présents; les routes métier ne sont pas encore implémentées. Les décisions MVP du contrat ont été approuvées, tandis que la revue scientifique des tolérances reste en attente. Le frontend et le tuteur IA ne sont pas présents.

## Contenu actuel

- `scientific_engine/analytical/` : solveur analytique pour les cas de référence documentés.
- `scientific_engine/tests/` : tests du solveur, écrits avec pytest.
- `scientific_engine/validation/` : cas de validation de référence.
- `backend/app/` : squelette FastAPI et modèles Pydantic; routes métier différées.
- `docs/scientific/conventions.md` : conventions scientifiques documentées; les tolérances restent provisoires.
- `contracts/` : contrat API et schéma de simulation v1.0; les décisions MVP sont consignées dans la PR #11 encore ouverte.
- `bibliotheque/` : catalogue et ressources documentaires; la présence d’un document ne signifie pas qu’il a été transformé en fiche RAG ou validé pour un usage pédagogique précis.

## Développement et tests disponibles

Le dépôt ne contient pas encore de `pyproject.toml`, de configuration frontend ou de commande de lancement unifiée. Les dépendances backend d’exécution et de test sont déclarées dans `backend/requirements.txt` et `backend/requirements-dev.txt`.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements-dev.txt
python -m pytest -q backend/tests scientific_engine/tests
uvicorn backend.app.main:app --reload
```

Uvicorn démarre uniquement le squelette : `/health`, `/simulate` et `/tutor/ask` ne sont pas encore exposées. Les dépendances sont bornées mais pas verrouillées à des versions exactes. Le rapport `scientific_engine/tests/execution_report.md` est historique et ne prouve pas un passage actuel des tests.

## Documentation

- [Architecture et état d’implémentation](docs/architecture.md)
- [Contrat API et limites actuelles](docs/api.md)
- [Guide utilisateur / état du MVP](docs/user_guide.md)
- [Conventions scientifiques](docs/scientific/conventions.md)
- [Contrat API existant](contracts/api.md)
- [Schéma de simulation](contracts/simulation.schema.md)
- [Squelette backend et démarrage](backend/README.md)

## Prochaines étapes de livraison

1. Obtenir la revue humaine des PR #11 et #12 et résoudre leur chevauchement dans `docs/scientific/conventions.md`.
2. Coordonner avec le responsable des endpoints avant d’ajouter `/health`, `/simulate` ou `/tutor/ask`.
3. Établir la configuration frontend, puis implémenter et tester les parcours API et interface selon les contrats validés.
4. Compléter la documentation de démarrage et de déploiement lorsque les services correspondants sont effectivement disponibles.
