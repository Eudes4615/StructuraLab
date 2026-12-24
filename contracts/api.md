# StructuraLab — Contrat d'API (Phase 1)

**Fichier :** `contracts/api.md`  
**Version :** 0.1 — brouillon, en attente de relecture croisée  
**Références :** `docs/scientific/conventions.md` (unités, signes, hypothèses) ; `contracts/simulation.schema.md` (types `SimulationRequest`, `SimulationResult`, `Quantity`)

Les champs des types ne sont pas répétés ici : le schéma fait foi.

## 1. Décisions appliquées

| Sujet | Choix de ce document | État |
|---|---|---|
| Unités | SI de base : m, N, N·m, N/m, Pa, m^4, rad (conventions §2.2, schéma §1) | Retenu pour v0.1 |
| Statuts | `status: "ok" \| "error"` + `error.code` ; `valid` / `numerical_warning` dans `validation.state` (schéma §1 et §4) | Retenu pour v0.1 |
| Cas « P excentrée » | P2, hors références obligatoires (schéma §1 et §10) | Retenu pour v0.1 |

Les états `invalid_input` et `unsupported_model` (conventions §8) n'ont pas de place dans le schéma v0.1 : `validation` est absent d'une réponse en erreur. [À TRANCHER] : correspondance avec `error.code`, en particulier pour un modèle non pris en charge.

## 2. Règles générales

- Corps de requête et de réponse en JSON (`application/json`). `NaN` et `Infinity` interdits.
- Aucun état serveur, aucune session : chaque requête porte tout ce qui est nécessaire.
- Une erreur de modèle renvoie **200** avec `status: "error"`, **jamais 500**. Cela vaut aussi pour une requête JSON bien formée rejetée par la validation du schéma.
- Avec FastAPI, la réponse 422 par défaut doit donc être interceptée sur `/simulate` et convertie en `SimulationResult` d'erreur.

## 3. POST /simulate

| Élément | Valeur |
|---|---|
| Méthode et chemin | `POST /simulate` |
| Corps | `SimulationRequest` |
| Réponse | `SimulationResult` |

| Code HTTP | Cas |
|---|---|
| 200 | Calcul réussi (`status: "ok"`) |
| 200 | Erreur de modèle ou de données (`status: "error"`) |
| 400 | Corps illisible (JSON mal formé) [À TRANCHER] |
| 500 | Défaillance interne imprévue (défaut logiciel), jamais une erreur de modèle |

Si `status` vaut `error`, la réponse ne contient aucun résultat : ni `reactions`, ni `diagrams`, ni `extrema` (ni `model`, `units`, `validation`, `warnings`, `solver`). `simulation_id` reste obligatoire : le serveur le génère s'il est absent ou inexploitable.

### 3.1 Codes d'erreur

| `error.code` | Signification (schéma §5) |
|---|---|
| `UNSTABLE` | Les appuis ne garantissent pas la stabilité statique |
| `INSUFFICIENT_SUPPORTS` | Appuis insuffisants pour le modèle |
| `INVALID_GEOMETRY` | Géométrie incohérente ou hors domaine |
| `SINGULAR` | Système d'équations singulier |
| `INVALID_LOAD` | Charge mal définie ou incompatible |
| `MISSING_MATERIAL` | Propriété matérielle requise absente |

Un seul code principal par réponse. [À TRANCHER] : ordre de priorité lorsqu'il y a plusieurs erreurs ; code à renvoyer pour un champ inconnu ou un `schema_version` incorrect (aucun des six codes ne convient clairement).

## 4. POST /tutor/ask

| Élément | Valeur |
|---|---|
| Méthode et chemin | `POST /tutor/ask` |
| Corps | `{ "question": string, "result": SimulationResult }` |
| Réponse | `{ "answer": string, "citations": string[] }` |

- Le tuteur reçoit le `SimulationResult` dans le corps : pas d'état serveur, pas de session.
- Le tuteur **ne recalcule jamais** les valeurs : il lit celles du `SimulationResult`. Une valeur absente est déclarée absente.
- Si `result.status` vaut `error`, le tuteur peut expliquer l'erreur, sans produire de résultat numérique.
- Le `result` vient du client : le serveur le valide contre le schéma avant usage. La validation de structure ne prouve pas qu'il provient du moteur.

| Code HTTP | Cas |
|---|---|
| 200 | Réponse produite |
| 400 | Corps illisible, `question` absente ou `result` non conforme [À TRANCHER : 400 ou 422] |
| 503 | Service de modèle de langage indisponible [À TRANCHER] |
| 500 | Défaillance interne imprévue |

[À TRANCHER] : format d'une citation (nom de fiche, ancre, URL) et longueur maximale de `question`.

## 5. GET /health

| Élément | Valeur |
|---|---|
| Méthode et chemin | `GET /health` |
| Corps | aucun |
| Réponse | `{ "status": "ok" }` |
| Code HTTP | 200 |

Ce point vérifie que le serveur répond, pas la disponibilité du tuteur.
