# API StructuraLab — contrat cible et état d’implémentation

**Statut :** photographie au 28 décembre 2026 (mission Manus P1–P5). Les décisions MVP relatives au payload détaillé v1.0, aux unités SI, au signe, aux résultats et aux erreurs HTTP ont été approuvées par le responsable humain. Le P0 est corrigé, vérifié et fusionné (PR #19) ; les consoles sont stables sur les cas de référence. Les PR #11 et #12 restent ouvertes pour revue documentaire.

> **Important :** un squelette FastAPI et des modèles Pydantic v1.0 existent désormais dans `backend/` (P1-A5). Aucun endpoint métier n’est encore implémenté : les routes restent la responsabilité du responsable principal (OpenCode) et doivent être coordonnées avant toute modification. Le frontend (P2-A1/P2-A3/P2-A5) appelle déjà ce contrat via `frontend/src/services/api.ts` et affiche une erreur explicite tant que `/simulate` ne répond pas ; aucun résultat n’est fabriqué côté client. Les exemples ci-dessous décrivent la forme attendue et ne sont pas des appels testés à un service actif.

## Routes prévues

| Méthode | Route | Rôle prévu | État dans le dépôt |
|---|---|---|---|
| `GET` | `/health` | Vérifier que le serveur répond; réponse `{ "status": "ok" }` | Non implémentée; réservée à l’intégration coordonnée des endpoints |
| `POST` | `/simulate` | Valider une requête et appeler le moteur | Non implémentée côté HTTP; un solveur Python interne existe |
| `POST` | `/tutor/ask` | Recevoir une question et un `SimulationResult` pour produire une explication/citations | Non implémentée; aucun service tuteur/RAG identifié |

Les modèles Pydantic de `SimulationRequest` et de `SimulationResult` se trouvent dans `backend/app/models/simulation.py`. Ils valident la forme, les champs et les unités, mais ne remplacent ni la validation métier ni les tests HTTP. L’implémentation des routes reste du ressort du responsable principal des endpoints.

## Simulation

Le format v1.0 est décrit dans `contracts/simulation.schema.md` et les décisions MVP sont détaillées dans la PR #11. Résumé :

- Une requête contient `schema_version: "1.0"`, `model` et une liste `loads`.
- Le modèle comprend `type`, `support_configuration`, `geometry.length`, `material.young_modulus` et `section.second_moment_of_area`.
- Les quantités sont des objets `{ "value": nombre, "unit": chaîne }`, en SI (`m`, `Pa`, `m^4`, `N`, `N/m`).
- Le modèle est `beam_2d_euler_bernoulli`; les configurations canoniques sont `simply_supported` et `cantilever`.
- Les charges sont `point_force` ou `uniformly_distributed_load`, avec les positions adaptées.

La réponse de succès contient `status`, `simulation_id`, `model`, `units`, `reactions`, `diagrams`, `extrema`, `validation`, `warnings` et `solver`, selon le schéma. Une erreur métier est représentée par `status: "error"` et `error.code`/`error.message`, sans résultat partiel.

Codes d’erreur du contrat : `UNSTABLE`, `INSUFFICIENT_SUPPORTS`, `INVALID_GEOMETRY`, `SINGULAR`, `INVALID_LOAD`, `MISSING_MATERIAL`, `INVALID_REQUEST` et `UNSUPPORTED_MODEL`. Leur traitement par HTTP n’est pas encore implémenté.

## Comportement HTTP prévu

Selon `contracts/api.md` :

- `200` : résultat de calcul ou erreur scientifique/métier dans l’enveloppe `SimulationResult`.
- `400` : corps JSON illisible.
- `422` : structure non conforme, avec `INVALID_REQUEST`.
- `500` : erreur interne imprévue, pas une erreur de modèle.
- Pour `/tutor/ask`, `503` est prévu si le fournisseur de modèle est indisponible ou expire; longueur maximale de question : 2 000 caractères.

Le comportement reste une spécification, pas une preuve qu’il est déjà servi. Les routes doivent convertir les erreurs de validation structurelle au format contractuel et ne pas laisser les valeurs physiques invalides être traitées par défaut comme une erreur de transport.

## Exemple de requête v1.0

Cet exemple illustre uniquement la structure contractuelle (poutre simplement appuyée, force ponctuelle au milieu); il ne constitue pas un résultat calculé :

```json
{
  "schema_version": "1.0",
  "model": {
    "type": "beam_2d_euler_bernoulli",
    "support_configuration": "simply_supported",
    "geometry": { "length": { "value": 6, "unit": "m" } },
    "material": { "young_modulus": { "value": 200000000000, "unit": "Pa" } },
    "section": { "second_moment_of_area": { "value": 0.00008, "unit": "m^4" } }
  },
  "loads": [
    {
      "id": "P1",
      "type": "point_force",
      "magnitude": { "value": 12000, "unit": "N" },
      "position": { "value": 3, "unit": "m" }
    }
  ]
}
```

## Appuis et interface

Les six choix approuvés limitent le MVP aux mappages canoniques suivants : `pin@0 + roller@L` vers `simply_supported`, et `fixed@0 + extrémité libre@L` vers `cantilever`. Le payload ne reçoit pas `pin`, `roller`, `fixed` ni une liste `supports[]`; les combinaisons arbitraires ne sont pas prises en charge par v1.0. Toute extension nécessitera une nouvelle décision et un schéma versionné.

## Usage direct du moteur

Le solveur Python se trouve dans `scientific_engine/analytical/beam_solver.py` et expose `solve(request)`. Ce n’est pas une route HTTP et cela ne remplace pas l’API. L’intégration par endpoint devra être coordonnée et testée séparément.
