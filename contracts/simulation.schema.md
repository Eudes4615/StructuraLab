# StructuraLab — Contrat de données de simulation

**Fichier :** `contracts/simulation.schema.md`  
**Version :** 0.1 — Phase 1  
**Statut :** base v1.0 et six décisions de périmètre MVP approuvées par le responsable humain le 2026-12-27 ; revue scientifique/technique détaillée et implémentation API restent à vérifier
**Référence scientifique :** `docs/scientific/conventions.md`  
**Format de schéma :** JSON Schema Draft 2020-12

---

## 1. Objet et décisions d'alignement

Ce document définit les données échangées entre l'interface, l'API et le moteur de simulation pour le périmètre initial des poutres Euler–Bernoulli.

Les décisions ci-dessous décrivent la base de contrat v1.0 retenue pour le MVP à la suite de la validation humaine du 2026-12-27. Cette validation n'approuve pas l'extension v2.0 `supports[]`, ne prouve pas l'existence d'un endpoint et ne remplace pas la vérification des conventions scientifiques détaillées.

| Décision / élément | Choix du contrat v1.0 MVP | Justification / portée |
|---|---|---|
| Unités | SI exclusivement dans le contrat moteur : m, N, N·m, N/m, Pa, m⁴, rad | Validé pour le MVP ; les conversions d'affichage sont explicites côté client. |
| Forme API et résultat | Requête v1.0 détaillée; réponse détaillée avec `diagrams`, `extrema` et `validation` | Validé comme forme canonique du MVP le 2026-12-27. |
| Déplacement | `v` positif vers le bas | Validé pour le MVP le 2026-12-27; les autres conventions de signe restent à vérifier scientifiquement. |
| Statuts et erreurs HTTP | Enveloppe `status: "ok"\|"error"`; métier 200, JSON mal formé 400, structure invalide 422 | Validé pour le MVP le 2026-12-27; codes métier détaillés au §5. |
| Cinquième cas « P excentrée » | P2 : hors des cas de référence obligatoires de la v0.1 | Les charges ponctuelles peuvent déjà être positionnées à une abscisse quelconque dans le modèle si le solveur le prend en charge. Le benchmark dédié « P excentrée » ne devient pas un critère P0 tant qu'il n'est pas validé. |
| Appuis | Le payload v1.0 conserve `simply_supported` et `cantilever`; mapping UI canonique : pin+roller aux extrémités ou fixed à gauche et extrémité droite libre | Validé pour les cas canoniques du MVP; aucun appui ou assemblage arbitraire n'est accepté par le schéma v1.0. |

**Décision enregistrée :** les six choix communiqués au responsable humain (forme v1.0, unités SI moteur, symbole `v`, forme détaillée du résultat, mapping canonique des appuis, sémantique HTTP des erreurs) ont été validés le 2026-12-27. Le payload normatif demeure `schema_version: "1.0"`.

Les conventions détaillées, tolérances et validations de bout en bout nécessitent encore des preuves et revues appropriées. La proposition d'extension du §10.1 reste différée et non approuvée; elle n'est pas valide dans `schema_version: "1.0"`.

### 1.1 Principes de sérialisation

- Les nombres JSON sont des nombres finis ; `NaN`, `Infinity` et `-Infinity` sont interdits.
- Les valeurs numériques sont exprimées en SI. Les champs de quantité portent néanmoins un champ `unit` explicite afin d'éviter toute interprétation implicite.
- Les identifiants sont des chaînes opaques, non utilisées comme valeurs physiques.
- Les positions sont mesurées depuis l'extrémité gauche, suivant l'axe global `x`.
- Le déplacement transversal `v` est positif vers le bas ; les charges descendantes sont positives et les réactions ascendantes sont positives.
- Les propriétés `E` et `I` sont constantes sur toute la poutre dans cette version.
- Le poids propre n'est pas ajouté automatiquement.
- Les propriétés et unités ne doivent jamais être devinées par le moteur.

---

## 2. SimulationRequest

### 2.1 Structure et champs

