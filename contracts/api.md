# StructuraLab — Contrat d'API (Phase 1)

**Fichier :** `contracts/api.md`
**Version documentaire :** 0.3 — décisions MVP validées par le responsable humain le 2026-12-27 ; le payload reste `schema_version: "1.0"`
**Références :** `docs/scientific/conventions.md` (unités, signes, hypothèses) ; `contracts/simulation.schema.md` (types `SimulationRequest`, `SimulationResult`, `Quantity`)

Les champs des types ne sont pas répétés ici : le schéma fait foi.

## 1. Décisions appliquées

| Sujet | Choix de ce document | État |
|---|---|---|
| Unités | SI interne : m, N, N·m, N/m, Pa, m^4, rad ; conversion explicite à l'affichage (conventions §2.2, schéma §1) | Validé pour le MVP le 2026-12-27 |
| Statuts et erreurs HTTP | `status: "ok" \| "error"` + `error.code`; erreur métier HTTP 200, JSON mal formé 400, structure invalide 422 | Validé pour le MVP le 2026-12-27 |
| Forme requête/résultat | `SimulationRequest` v1.0 actuel et réponse détaillée `reactions`/`diagrams`/`extrema`/`validation` | Validé comme contrat canonique MVP le 2026-12-27 |
| Déplacement transversal | Symbole `v`, positif vers le bas | Validé pour le MVP le 2026-12-27 |
| Cas « P excentrée » | P2, hors références obligatoires (schéma §1 et §10) | Retenu pour v0.1 |
| Appuis | Le payload v1.0 garde `model.support_configuration`; correspondances UI canoniques décrites au §1.1 | Validé pour le MVP le 2026-12-27 ; support arbitraire non pris en charge |

Les états scientifiques sont représentés ainsi : `valid` et `numerical_warning` dans `validation.state` lorsque `status` vaut `ok` ; une entrée invalide ou un modèle non pris en charge produit `status: "error"` avec un code métier adapté ou `UNSUPPORTED_MODEL`. `invalid_input` est un diagnostic d’entrée, pas une valeur de `validation.state` dans une réponse en erreur.

### 1.1 Décisions de périmètre MVP validées

Le responsable humain a validé le 2026-12-27 les six choix suivants pour débloquer la suite :

1. Conserver le payload détaillé v1.0, sans basculer vers la forme compacte `beam`/`supports[]`.
2. Garder les unités SI dans les échanges moteur et effectuer explicitement les conversions d'affichage (par exemple N↔kN, Pa↔kPa) dans le client.
3. Garder `v` comme symbole du déplacement transversal, positif vers le bas.
4. Garder la réponse détaillée v1.0 (`reactions`, `diagrams`, `extrema`, `validation`, etc.).
5. Pour les seuls cas canoniques du MVP, mapper côté interface `pin` à `x=0` + `roller` à `x=L` vers `simply_supported`, et `fixed` à `x=0` avec extrémité libre `x=L` vers `cantilever`. Ne pas envoyer `pin`, `roller` ou `fixed` comme valeur de `support_configuration`; ne pas accepter de combinaisons arbitraires.
6. Garder les erreurs métier en HTTP 200 avec `status: "error"`, le JSON mal formé en 400, et la requête structurellement invalide en 422 avec `INVALID_REQUEST`.

Cette validation porte sur le contrat de données et les correspondances de l'interface, pas sur l'existence d'une API opérationnelle ni sur une revue indépendante de toutes les équations et tolérances.

### 1.2 Portée réelle des configurations d'appuis

Dans le payload `schema_version: "1.0"`, `model.support_configuration` désigne un cas complet de poutre : `simply_supported` ou `cantilever`. Ce champ n'accepte ni `pin`, ni `roller`, ni `fixed`. La présence de ces termes dans l'interface ne doit donc pas être sérialisée sous ce champ. Le seul mapping approuvé pour le MVP est celui des six décisions ci-dessus; les autres combinaisons ne sont pas prises en charge.

L'extension à un tableau d'appuis individuels `supports[]` demeure différée et non normative dans `contracts/simulation.schema.md` §10.1; elle n'est pas autorisée par le schéma v1.0.

## 2. Règles générales

- Corps de requête et de réponse en JSON (`application/json`). `NaN` et `Infinity` interdits.
- Aucun état serveur, aucune session : chaque requête porte tout ce qui est nécessaire.
- Une erreur métier/scientifique sur une requête structurellement valide renvoie **200** avec `status: "error"`.
- Un JSON syntaxiquement mal formé renvoie **400**. Un JSON lisible mais non conforme à la structure du contrat (champ inconnu, champ obligatoire absent, `schema_version` incorrect ou type invalide) renvoie **422** avec un `SimulationResult` d’erreur (`error.code = INVALID_REQUEST`) ; aucun résultat de calcul n’est retourné.
- Les contraintes physiques (`L <= 0`, `E <= 0`, `I <= 0` ou position de charge hors de `[0,L]`) sont contrôlées par la validation métier après validation structurelle et renvoient **200** avec `SimulationResult.status = "error"` et le code métier approprié.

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
| 400 | Corps illisible (JSON mal formé) |
| 422 | JSON lisible mais structure non conforme ; `SimulationResult` d’erreur avec `INVALID_REQUEST` |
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
| `INVALID_REQUEST` | Requête lisible mais structurellement non conforme (HTTP 422) |
| `UNSUPPORTED_MODEL` | Type de modèle non pris en charge (HTTP 200, `status: "error"`) |

Un seul code principal est renvoyé. Priorité de validation métier : (1) `INVALID_GEOMETRY` ; (2) `MISSING_MATERIAL` ; (3) `INVALID_LOAD` ; (4) `INSUFFICIENT_SUPPORTS` ; (5) `UNSTABLE` ; (6) `SINGULAR` ; (7) `UNSUPPORTED_MODEL`. Les erreurs de structure de `/simulate` sont traitées en amont par HTTP 422 / `INVALID_REQUEST` ; `/tutor/ask` utilise la même sémantique de code dans son enveloppe d’erreur API. Une géométrie invalide est signalée avant l’évaluation des charges dépendant de cette géométrie.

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
| 400 | Corps illisible (JSON mal formé) |
| 422 | `question` absente/trop longue ou `result` non conforme ; enveloppe d’erreur API avec `INVALID_REQUEST` |
| 503 | Service de modèle de langage indisponible ou délai fournisseur dépassé |
| 500 | Défaillance interne imprévue |

La longueur maximale de `question` est fixée à **2 000 caractères**. Chaque élément de `citations` est un identifiant stable au format `document_id#anchor` (ex. `beam_basics#bending_moment`) ; il doit référencer une fiche effectivement récupérée/utilisée. Une citation absente ou non vérifiable ne doit pas être inventée.

## 5. GET /health

| Élément | Valeur |
|---|---|
| Méthode et chemin | `GET /health` |
| Corps | aucun |
| Réponse | `{ "status": "ok" }` |
| Code HTTP | 200 |

Ce point vérifie que le serveur répond, pas la disponibilité du tuteur.
