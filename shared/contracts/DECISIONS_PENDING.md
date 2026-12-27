# Journal de décision — contrats partagés StructuraLab

**Statut :** APPROVED_FOR_MVP — décision du responsable du projet datée du 27 décembre 2026 (commentaire sur la PR #10).

Le payload détaillé v1.0 déjà décrit dans `contracts/simulation.schema.md` et `contracts/api.md` est retenu. Aucun second schéma compact concurrent ne doit être créé pour le MVP.

## Décisions approuvées

1. **Structure :** conserver le contrat détaillé `SimulationRequest` / `SimulationResult` v1.0.
2. **Unités :** unités SI dans les échanges avec le moteur et l'API ; toute conversion d'affichage (par exemple N vers kN ou Pa vers kPa) doit être explicite.
3. **Déplacement :** conserver le symbole `v`, positif vers le bas.
4. **Résultat :** conserver la structure détaillée `diagrams`, `extrema` et `validation`.
5. **Appuis :** limiter v1.0 aux configurations complètes `simply_supported` et `cantilever`. L'extension candidate `supports[]` et les appuis individuels sont hors périmètre de cette approbation.
6. **Erreurs HTTP :** HTTP 200 pour les erreurs métier/scientifiques avec `status: error` ; HTTP 400 pour un JSON syntaxiquement mal formé ; HTTP 422 avec `INVALID_REQUEST` pour un JSON lisible mais structurellement invalide.

## Portée et limites de la décision

Cette approbation fixe le contrat du MVP. Elle ne signifie pas que tous les composants l'implémentent déjà, que les tests contractuels ont été exécutés, ni que toutes les conventions scientifiques ont reçu une revue indépendante. Les tests et vérifications restent à exécuter sur le commit de livraison.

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