| Champ | Obligatoire | Type | Règle |
|---|---:|---|---|
| `schema_version` | Oui | string | Version du contrat, actuellement `1.0`. |
| `simulation_id` | Non | string | Identifiant fourni par le client ; longueur 1–128. |
| `model` | Oui | object | Modèle de poutre pris en charge. |
| `model.type` | Oui | string | Identifiant de modèle ; `beam_2d_euler_bernoulli` est pris en charge en v0.1, les autres identifiants lisibles renvoient `UNSUPPORTED_MODEL`. |
| `model.support_configuration` | Oui | string | `simply_supported` ou `cantilever`. |
| `model.geometry` | Oui | object | Géométrie de la poutre. |
| `model.geometry.length` | Oui | Quantity[m] | Longueur strictement positive. |
| `model.material` | Oui | object | Propriétés élastiques du matériau. |
| `model.material.young_modulus` | Recommandé | Quantity[Pa] | Si absent : `MISSING_MATERIAL` ; si présent, sa valeur doit être strictement positive. |
| `model.section` | Oui | object | Propriétés de section. |
| `model.section.second_moment_of_area` | Oui | Quantity[m⁴] | Inertie quadratique strictement positive. |
| `loads` | Oui | array | Au moins une charge dans la v0.1. |
| `loads[].id` | Oui | string | Identifiant unique dans la requête. |
| `loads[].type` | Oui | string | `point_force` ou `uniformly_distributed_load`. |
| `loads[].magnitude` | Oui | Quantity[N] ou Quantity[N/m] | Signe positif vers le bas ; signe négatif vers le haut. |
| `loads[].position` | Conditionnel | Quantity[m] | Obligatoire pour `point_force`, dans [0,L]. |
| `loads[].start_position` | Conditionnel | Quantity[m] | Obligatoire pour la charge répartie, dans [0,L]. |
| `loads[].end_position` | Conditionnel | Quantity[m] | Obligatoire pour la charge répartie, avec start < end. |
| `solver` | Non | object | Paramètres numériques facultatifs. |
| `solver.method` | Non | string | `analytical` par défaut ; toute autre méthode doit être explicitement prise en charge. |
| `solver.sample_count` | Non | integer | Nombre de points de restitution, 2–10001 ; défaut proposé : 201. |
| `solver.relative_tolerance` | Non | number | Strictement positif ; défaut proposé : 1e-6 pour les comparaisons analytiques. |
| `metadata` | Non | object | Informations de provenance non utilisées dans le calcul. |
| `metadata.source` | Non | string | Origine de la requête, longueur maximale 128. |
| `metadata.client_version` | Non | string | Version du client appelant. |

**Quantity** est un objet `{ "value": number, "unit": string }`. Les unités autorisées sont imposées par grandeur ; aucune conversion implicite n'est effectuée dans le solveur.

### 2.2 Règles de validation de SimulationRequest

