# Extensions du design system (provisoires)

À réconcilier avec `structuralab_design_system.md` dès l’import Stitch (Phase 0 bloquée, PR #17). En l’absence du fichier d’origine, les jetons ci-dessous proviennent directement du brief de mission.

## Couleurs

| Jeton | Valeur | Usage |
|---|---|---|
| `--bg` | `#0B1326` | Fond principal |
| `--s1` / `--s2` | `#131B2E` / `#171F33` | Surfaces, cartes, panneaux |
| `--line` | `#24314f` | Bordures, séparateurs |
| `--txt` / `--mut` | `#E8EEF9` / `#93A4C4` | Texte / texte secondaire |
| `--blue` / `--cyan` | `#3B82F6` / `#22D3EE` | Actions principales, courbes |
| `--vio` | `#A78BFA` | Fonctionnalités IA uniquement |
| `--org` | `#FB923C` | Charges, avertissements, bandeau démo |
| `--grn` / `--red` | `#34D399` / `#F87171` | Validations / erreurs et instabilités |

## Typographies

Space Grotesk (titres, KPI, logo), Radio Canada Big (texte courant), Space Mono (formules, journaux, paramètres). Fichiers locaux retirés avec les HTML le 28 décembre 2026.

## Composants introduits par ces 36 écrans

- **Bandeau « données de démonstration »** (orange) — à conserver tant que les écrans ne sont pas branchés sur des données réelles.
- **Onglets d’états** (normal / chargement / vide / erreur / succès) — patron réutilisable pour documenter chaque écran.
- **Badges sémantiques** : ok (vert), warn (orange), err (rouge), info (cyan), ai (violet).
- **KPI** : grande valeur Space Grotesk + libellé secondaire + delta coloré.
- **Graphiques SVG** : courbes (ligne + grille), barres, schémas (poutre chargée, bras robotique, graphe de connaissances) — générés en SVG inline, aucune bibliothèque externe.
- **Bulles de discussion IA** bordées de violet, toujours marquées comme assistance non validée.

## Navigation

Barre supérieure : logo + 6 lots (Laboratoires, Apprentissage, Enseignant, Chercheur, Administration, Transversal) + badge de numérotation. Fil d’Ariane « StructuraLab › Lot › Écran ». Index HTML retirés avec les maquettes le 28 décembre 2026 ; l'inventaire descriptif est conservé dans inventory.md.
