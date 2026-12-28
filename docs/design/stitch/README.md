# Import des exports Google Stitch — StructuraLab

**Projet Stitch visé :** https://stitch.google.com/projects/499781807245352542
**Date de tentative :** 28 décembre 2026
**Statut : BLOQUÉ — aucun export récupéré (0/25 écrans).**

## Tentatives effectuées

1. Accès public direct (fetch HTTP) : réponse `404 — "This page doesn't exist or isn't shared with you"`.
2. Ouverture dans le navigateur cloud Manus (même résultat, capture 404 « Sign In » proposée).
3. Navigateur personnel (My Browser) : non activé dans cette session — connecteur à activer par l'utilisateur pour réutiliser sa session Google.
4. Recherche dans le dépôt GitHub et toutes ses branches (`stitch`, `design_system`, `structuralab_design`) : **aucun export Stitch présent**.
5. Recherche dans les fichiers de la conversation / téléchargements : aucune archive Stitch (uniquement les textes de mission).

## Inventaire attendu (non récupéré)

| Domaine | Écrans attendus | PNG récupérés | HTML récupérés |
|---|---:|---:|---:|
| Plateforme centrale | 4 | 0 | 0 |
| Mécanique des structures | 6 | 0 | 0 |
| Géotechnique | 5 | 0 | 0 |
| Hydraulique | 5 | 0 | 0 |
| Science des matériaux | 5 | 0 | 0 |
| **Total** | **25** | **0** | **0** |
| `structuralab_design_system.md` | 1 | 0 | — |

## Ce qu'il faut pour débloquer l'import

- Partager le projet Stitch (lien de partage en lecture) **ou** activer le connecteur My Browser et se connecter avec le compte Google propriétaire, **ou** déposer dans la conversation une archive ZIP des exports (PNG + HTML + `structuralab_design_system.md`).

Dès l'accès rétabli, les fichiers seront déposés ici sans modification des maquettes originales : `platform-core/`, `structural-mechanics/`, `geotechnics/`, `hydraulics/`, `materials-science/`, `design-system/`, `assets/`, `exports/`, puis vérifiés (existence PNG/HTML par écran, intégrité) et inventoriés dans ce README.

## Impact sur la suite de la mission

La Phase 1 (audit visuel des 25 écrans originaux) ne peut pas être réalisée sur les exports eux-mêmes. Les 36 nouvelles maquettes (branche `design/structuralab-36-missing-screens`) sont construites à partir des références graphiques fournies dans la mission (`#0B1326`, `#131B2E`, `#171F33`, bleu/cyan, violet IA, orange charges, vert validé, rouge erreurs ; Space Grotesk, Radio Canada Big, Space Mono), en attendant la confrontation avec le design system Stitch d'origine.