1. `schema_version` doit être exactement `1.0`.
2. `model.type` doit être `beam_2d_euler_bernoulli`.
3. `length.value > 0`, `young_modulus.value > 0` et `second_moment_of_area.value > 0).
4. Les unités doivent être exactement celles attendues : `m`, `Pa`, `m^4`, `N` et `N/m`.
5. Les positions et bornes de charges doivent appartenir à [0,L]. Pour une charge répartie, `start_position < end_position`.
6. Une force ponctuelle doit avoir `position` et ne doit pas avoir `start_position` ni `end_position`.
7. Une charge répartie doit avoir `start_position` et `end_position`, et ne doit pas avoir `position`.
8. Les identifiants de charges doivent être uniques.
9. Les valeurs de charge peuvent être positives ou négatives ; elles doivent être finies.
10. Dans v1.0, `model.support_configuration` accepte uniquement `simply_supported` et `cantilever`. Les valeurs `pin`, `roller` et `fixed`, seules ou dans un tableau, sont invalides pour ce schéma et ne sont pas reconnues par le solveur actuel.
11. Pour `simply_supported`, les conditions cinématiques et statiques sont celles du §5.1 de `docs/scientific/conventions.md`. Pour `cantilever`, celles du §5.2, avec prise en compte des actions terminales. Ces noms désignent des configurations complètes, pas des appuis individuels.
12. Les champs inconnus sont rejetés dans cette version (`additionalProperties: false`).

---

## 3. JSON Schema — SimulationRequest

Le schéma ci-dessous est normatif pour la structure des données. Les contraintes inter-champs (bornes relatives à L, unicité des identifiants, cohérence des propriétés conditionnelles) doivent être vérifiées par la validation métier en complément du JSON Schema.

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://structuralab.local/schemas/simulation-request-1.0.schema.json",
  "title": "SimulationRequest",
  "type": "object",
  "additionalProperties": false,
  "required": ["schema_version", "model", "loads"],
  "properties": {
    "schema_version": { "const": "1.0" },
    "simulation_id": { "type": "string", "minLength": 1, "maxLength": 128 },
    "model": {
      "type": "object",
      "additionalProperties": false,
      "required": ["type", "support_configuration", "geometry", "material", "section"],
      "properties": {
        "type": { "type": "string", "minLength": 1, "maxLength": 128 },
        "support_configuration": {
          "type": "string",
          "enum": ["simply_supported", "cantilever"]
        },
        "geometry": {
          "type": "object",
          "additionalProperties": false,
          "required": ["length"],
          "properties": {
            "length": { "$ref": "#/$defs/positiveLength" }
          }
        },
        "material": {
          "type": "object",
          "additionalProperties": false,
          "required": [],
          "properties": {
            "young_modulus": { "$ref": "#/$defs/youngModulus" }
          }
        },
        "section": {
          "type": "object",
          "additionalProperties": false,
          "required": ["second_moment_of_area"],
          "properties": {
            "second_moment_of_area": { "$ref": "#/$defs/secondMomentOfArea" }
          }
        }
      }
    },
    "loads": {
      "type": "array",
      "minItems": 1,
      "items": {
        "oneOf": [
          {
            "type": "object",
            "additionalProperties": false,
            "required": ["id", "type", "magnitude", "position"],
            "properties": {
              "id": { "type": "string", "minLength": 1, "maxLength": 64 },
              "type": { "const": "point_force" },
              "magnitude": { "$ref": "#/$defs/force" },
              "position": { "$ref": "#/$defs/length" }
            }
          },
          {
            "type": "object",
            "additionalProperties": false,
            "required": ["id", "type", "magnitude", "start_position", "end_position"],
            "properties": {
              "id": { "type": "string", "minLength": 1, "maxLength": 64 },
              "type": { "const": "uniformly_distributed_load" },
              "magnitude": { "$ref": "#/$defs/distributedLoad" },
              "start_position": { "$ref": "#/$defs/length" },
              "end_position": { "$ref": "#/$defs/length" }
            }
          }
        ]
      }
    },
    "solver": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "method": { "type": "string", "enum": ["analytical"] },
        "sample_count": { "type": "integer", "minimum": 2, "maximum": 10001, "default": 201 },
        "relative_tolerance": { "type": "number", "exclusiveMinimum": 0, "default": 1e-6 }
      }
    },
    "metadata": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "source": { "type": "string", "maxLength": 128 },
        "client_version": { "type": "string", "maxLength": 64 }
      }
    }
  },
  "$defs": {
    "quantity": {
      "type": "object",
      "additionalProperties": false,
      "required": ["value", "unit"],
      "properties": {
        "value": { "type": "number" },
        "unit": { "type": "string" }
      }
    },
    "length": {
      "allOf": [
        { "$ref": "#/$defs/quantity" },
        { "properties": { "unit": { "const": "m" }, "value": { "type": "number", "minimum": 0 } } }
      ]
    },
    "positiveLength": {
      "allOf": [
        { "$ref": "#/$defs/length" },
        { "properties": { "value": { "type": "number", "exclusiveMinimum": 0 } } }
      ]
    },
    "youngModulus": {
      "allOf": [
        { "$ref": "#/$defs/quantity" },
        { "properties": { "unit": { "const": "Pa" }, "value": { "type": "number", "exclusiveMinimum": 0 } } }
      ]
    },
    "secondMomentOfArea": {
      "allOf": [
        { "$ref": "#/$defs/quantity" },
        { "properties": { "unit": { "const": "m^4" }, "value": { "type": "number", "exclusiveMinimum": 0 } } }
      ]
    },
    "force": {
      "allOf": [
        { "$ref": "#/$defs/quantity" },
        { "properties": { "unit": { "const": "N" } } }
      ]
    },
    "distributedLoad": {
      "allOf": [
        { "$ref": "#/$defs/quantity" },
        { "properties": { "unit": { "const": "N/m" } } }
      ]
    }
  }
}
```

---

## 4. SimulationResult

### 4.1 Enveloppe de résultat

Le résultat est une union discriminée par `status` :

- `status = "ok"` : les données de résultat sont présentes et validées au niveau déclaré.
- `status = "error"` : un objet `error` est présent ; **aucun résultat de calcul n'est fourni**.

La règle est stricte : **`status="error"` n'affiche jamais de résultats**. Le client ne doit afficher ni réactions, ni diagrammes, ni déformée, ni valeurs maximales provenant d'une réponse en erreur. Il peut afficher le code, le message et les détails de l'erreur.

### 4.2 Champs d'une réponse réussie

