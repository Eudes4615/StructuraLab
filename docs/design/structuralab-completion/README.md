# StructuraLab — Complétion visuelle : 36 maquettes manquantes

Maquettes conçues par **Manus uniquement** (Google Stitch n’est utilisé que comme source des exports originaux de la Phase 0).

## État de la Phase 0 (import Stitch) — TERMINÉE

- Le lien Stitch direct renvoyait « 404 — not shared » ; l'import a été réalisé à partir de l'archive ZIP fournie le 28 décembre 2026 : **25/25 écrans récupérés** (25 PNG + 25 HTML + `structuralab_design_system.md`), déposés sans modification dans `docs/design/stitch/` (SHA-256 identiques à la source, 51/51). Branche `docs/design/stitch-import`, PR #17 ouverte et mise à jour, non fusionnée.
- **Phase 1 (audit) réalisée** sur les fichiers réels (planche-contact des 25 PNG, lecture détaillée de 7 écrans + design system) : résumé dans `docs/design/stitch/README.md`. Les jetons de la mission sont confirmés par le design system d'origine (fond `#0B1326`, surfaces `#131B2E`/`#171F33`, cyan/bleu actions, violet IA seul, orange charges, vert validé, rouge erreurs ; Space Grotesk, Radio Canada Big, Space Mono ; rail gauche 240 px + barre 56 px, onglets d'étapes, inspecteur droit).
- **Écart connu** : les 36 maquettes retirées utilisaient une barre supérieure par lot au lieu du rail gauche des originaux. Couleurs/typographies identiques ; l'alignement du chrome est documenté comme correction avant implémentation dans `design-decisions.md`.

## Contenu de ce livrable

36 écrans distincts avaient été livrés en HTML interactif + PNG. **À la demande de Kira (28 décembre 2026), les 36 PNG générés puis tous les HTML générés par Manus ont été retirés du dépôt** : il ne reste que cette documentation. Les générateurs locaux ne sont pas versionnés. Les 25 exports originaux Stitch (PR #17) sont inchangés :

| Lot | Écrans | Dossier |
|---|---|---|
| A — Laboratoires scientifiques | 01–05 | `screens/laboratories/` |
| B — Apprentissage et pédagogie | 06–11 | `screens/learning/` |
| C — Espace enseignant | 12–17 | `screens/teacher/` |
| D — Espace chercheur | 18–23 | `screens/researcher/` |
| E — Administration et extensibilité | 24–30 | `screens/administration/` |
| F — Écrans transversaux | 31–36 | `screens/transversal/` |

Chaque écran : navigation par lot, objectif et utilisateurs dans le sous-titre, données de démonstration **étiquetées comme telles** (bandeau orange + pied de page), composants interactifs (curseurs, onglets d’états, formulaires, boutons de démonstration), graphiques SVG propres à la discipline, et les 5 états (normal / chargement / données absentes / erreur / succès) via les onglets en tête de chaque panneau. Responsive : grilles adaptées sous 1100 px. Ouvrir `index.html` pour naviguer.

## Fichiers

- `inventory.md` — liste des 36 écrans avec objectif, utilisateurs, interactions et états.
- `design-decisions.md` — décisions de conception et limites.
- `design-system-extensions.md` — jetons et composants utilisés (réconcilié avec le design system Stitch importé en PR #17 : jetons confirmés).
- `assets/fonts/` — polices locales retirées avec les HTML le 28 décembre 2026.
- `validation/` — état de mission et contrôles.

## Règles respectées

Aucun fichier du moteur scientifique, du backend, des contrats API ou des tests n’est modifié. Les 25 exports originaux (lorsqu’ils seront importés) ne sont pas modifiés. Cette branche est livrée en Pull Request vers `main`, **non fusionnée**.
