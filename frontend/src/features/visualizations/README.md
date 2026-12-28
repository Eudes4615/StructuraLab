# Feature P2-A3 — Visualisations

`BeamVisualizations.tsx` affiche, à partir d’un `VisualizationData` produit par `mapSimulationResult` (contrat v1.0) :

- l’effort tranchant V(x) et le moment fléchissant M(x) en SVG, avec axes, unités SI et légendes (la discontinuité de cisaillement aux forces ponctuelles est conservée) ;
- la déformée amplifiée comparée à la géométrie initiale, avec facteur d’amplification automatique ou manuel ;
- l’identifiant de simulation, l’état de validation et les avertissements du solveur.

`visualizationModel.ts` contient les fonctions pures (bornes, mise à l’échelle, amplification, déformée) testées dans `visualizationModel.test.ts`.

Coordination v0 : la proposition isolée `origin/v0/p2-a3-visualization-components` (Next.js, données de démonstration) n’est pas intégrée ici. Cette implémentation ne présente aucune fixture comme résultat réel ; seuls les résultats renvoyés par le backend sont affichés.