| Champ | Obligatoire | Type | Description |
|---|---:|---|---|
| `schema_version` | Oui | string | Version du contrat, `1.0`. |
| `simulation_id` | Oui | string | Identifiant de simulation ; reprend celui de la requête ou est généré par le serveur. |
| `status` | Oui | string | Constante `ok`. |
| `model` | Oui | object | Type de modèle et hypothèses utilisées. |
| `model.type` | Oui | string | Type de modèle calculé. |
| `model.assumptions` | Oui | string[] | Hypothèses effectives. |
| `units` | Oui | object | Unités de restitution. |
| `reactions` | Oui | array | Réactions calculées, avec position, composante, valeur et unité. |
| `diagrams` | Oui | object | Échantillons des fonctions V, M et v. |
| `diagrams.shear_force` | Oui | array | Points `x`, `value`, `unit`; aux discontinuités, valeurs gauche/droite explicites. |
| `diagrams.bending_moment` | Oui | array | Points `x`, `value`, `unit`. |
| `diagrams.deflection` | Oui | array | Points `x`, `value`, `unit`. |
| `extrema` | Oui | object | Maxima en valeur absolue et positions associées. |
| `validation` | Oui | object | Contrôles et état de validation. |
| `validation.state` | Oui | string | `valid`, `invalid_input`, `unsupported_model` ou `numerical_warning`, selon §8 du document scientifique. Pour une réponse `ok`, normalement `valid` ou `numerical_warning`. |
| `validation.checks` | Oui | array | Contrôles réalisés avec résultat et erreur mesurée si disponible. |
| `warnings` | Oui | array | Tableau vide si aucun avertissement. |
| `solver` | Oui | object | Méthode et version du solveur. |
| `solver.method` | Oui | string | Méthode effectivement utilisée. |
| `solver.version` | Oui | string | Version identifiable du moteur. |

### 4.3 Champs d'une réponse en erreur

| Champ | Obligatoire | Type | Description |
|---|---:|---|---|
| `schema_version` | Oui | string | `1.0`. |
| `simulation_id` | Oui | string | Identifiant de corrélation. |
| `status` | Oui | string | Constante `error`. |
| `error.code` | Oui | string | Un des codes du §5. |
| `error.message` | Oui | string | Message lisible, sans dépendance à la langue pour le code. |
| `error.details` | Non | object | Détails structurés : champ concerné, valeur reçue, contrainte, diagnostic. |

Une réponse en erreur ne doit contenir aucun des champs `model`, `units`, `reactions`, `diagrams`, `extrema`, `validation`, `warnings` ou `solver`. En particulier, il est interdit de renvoyer des résultats partiels sous un statut `error`.

---

## 5. Codes d'erreur

| Code | Signification | Déclenchement typique |
|---|---|---|
| `UNSTABLE` | Le système de supports ne garantit pas la stabilité statique du modèle. | Degrés de liberté rigides non bloqués ou configuration instable. |
| `INSUFFICIENT_SUPPORTS` | Les appuis fournis ne suffisent pas à définir les réactions et conditions aux limites requises. | Appui manquant ou nombre/configuration d'appuis incompatible avec le type de poutre. |
| `INVALID_GEOMETRY` | La géométrie ou une propriété géométrique est incohérente ou hors du domaine pris en charge. | Longueur non positive, inertie de section non positive, intervalle de charge inversé. |
| `SINGULAR` | Le système d'équations à résoudre est singulier ou numériquement non inversible. | Matrice de rigidité singulière, mécanisme détecté par le solveur. |
| `INVALID_LOAD` | Une charge est mal définie ou incompatible avec le modèle. | Type inconnu, unité incompatible, valeur non finie, propriétés conditionnelles incohérentes. |
| `MISSING_MATERIAL` | Les propriétés matérielles nécessaires sont absentes. | Module d'Young manquant ou non fourni pour le modèle élastique. |
| `INVALID_REQUEST` | Requête JSON lisible mais structure/version du contrat non conforme. | Champ inconnu, champ obligatoire absent, mauvais type ou `schema_version` non pris en charge ; HTTP 422. |
| `UNSUPPORTED_MODEL` | Type de modèle lisible mais non implémenté. | `model.type` différent de `beam_2d_euler_bernoulli` ; HTTP 200 avec `status: error`. |

Règles :
- Un même cas ne doit pas produire plusieurs codes principaux. Le serveur renvoie le premier code déterminé selon une priorité documentée ; les détails additionnels peuvent être listés dans `error.details`.
- Une donnée de matériau présente mais non positive relève de la validation des propriétés (et doit être rejetée) ; `MISSING_MATERIAL` est réservé à l'absence d'une propriété requise.
- Priorité des erreurs métier : `INVALID_GEOMETRY`, `MISSING_MATERIAL`, `INVALID_LOAD`, `INSUFFICIENT_SUPPORTS`, `UNSTABLE`, `SINGULAR`, puis `UNSUPPORTED_MODEL`. Les erreurs structurelles sont interceptées avant cette séquence et renvoient HTTP 422 avec `INVALID_REQUEST`.
- Une erreur de géométrie doit être signalée comme `INVALID_GEOMETRY`, plutôt que masquée par un échec numérique ultérieur. Les valeurs `L <= 0`, `E <= 0` et `I <= 0` sont des erreurs métier.
- `UNSTABLE` décrit le diagnostic mécanique ; `SINGULAR` décrit le problème algébrique observé. Si le solveur détecte d'abord une matrice singulière sans diagnostic mécanique concluant, il renvoie `SINGULAR`.

---

