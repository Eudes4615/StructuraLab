# Inventaire — 36 écrans produits

Chaque écran avait été livré en HTML interactif + PNG. **À la demande de Kira (28 décembre 2026), les 36 PNG puis tous les HTML générés par Manus ont été retirés du dépôt.** Cette page conserve la description des 36 écrans retirés.

## Lot A — Laboratoires scientifiques (`screens/laboratories/`)

| N° | Écran | Utilisateurs | Visualisation / interaction propre |
|---|---|---|---|
| 01 | Laboratoire de mathématiques | Étudiant, enseignant | Parabole interactive (curseurs a, b), système 2×2 et conditionnement |
| 02 | Laboratoire de physique | Étudiant, enseignant | Oscillateur amorti x(t), paramètres m/k/ζ |
| 03 | Laboratoire de robotique | Étudiant, chercheur | Bras 3R SVG, θ1–θ3, couples/vitesses par articulation |
| 04 | Laboratoire de calcul scientifique | Chercheur, étudiant avancé | Convergence itérative, choix de solveur, κ(A) |
| 05 | Laboratoire de mécanique générale | Étudiant | Solide en équilibre (forces), bilan ΣF/ΣM |

## Lot B — Apprentissage et pédagogie (`screens/learning/`)

| N° | Écran | Utilisateurs | Élément propre |
|---|---|---|---|
| 06 | Centre d’apprentissage adaptatif | Étudiant | Niveau estimé, recommandation IA, parcours de compétences |
| 07 | Diagnostic des connaissances | Étudiant, enseignant | Scores par thème, erreurs conceptuelles et remédiation |
| 08 | Gestion des exercices | Étudiant, enseignant | Banque d’exercices (réf., thème, niveau, réussite) |
| 09 | Évaluation et correction | Étudiant, enseignant | Copie annotée, barème critérié, explication IA |
| 10 | Graphe des connaissances | Étudiant, enseignant | Réseau SVG de prérequis coloré par état |
| 11 | Tableau de progression | Étudiant | Courbe 8 semaines, jalons datés |

## Lot C — Espace enseignant (`screens/teacher/`)

| N° | Écran | Utilisateurs | Élément propre |
|---|---|---|---|
| 12 | Tableau de bord enseignant | Enseignant | KPI classe, alertes de décrochage |
| 13 | Gestion des classes | Enseignant, admin | Rosters, avancement, import roster |
| 14 | Gestion des cours | Enseignant | Modules, séquences, statut de publication |
| 15 | Suivi des étudiants | Enseignant | Fiche individuelle, historique, messagerie |
| 16 | Création de devoirs | Enseignant | Formulaire devoir + sélection d’exercices + barème |
| 17 | Rapports pédagogiques | Enseignant | Réussite par compétence, erreurs fréquentes, export |

## Lot D — Espace chercheur (`screens/researcher/`)

| N° | Écran | Utilisateurs | Élément propre |
|---|---|---|---|
| 18 | Tableau de bord chercheur | Chercheur | Expériences actives, reproductibilité |
| 19 | Gestion des projets de recherche | Chercheur | Projets, expériences rattachées, statuts |
| 20 | Environnement expérimental | Chercheur | Protocole figé (graine, versions), journal d’exécution |
| 21 | Analyse comparative | Chercheur | Analytique vs MEF, écarts, verdicts |
| 22 | Gestion des données scientifiques | Chercheur, admin | Datasets versionnés, licences, lignage |
| 23 | Générateur de rapports scientifiques | Chercheur | Sections du rapport, export PDF/Markdown/LaTeX |

## Lot E — Administration et extensibilité (`screens/administration/`)

| N° | Écran | Utilisateurs | Élément propre |
|---|---|---|---|
| 24 | Administration de la plateforme | Administrateur | Santé des services, file de calcul |
| 25 | Gestion des utilisateurs et des rôles | Administrateur | Rôles, invitations, états de compte |
| 26 | Centre des plugins | Administrateur, développeur | Catalogue d’extensions, installation |
| 27 | Gestion des moteurs scientifiques | Administrateur, chercheur | Versions, canaux, suites de validation |
| 28 | Gestion des sources et licences | Administrateur | Registre licences (lien audit bibliothèque) |
| 29 | Observabilité et monitoring | Administrateur, SRE | Latence p50/p95, journaux, alertes |
| 30 | Sécurité et gouvernance IA | Administrateur | Garde-fous IA, journal d’audit, revue humaine |

## Lot F — Écrans transversaux (`screens/transversal/`)

| N° | Écran | Utilisateurs | Élément propre |
|---|---|---|---|
| 31 | Profil et préférences utilisateur | Tous | Identité, unités SI, thème, langue, accessibilité |
| 32 | Centre de notifications | Tous | Flux daté, types, acquittement global |
| 33 | Historique des expériences | Tous | Journal chronologique, rejeu reproductible |
| 34 | Gestion des imports et exports | Tous | Import fichiers contrôlé, exports récents |
| 35 | Centre de validation scientifique | Chercheur, enseignant | Cas de référence analytiques, écarts, tolérances |
| 36 | Centre de documentation | Tous | Guides, conventions, bibliothèque, recherche |

## Comptes

- Fichiers générés présents dans le dépôt : **0** (36 PNG retirés, puis 79 HTML retirés le 28 décembre 2026 à la demande de Kira : 36 écrans + 36 copies + 7 index). Il ne reste que la documentation.
- Terminés avant retrait : 36/36 vérifiés en HTML+PNG ; retrait demandé ensuite, documentation conservée. Corrections restantes : aligner le chrome sur les originaux (rail gauche 240 px + barre 56 px + inspecteur) — voir design-decisions.md. Les 25 originaux sont importés en PR #17.
