# StructuraLab
Plateforme de laboratoire scientifique interactif associant simulation, visualisation, expérimentation et apprentissage adaptatif. Le premier domaine visé est la mécanique des structures (poutres 2D Euler–Bernoulli). La vision complète et le MVP sont distincts : le dépôt ne doit pas laisser entendre que toutes les fonctions de la feuille de route sont déjà disponibles.

> **État du dépôt (27 décembre 2026).** Le moteur analytique Python et sa suite de tests sont présents. Les contrats API et conventions scientifiques sont des propositions v0.1 en attente de validation. Aucun backend FastAPI, frontend, service API, tuteur IA, ni manifeste de dépendances n’est actuellement présent dans ce dépôt. Les commandes de démarrage de ces applications ne sont donc pas encore disponibles.

## Contenu actuel

- `scientific_engine/analytical/` : solveur analytique pour les cas de référence documentés.
- `scientific_engine/tests/` : tests du solveur, écrits avec pytest.
- `scientific_engine/validation/` : cas de validation de référence.
- `docs/scientific/conventions.md` : conventions scientifiques proposées, non encore validées.
- `contracts/` : contrat API et schéma de simulation v0.1, à confirmer.
- `bibliotheque/` : catalogue et ressources documentaires; la présence d’un document ne signifie pas qu’il a été transformé en fiche RAG ou validé pour un usage pédagogique précis.

## Développement et tests disponibles

Le dépôt ne contient pas encore de `pyproject.toml`, fichier de dépendances, configuration frontend ou commande de lancement unifiée. Le solveur est du Python et les tests existants nécessitent pytest. Pour préparer un environnement isolé de test :

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install pytest
python -m pytest scientific_engine/tests -q
```

La dépendance pytest n’est pas encore épinglée dans un manifeste du projet. Il faut donc enregistrer une version reproductible avant d’utiliser cette procédure comme configuration CI officielle. Le résultat contenu dans `scientific_engine/tests/execution_report.md` est un rapport antérieur, exécuté dans un autre environnement ; il ne prouve pas que les tests passent dans votre environnement actuel.

## Documentation

- [Architecture et état d’implémentation](docs/architecture.md)
- [Contrat API et limites actuelles](docs/api.md)
- [Guide utilisateur / état du MVP](docs/user_guide.md)
- [Conventions scientifiques](docs/scientific/conventions.md)
- [Contrat API existant](contracts/api.md)
- [Schéma de simulation](contracts/simulation.schema.md)

## Prochaines étapes de livraison

1. Faire confirmer les conventions scientifiques et le contrat v0.1 par les responsables humain, scientifique et technique.
2. Coordonner avec le responsable des endpoints avant d’ajouter les modèles/routes FastAPI.
3. Établir les manifestes backend/frontend, puis implémenter et tester les parcours API et interface selon les contrats validés.
4. Documenter les commandes de lancement et de déploiement seulement après leur mise en place et leur vérification.
