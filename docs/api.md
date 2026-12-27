# API StructuraLab — contrat cible et état d’implémentation

**Statut :** documentation de travail fondée sur `contracts/api.md` et `contracts/simulation.schema.md` tels qu’observés le 27 décembre 2026. Les deux documents marquent leur contrat v0.1 comme provisoire/à confirmer. Les responsables humain, technique et scientifique doivent le valider avant de le traiter comme norme stable.

> **Important :** les routes ci-dessous sont décrites dans le contrat, mais aucun serveur/API backend n’existe actuellement dans l’arbre du dépôt. Les exemples décrivent la forme attendue et ne sont pas des appels testés à un service actif.

## Routes prévues

| Méthode | Route | Rôle prévu | État dans le dépôt |
|---|---|---|---|
| `GET` | `/health` | Vérifier que le serveur répond ; réponse `{ "status": "ok" }` | Non implémentée |
| `POST` | `/simulate` | Valider une requête de poutre et renvoyer le résultat du moteur | Non implémentée côté HTTP ; un solveur Python interne existe |
| `POST` | `/tutor/ask` | Recevoir une question et un `SimulationResult` pour produire une explication/citations | Non implémentée ; aucun service de tuteur/RAG identifié |

## Simulation

Le format normatif proposé est détaillé dans `contracts/simulation.schema.md`. Résumé :

- Une requête contient `schema_version: "1.0"`, `model`, et une liste `loads`.
- Le modèle de poutre inclut `type`, `support_configuration`, `geometry.length`, `material.young_modulus` et `section.second_moment_of_area`.
- Les grandeurs sont des objets `{ "value": nombre, "unit": chaîne }`, en SI (`m`, `Pa`, `m^4`, `N`, `N/m`).
- Le type de modèle pris en charge par le contrat est `beam_2d_euler_bernoulli`; les configurations d’appui prévues sont `simply_supported` et `cantilever`.
- Les charges sont `point_force` ou `uniformly_distributed_load`, avec position(s) et unités adaptées.

La structure de réponse de succès contient `status`, `simulation_id`, `model`, `units`, `reactions`, `diagrams`, `extrema`, `validation`, `warnings` et `solver`, selon le schéma. Une erreur métier est représentée par `status: "error"` et `error.code`/`error.message`, sans valeurs de résultats partiels.

Exemples de codes métier listés dans le contrat : `UNSTABLE`, `INSUFFICIENT_SUPPORTS`, `INVALID_GEOMETRY`, `SINGULAR`, `INVALID_LOAD`, `MISSING_MATERIAL`, `INVALID_REQUEST`, `UNSUPPORTED_MODEL`. Les quatre premiers sont des refus explicitement exigés par les directives de mission ; leur implémentation API n’est pas encore vérifiée.

## Comportement HTTP prévu

D’après `contracts/api.md` :

- `200` : résultat de calcul ou erreur scientifique/métier dans l’enveloppe `SimulationResult`.
- `400` : corps JSON illisible.
- `422` : structure non conforme, avec `INVALID_REQUEST`.
- `500` : erreur interne imprévue, pas une erreur de modèle.
- Pour `/tutor/ask`, `503` est prévu si le fournisseur de modèle est indisponible ou expire ; longueur maximale de question proposée : 2 000 caractères.

Ce comportement est une spécification, pas une preuve qu’il est déjà servi.

## Exemple de requête conforme à la forme actuelle proposée

Cet exemple illustre uniquement la structure du contrat (poutre simplement appuyée, force ponctuelle au milieu). Il ne constitue pas un résultat calculé :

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

## Écart d’interface à arbitrer avant intégration

La mission frontend demande des appuis manipulables individuellement (`pin`, `roller`, `fixed`), alors que le schéma présent expose seulement une configuration `simply_supported`/`cantilever`, sans liste d’appuis ni positions. Il faut décider avec les responsables si le contrat est élargi/clarifié, ou si le MVP limite l’éditeur aux deux configurations codées. Ne pas envoyer un objet `supports` non spécifié, ni traduire silencieusement des cas arbitraires.

Les exigences de haut niveau formulées dans la mission (objet `beam` compact avec longueur, E et I) diffèrent aussi du schéma détaillé versionné présent dans le dépôt. Toute génération de types partagés ou mapping frontend doit attendre une validation de contrat.

## Usage direct du moteur existant

Un solveur Python est disponible sous `scientific_engine/analytical/beam_solver.py` avec une fonction `solve(request)`. Cette fonction n’est pas une route HTTP et ne remplace pas l’API. Son entrée/sortie suit la forme du schéma courant ; pour le périmètre réellement accepté, consulter son code et les tests `scientific_engine/tests/`. L’API doit être intégrée par le responsable des endpoints et testée séparément.
