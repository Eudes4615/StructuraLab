# Contrats partagés — décisions préalables obligatoires

**Statut :** WAITING_DEPENDENCY — aucun schéma JSON canonique publié dans cette branche.

Les documents existants `contracts/simulation.schema.md` et `contracts/api.md` décrivent une proposition v0.1 fondée sur `model.support_configuration`, des objets `Quantity` en SI (N, Pa, N/m, m^4) et une réponse détaillée avec `diagrams`/ `extrema`.

Les directives générales de la mission demandent parallèlement une requête `beam: {length, E, I}`, une liste `supports: [{type, x}]`, des unités de référence `m, kN, kPa`, les symboles `N, V, M, w`, et un résultat `internal: {x, N, V, M}` / `deformation: {x, w, theta}`.

Créer des fichiers JSON Schema avant arbitrage produirait deux contrats concurrents et risquerait de casser les travaux du moteur, de l'API et du frontend. Cette tâche reste donc ouverte jusqu'à décision du responsable humain.

## Décisions requises

1. Choisir le contrat détaillé existant ou la forme compacte décrite dans la mission.
2. Fixer les unités canoniques et conversions.
3. Fixer le symbole du déplacement transversal (`w` ou `v`).
4. Définir le mapping exact des quatre codes obligatoires et l'enveloppe d'erreur.
5. Désigner le responsable de validation du schéma et les tests contractuels attendus.

## Conditions de reprise

Après décision écrite :
- mettre à jour les schémas dans ce dossier sans supprimer silencieusement les contrats historiques ;
- ajouter des exemples valides et invalides ;
- valider les schémas avec un validateur JSON Schema Draft 2020-12 ;
- tester les cas de refus `UNSTABLE`, `INSUFFICIENT_SUPPORTS`, `INVALID_GEOMETRY` et `SINGULAR` ;
- faire relire les types par les responsables moteur, API et frontend ;
- soumettre une PR et attendre la revue humaine.

Ne pas marquer cette dépendance DONE avant validation.
