# Import des exports Google Stitch — StructuraLab

**Projet Stitch :** https://stitch.google.com/projects/499781807245352542
**Source récupérée :** archive ZIP `stitch_structuralab_scientific_simulation_platform.zip` fournie le 28 décembre 2026 (3,8 Mo).
**Statut : IMPORT TERMINÉ — 25/25 écrans récupérés, fichiers vérifiés et inchangés.**

Le lien Stitch direct renvoyait « 404 — This page doesn't exist or isn't shared with you » (accès public et navigateur cloud ; My Browser non activé). L'import a été réalisé à partir du ZIP exporté, déposé ici **sans aucune modification** : l'identité SHA-256 de chaque fichier importé a été comparée à celle de l'archive source (51/51 identiques, 0 écart).

## Inventaire importé

| Domaine (dossier) | Écrans | PNG | HTML |
|---|---:|---:|---:|
| Plateforme centrale (`platform-core/`) | 4 | 4 | 4 |
| Mécanique des structures (`structural-mechanics/`) | 6 | 6 | 6 |
| Géotechnique (`geotechnics/`) | 5 | 5 | 5 |
| Hydraulique (`hydraulics/`) | 5 | 5 | 5 |
| Science des matériaux (`materials-science/`) | 5 | 5 | 5 |
| **Total écrans** | **25** | **25** | **25** |
| Design system (`design-system/structuralab_design_system.md`) | 1 fichier | — | — |

Chaque écran conserve son nom de dossier Stitch d'origine et contient `code.html` + `screen.png`. Intégrité vérifiée : signatures PNG valides, HTML complets (> 24 Ko chacun), aucun fichier manquant ou corrompu. Aucun autre fichier (assets, composants séparés) n'était présent dans l'archive ; les composants cités par le design system (`components/*.html`) ne sont pas livrés dans le ZIP — les styles sont intégrés dans chaque `code.html`.

### Plateforme centrale — `platform-core/`
- `structuralab_main_dashboard` — Main Dashboard
- `structuralab_project_management` — Project Management
- `structuralab_scientific_library` — Scientific Library
- `structuralab_ai_scientific_tutor_panel` — AI Scientific Tutor Panel

### Mécanique des structures — `structural-mechanics/`
- `structuralab_structural_mechanics_laboratory_viewport` — Structural Mechanics Laboratory Viewport
- `structuralab_model_construction_supports` — Model Construction & Supports
- `structuralab_load_configuration_materials` — Load Configuration & Materials
- `structuralab_simulation_execution_diagnostics` — Simulation Execution & Diagnostics
- `structuralab_deflection_stress_visualization` — Deflection & Stress Visualization
- `structuralab_scenario_comparison` — Scenario Comparison

### Géotechnique — `geotechnics/`
- `structuralab_geotech_stratigraphy_geometry` — Geotech: Stratigraphy & Geometry
- `structuralab_geotech_soil_parameters_pore_pressure` — Geotech: Soil Parameters & Pore Pressure
- `structuralab_geotech_solver_diagnostics` — Geotech: Solver & Diagnostics
- `structuralab_geotech_slip_surface_stress_visualization` — Geotech: Slip Surface & Stress Visualization
- `structuralab_geotech_scenario_comparison` — Geotech: Scenario Comparison

### Hydraulique — `hydraulics/`
- `structuralab_hydraulics_channel_network_construction` — Hydraulics: Channel & Network Construction
- `structuralab_hydraulics_fluid_boundary_conditions` — Hydraulics: Fluid & Boundary Conditions
- `structuralab_hydraulics_solver_mass_balance` — Hydraulics: Solver & Mass Balance
- `structuralab_hydraulics_water_surface_velocity_field` — Hydraulics: Water Surface & Velocity Field
- `structuralab_hydraulics_scenario_comparison` — Hydraulics: Scenario Comparison

### Science des matériaux — `materials-science/`
- `structuralab_materials_specimen_microstructure` — Materials: Specimen & Microstructure
- `structuralab_materials_constitutive_thermal_parameters` — Materials: Constitutive & Thermal Parameters
- `structuralab_materials_solver_convergence` — Materials: Solver & Convergence
- `structuralab_materials_stress_strain_yield_visualization` — Materials: Stress-Strain & Yield Visualization
- `structuralab_materials_scenario_comparison` — Materials: Scenario Comparison

## Phase 1 — Audit visuel des 25 écrans (résumé)

Constat sur l'ensemble (planche-contact des 25 PNG + lecture détaillée de 7 écrans et du design system) :

- **Chrome commun** : rail de navigation gauche persistant (240 px) — PLATFORM (Dashboard, Projects, Scientific Library, AI Tutor, Learning Path, Research, Teacher, Administration) puis LABORATORIES numérotés 01–06 ; barre supérieure de contexte (56 px) avec recherche, bascule Light, notifications, avatar ; pied de rail avec état du noyau (« FEA Kernel Ready », temps).
- **Couleurs** : conformes au brief — fond `#0B1326`, surfaces `#131B2E`/`#171F33`, actions cyan/bleu clair (`#93CCFF`/`#0284C7`), violet réservé au tuteur IA, orange pour les charges et le badge « Illustrative Sample Data », vert pour les convergences validées, rouge pour les modèles instables. Mode clair complet prévu (`#FAF8FF`).
- **Typographies** : Space Grotesk (titres), Radio Canada Big (interface), Space Mono (valeurs, unités, journaux) — identiques aux maquettes Manus.
- **Structure des laboratoires** : onglets d'étapes numérotés en tête (ex. géotechnique 1–5, hydraulique 1–5, matériaux 1–5), palette d'outils à gauche, viewport central sur fond très sombre, inspecteur à droite (propriétés / AI Tutor / historique), bouton « Next » en bas à droite, résultats validés avec résidu d'équilibre et tableaux de réactions.
- **Intégrité scientifique** : badge orange « Illustrative Sample Data » partout, valeurs du tuteur IA explicitement « Not a Solver », citations aux sources vérifiées (EN 1993-1-1 §6.2.5, Timoshenko), hypothèses du solveur affichées (Euler-Bernoulli, S355…).
- **Écart avec les 36 maquettes Manus** : celles-ci utilisent une barre de navigation supérieure par lot au lieu du rail gauche 240 px + barre de contexte des originaux. Les jetons de couleur/typographie sont identiques ; l'alignement du chrome (rail + inspecteur) est une correction recommandée avant implémentation — voir `../structuralab-completion/design-decisions.md`.

Aucun original n'a été modifié. Les 36 nouvelles maquettes sont sur la branche `design/structuralab-36-missing-screens` (`../structuralab-completion/`).