## 6. JSON Schema — SimulationResult

Le schéma impose l'exclusion des résultats dans la branche `error`. Il garantit ainsi la règle d'affichage au niveau du contrat, et pas seulement par convention d'interface.

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://structuralab.local/schemas/simulation-result-1.0.schema.json",
  "title": "SimulationResult",
  "oneOf": [
    {
      "type": "object",
      "additionalProperties": false,
      "required": ["schema_version", "simulation_id", "status", "model", "units", "reactions", "diagrams", "extrema", "validation", "warnings", "solver"],
      "properties": {
        "schema_version": { "const": "1.0" },
        "simulation_id": { "type": "string", "minLength": 1 },
        "status": { "const": "ok" },
        "model": {
          "type": "object",
          "additionalProperties": false,
          "required": ["type", "assumptions"],
          "properties": {
            "type": { "const": "beam_2d_euler_bernoulli" },
            "assumptions": { "type": "array", "items": { "type": "string" } }
          }
        },
        "units": {
          "type": "object",
          "additionalProperties": false,
          "required": ["length", "force", "moment", "distributed_load", "stress", "deflection", "rotation"],
          "properties": {
            "length": { "const": "m" },
            "force": { "const": "N" },
            "moment": { "const": "N.m" },
            "distributed_load": { "const": "N/m" },
            "stress": { "const": "Pa" },
            "deflection": { "const": "m" },
            "rotation": { "const": "rad" }
          }
        },
        "reactions": {
          "type": "array",
          "items": {
            "type": "object",
            "additionalProperties": false,
            "required": ["support_id", "position", "component", "value", "unit"],
            "properties": {
              "support_id": { "type": "string" },
              "position": { "$ref": "#/$defs/length" },
              "component": { "type": "string", "enum": ["vertical_force", "moment"] },
              "value": { "type": "number" },
              "unit": { "type": "string", "enum": ["N", "N.m"] }
            }
          }
        },
        "diagrams": {
          "type": "object",
          "additionalProperties": false,
          "required": ["shear_force", "bending_moment", "deflection"],
          "properties": {
            "shear_force": { "$ref": "#/$defs/seriesForce" },
            "bending_moment": { "$ref": "#/$defs/seriesMoment" },
            "deflection": { "$ref": "#/$defs/seriesDeflection" }
          }
        },
        "extrema": {
          "type": "object",
          "additionalProperties": false,
          "required": ["max_abs_shear", "max_abs_moment", "max_abs_deflection"],
          "properties": {
            "max_abs_shear": { "$ref": "#/$defs/extremumForce" },
            "max_abs_moment": { "$ref": "#/$defs/extremumMoment" },
            "max_abs_deflection": { "$ref": "#/$defs/extremumDeflection" }
          }
        },
        "validation": {
          "type": "object",
          "additionalProperties": false,
          "required": ["state", "checks"],
          "properties": {
            "state": { "type": "string", "enum": ["valid", "numerical_warning"] },
            "checks": {
              "type": "array",
              "items": {
                "type": "object",
                "additionalProperties": false,
                "required": ["name", "passed"],
                "properties": {
                  "name": { "type": "string" },
                  "passed": { "type": "boolean" },
                  "relative_error": { "type": "number", "minimum": 0 },
                  "absolute_error": { "type": "number", "minimum": 0 },
                  "tolerance": { "type": "number", "exclusiveMinimum": 0 },
                  "message": { "type": "string" }
                }
              }
            }
          }
        },
        "warnings": { "type": "array", "items": { "type": "string" } },
        "solver": {
          "type": "object",
          "additionalProperties": false,
          "required": ["method", "version"],
          "properties": {
            "method": { "type": "string" },
            "version": { "type": "string" }
          }
        }
      }
    },
    {
      "type": "object",
      "additionalProperties": false,
      "required": ["schema_version", "simulation_id", "status", "error"],
      "properties": {
        "schema_version": { "const": "1.0" },
        "simulation_id": { "type": "string", "minLength": 1 },
        "status": { "const": "error" },
        "error": {
          "type": "object",
          "additionalProperties": false,
          "required": ["code", "message"],
          "properties": {
            "code": {
              "type": "string",
              "enum": ["UNSTABLE", "INSUFFICIENT_SUPPORTS", "INVALID_GEOMETRY", "SINGULAR", "INVALID_LOAD", "MISSING_MATERIAL", "INVALID_REQUEST", "UNSUPPORTED_MODEL"]
            },
            "message": { "type": "string", "minLength": 1 },
            "details": {
              "type": "object",
              "additionalProperties": true,
              "properties": {
                "field": { "type": "string" },
                "constraint": { "type": "string" }
              }
            }
          }
        }
      }
    }
  ],
  "$defs": {
    "quantity": {
      "type": "object",
      "additionalProperties": false,
      "required": ["value", "unit"],
      "properties": {
        "value": { "type": "number" },
        "unit": { "type": "string" }
      }
    },
    "length": {
      "allOf": [
        { "$ref": "#/$defs/quantity" },
        { "properties": { "unit": { "const": "m" }, "value": { "type": "number", "minimum": 0 } } }
      ]
    },
    "seriesPoint": {
      "type": "object",
      "additionalProperties": false,
      "required": ["x", "value", "unit"],
      "properties": {
        "x": { "$ref": "#/$defs/length" },
        "value": { "type": "number" },
        "unit": { "type": "string" }
      }
    },
    "seriesForce": {
      "type": "array",
      "minItems": 2,
      "items": {
        "oneOf": [
          {
            "$ref": "#/$defs/seriesPoint",
            "properties": { "unit": { "const": "N" } }
          },
          {
            "type": "object",
            "additionalProperties": false,
            "required": ["x", "left_value", "right_value", "unit"],
            "properties": {
              "x": { "$ref": "#/$defs/length" },
              "left_value": { "type": "number" },
              "right_value": { "type": "number" },
              "unit": { "const": "N" }
            }
          }
        ]
      }
    },
    "seriesMoment": {
      "type": "array",
      "minItems": 2,
      "items": {
        "allOf": [
          { "$ref": "#/$defs/seriesPoint" },
          { "properties": { "unit": { "const": "N.m" } } }
        ]
      }
    },
    "seriesDeflection": {
      "type": "array",
      "minItems": 2,
      "items": {
        "allOf": [
          { "$ref": "#/$defs/seriesPoint" },
          { "properties": { "unit": { "const": "m" } } }
        ]
      }
    },
    "extremum": {
      "type": "object",
      "additionalProperties": false,
      "required": ["value", "position", "unit"],
      "properties": {
        "value": { "type": "number", "minimum": 0 },
        "position": { "$ref": "#/$defs/length" },
        "unit": { "type": "string" }
      }
    },
    "extremumForce": {
      "allOf": [
        { "$ref": "#/$defs/extremum" },
        { "properties": { "unit": { "const": "N" } } }
      ]
    },
    "extremumMoment": {
      "allOf": [
        { "$ref": "#/$defs/extremum" },
        { "properties": { "unit": { "const": "N.m" } } }
      ]
    },
    "extremumDeflection": {
      "allOf": [
        { "$ref": "#/$defs/extremum" },
        { "properties": { "unit": { "const": "m" } } }
      ]
    }
  }
}
```

**Note d'implémentation :** le JSON Schema décrit les structures et les types. Le validateur métier doit également vérifier que les positions de résultat restent dans [0,L], que les unités de chaque série correspondent à la grandeur, que les valeurs sont finies et que les champs `left_value`/`right_value` ne sont utilisés qu'aux discontinuités. Le schéma de la série d'effort tranchant doit être testé avec le validateur JSON Schema retenu avant intégration ; les validateurs ne traitent pas tous de la même manière les mots-clés combinés à `$ref`.

---

## 7. Exemple complet — SS-01

Cas : poutre simplement appuyée, force ponctuelle descendante au milieu.

Paramètres numériques d'exemple :
- `L = 6 m`
- `P = 12 000 N`
- `E = 200 000 000 000 Pa`
- `I = 8.0e-5 m^4`

Résultats analytiques attendus :
- `RA = RB = 6 000 N`
- `Mmax = PL/4 = 18 000 N.m`
- `vmax = PL^3/(48EI) = 0.003375 m`, au milieu, vers le bas.
- Effort tranchant : +6 000 N avant la charge et −6 000 N après la charge.

### 7.1 Requête

```json
{
  "schema_version": "1.0",
  "simulation_id": "SS-01-example-001",
  "model": {
    "type": "beam_2d_euler_bernoulli",
    "support_configuration": "simply_supported",
    "geometry": {
      "length": { "value": 6.0, "unit": "m" }
    },
    "material": {
      "young_modulus": { "value": 200000000000, "unit": "Pa" }
    },
    "section": {
      "second_moment_of_area": { "value": 0.00008, "unit": "m^4" }
    }
  },
  "loads": [
    {
      "id": "P1",
      "type": "point_force",
      "magnitude": { "value": 12000, "unit": "N" },
      "position": { "value": 3.0, "unit": "m" }
    }
  ],
  "solver": {
    "method": "analytical",
    "sample_count": 5,
    "relative_tolerance": 1e-6
  },
  "metadata": {
    "source": "schema-example",
    "client_version": "0.1"
  }
}
```

### 7.2 Réponse réussie

Les points d'échantillonnage ci-dessous sont volontairement réduits pour rendre l'exemple lisible. En production, le client peut demander un échantillonnage plus dense. Le saut de V à x=3 m est représenté par les deux valeurs latérales dans un même point.

```json
{
  "schema_version": "1.0",
  "simulation_id": "SS-01-example-001",
  "status": "ok",
  "model": {
    "type": "beam_2d_euler_bernoulli",
    "assumptions": [
      "Euler-Bernoulli",
      "linear_elastic",
      "small_displacements",
      "constant_E",
      "constant_I",
      "static",
      "self_weight_excluded"
    ]
  },
  "units": {
    "length": "m",
    "force": "N",
    "moment": "N.m",
    "distributed_load": "N/m",
    "stress": "Pa",
    "deflection": "m",
    "rotation": "rad"
  },
  "reactions": [
    {
      "support_id": "A",
      "position": { "value": 0.0, "unit": "m" },
      "component": "vertical_force",
      "value": 6000,
      "unit": "N"
    },
    {
      "support_id": "B",
      "position": { "value": 6.0, "unit": "m" },
      "component": "vertical_force",
      "value": 6000,
      "unit": "N"
    }
  ],
  "diagrams": {
    "shear_force": [
      { "x": { "value": 0.0, "unit": "m" }, "value": 6000, "unit": "N" },
      { "x": { "value": 3.0, "unit": "m" }, "left_value": 6000, "right_value": -6000, "unit": "N" },
      { "x": { "value": 6.0, "unit": "m" }, "value": -6000, "unit": "N" }
    ],
    "bending_moment": [
      { "x": { "value": 0.0, "unit": "m" }, "value": 0, "unit": "N.m" },
      { "x": { "value": 3.0, "unit": "m" }, "value": 18000, "unit": "N.m" },
      { "x": { "value": 6.0, "unit": "m" }, "value": 0, "unit": "N.m" }
    ],
    "deflection": [
      { "x": { "value": 0.0, "unit": "m" }, "value": 0, "unit": "m" },
      { "x": { "value": 1.5, "unit": "m" }, "value": 0.0023203125, "unit": "m" },
      { "x": { "value": 3.0, "unit": "m" }, "value": 0.003375, "unit": "m" },
      { "x": { "value": 4.5, "unit": "m" }, "value": 0.0023203125, "unit": "m" },
      { "x": { "value": 6.0, "unit": "m" }, "value": 0, "unit": "m" }
    ]
  },
  "extrema": {
    "max_abs_shear": {
      "value": 6000,
      "position": { "value": 0.0, "unit": "m" },
      "unit": "N"
    },
    "max_abs_moment": {
      "value": 18000,
      "position": { "value": 3.0, "unit": "m" },
      "unit": "N.m"
    },
    "max_abs_deflection": {
      "value": 0.003375,
      "position": { "value": 3.0, "unit": "m" },
      "unit": "m"
    }
  },
  "validation": {
    "state": "valid",
    "checks": [
      { "name": "vertical_force_equilibrium", "passed": true, "absolute_error": 0, "tolerance": 1e-6 },
      { "name": "moment_equilibrium", "passed": true, "absolute_error": 0, "tolerance": 1e-6 },
      { "name": "support_boundary_conditions", "passed": true },
      { "name": "point_load_shear_jump", "passed": true, "absolute_error": 0, "tolerance": 1e-6 },
      { "name": "moment_continuity", "passed": true },
      { "name": "analytical_reference_Mmax", "passed": true, "relative_error": 0, "tolerance": 1e-6 },
      { "name": "analytical_reference_vmax", "passed": true, "relative_error": 0, "tolerance": 1e-6 }
    ]
  },
  "warnings": [],
  "solver": {
    "method": "analytical",
    "version": "0.1.0"
  }
}
```

Les valeurs de cette réponse constituent un exemple de référence calculé à partir des formules analytiques de SS-01 ; elles ne prouvent pas qu'un solveur logiciel a déjà été exécuté ou validé.

---

## 8. Exemple de réponse en erreur

Exemple illustratif : module d'Young absent. Le serveur retourne une erreur et aucun résultat.

```json
{
  "schema_version": "1.0",
  "simulation_id": "SS-01-invalid-001",
  "status": "error",
  "error": {
    "code": "MISSING_MATERIAL",
    "message": "Le module d'Young est requis pour le modèle élastique Euler-Bernoulli.",
    "details": {
      "field": "model.material.young_modulus",
      "constraint": "required"
    }
  }
}
```

Le client doit afficher le message d'erreur, pas un diagramme ou une valeur calculée à partir d'une requête invalide.

---

## 9. Règles d'affichage et de consommation côté client

1. Si `status === "ok"`, le client peut afficher les résultats présents et doit tenir compte de `validation.state` et de `warnings`.
2. Si `status === "error"`, le client n'affiche **aucun résultat de calcul**. Il affiche uniquement l'erreur et ses détails.
3. Le client ne doit jamais réutiliser les résultats d'une simulation précédente comme s'ils appartenaient à la réponse courante en erreur.
4. Le client associe toute réponse à `simulation_id` pour éviter d'afficher un résultat arrivé en retard pour une requête plus ancienne.
5. Les valeurs d'un diagramme doivent être tracées avec leurs unités ; les discontinuités de V doivent utiliser `left_value` et `right_value`, pas une interpolation qui masquerait le saut.
6. Une réponse `ok` avec `validation.state = "numerical_warning"` peut être affichée avec un avertissement explicite ; elle ne doit pas être présentée comme une validation scientifique complète.

---

## 10. Limites et points restant à confirmer

- Les charges ponctuelles et uniformément réparties sont les seules charges couvertes par cette version.
- Les couples ponctuels, charges variables, charges thermiques, poids propre automatique et combinaisons de charges sont hors périmètre.
- Les supports sont exprimés par une configuration prédéfinie, pas par une liste arbitraire de degrés de liberté.
- `schema_version: "1.0"` n'accepte que `model.support_configuration = "simply_supported" | "cantilever"`. Il n'accepte pas les mots-clés UI `pin`, `roller` ou `fixed`; les transmettre comme configuration produit une erreur de validation de requête.
- Le moteur transverse Euler–Bernoulli actuel ne modélise pas le degré de liberté axial. Dans ce modèle, `pin` et `roller` empêchent tous deux la translation verticale et autorisent la rotation; leur différence de retenue horizontale n'est donc pas calculable ou restituable par le contrat courant.
- Le mapping UI approuvé pour les cas canoniques est : `simply_supported` ↔ `pin` en `x=0` + `roller` en `x=L`; `cantilever` ↔ `fixed` en `x=0` avec extrémité `x=L` libre. Il s'agit d'une équivalence de réponse en flexion pour ces cas, pas d'une équivalence générale de degrés de liberté.
- Le cinquième cas de référence « poutre simplement appuyée avec force ponctuelle excentrée » est classé P2. Une charge ponctuelle à position intérieure quelconque ne doit toutefois être acceptée en P0 que si le solveur et ses tests gèrent correctement la discontinuité à cette position.
- Le champ `solver.method` est limité à `analytical` dans ce contrat initial. Une méthode numérique nécessitera une extension versionnée et des champs de diagnostic adaptés.
- Les tolérances absolues, la stratégie de priorité des codes d'erreur et la forme exacte des détails d'erreur doivent être fixées par revue technique.
- Le contrat n'implique pas que les fonctionnalités décrites soient déjà implémentées.

### 10.1 Proposition différée et non approuvée d'évolution des appuis (candidat v2.0)

Pour permettre à un client de décrire des appuis individuels sans surcharger `support_configuration`, proposition de remplacer ce champ dans une future version majeure par `model.supports[]`. Ce changement est incompatible avec v1.0; le payload ci-dessous est illustratif et **ne fait pas partie du JSON Schema normatif ci-dessus** :

```json
{
  "model": {
    "supports": [
      { "id": "A", "type": "pin", "position": { "value": 0.0, "unit": "m" } },
      { "id": "B", "type": "roller", "position": { "value": 6.0, "unit": "m" } }
    ]
  }
}
```

Sémantique candidate dans le seul modèle de flexion transverse : `pin` et `roller` imposent `v=0` et laissent libre la rotation; `fixed` impose `v=0` et `theta=0`. La retenue axiale du `pin` n'est pas représentée, car ce modèle n'a pas de degré de liberté axial. Pour éviter de laisser croire à un solveur général, une première implémentation pourrait limiter v2.0 aux deux configurations canoniques ci-dessus (poutre simplement appuyée et console); positions ou combinaisons arbitraires exigeraient un solveur de supports généraux, un diagnostic de stabilité et des tests dédiés.

La migration, les validations (types, positions, doublons, configurations instables), les réactions à restituer et le numéro de schéma définitif devront être soumis à une nouvelle décision avant tout développement v2.0. La validation du 2026-12-27 retient v1.0 et ne valide pas cette extension. L'API v1.0 n'accepte donc toujours pas les valeurs `pin`/`roller`/`fixed` comme champs de support.

**Statut :** les six décisions de périmètre MVP sont approuvées par le responsable humain; l'extension v2.0 reste différée. Les schémas ont été contrôlés avec un validateur Draft 2020-12; les exemples SS-01 et la réponse réelle de `scientific_engine.analytical.solve` valident le schéma de résultat. Ces vérifications ne remplacent pas une revue détaillée des conventions/tolérances ni des tests d'endpoint API (aucun backend API n'est actuellement livré).
