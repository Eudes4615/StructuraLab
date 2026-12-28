# Feature P2-A1 — Laboratoire interactif

`BeamLaboratory.tsx` est le laboratoire interactif : formulaire longueur/E/I en unités SI, configuration d’appuis canonique v1.0 (`simply_supported` = pin + roller, `cantilever` = fixed + extrémité libre, via `SupportSelector`), éditeur de charges ajoutables/supprimables (`LoadEditor`), validation locale, bouton de simulation et états loading/error/success via le client API typé (`SimulationApiClient`, `runWithState`).

Limites assumées :

- Les seules configurations transmises au schéma v1.0 sont `simply_supported` et `cantilever` ; aucun appui individuel arbitraire n’est sérialisé.
- L’endpoint `POST /simulate` reste la responsabilité du responsable principal des endpoints. Tant qu’il n’est pas implémenté, l’interface affiche une erreur explicite et aucun résultat.
- Une erreur métier renvoyée en HTTP 200 (`status: "error"`) est affichée comme erreur et ne produit aucun diagramme.
