export interface GuideTocItem {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
}

export interface DiscoveryStep {
  step: string;
  title: string;
  description: string;
  actionLabel: string;
  to: string;
}

export interface LabGuideProfile {
  id: 'lab1' | 'lab2' | 'lab3' | 'lab4' | 'lab5' | 'mvp';
  badge: string;
  tabLabel: string;
  title: string;
  route: string;
  objective: string;
  features: string[];
  workflowSteps: string[];
  inputs: string[];
  howToRun: string;
  howToReadResults: string;
  precautions: string[];
  directLinks: Array<{ label: string; to: string }>;
}

export interface CourseTopicEntry {
  id: string;
  topic: string;
  availability: 'available' | 'partial' | 'missing';
  availabilityLabel: string;
  repoStatus: string;
  frontendAccess: string;
  exactPaths: string[];
  howToUse: string;
  targetLink?: { label: string; to: string };
}

export const GUIDE_TOC: readonly GuideTocItem[] = [
  {
    id: 'presentation',
    number: '01',
    title: 'Présentation & découverte',
    shortTitle: 'Découverte',
  },
  {
    id: 'cinq-labs',
    number: '02',
    title: 'Utiliser les 5 Labs & MVP',
    shortTitle: 'Les 5 Labs',
  },
  {
    id: 'bibliotheque',
    number: '03',
    title: 'Retrouver les cours',
    shortTitle: 'Bibliothèque',
  },
  {
    id: 'simulations',
    number: '04',
    title: 'Comprendre les simulations',
    shortTitle: 'Simulations',
  },
  {
    id: 'tuteur-ia',
    number: '05',
    title: 'Utiliser le tuteur IA',
    shortTitle: 'Tuteur IA',
  },
  {
    id: 'vigilance',
    number: '06',
    title: 'Précautions & limites',
    shortTitle: 'Limites',
  },
];

export const DISCOVERY_PATH: readonly DiscoveryStep[] = [
  {
    step: '01',
    title: 'Choisir votre porte d’entrée',
    description:
      'Depuis l’accueil, ouvrez l’exercice guidé sur la poutre pour un premier calcul pas à pas, ou le Lab 1 pour modéliser un portique complet en 6 étapes.',
    actionLabel: 'Ouvrir le Lab 1',
    to: '/lab1/lab-structural',
  },
  {
    step: '02',
    title: 'Paramétrer et vérifier les appuis',
    description:
      'Définissez géométrie, section, matériau et appuis en unités SI avant de placer vos charges. Un appui insuffisant rend la structure instable et bloque le calcul.',
    actionLabel: 'Tester l’exercice guidé',
    to: '/mvp',
  },
  {
    step: '03',
    title: 'Inspecter diagrammes et équations',
    description:
      'Lisez les réactions d’appui, les efforts internes N/V/M, la flèche et le taux d’utilisation. Comparez plusieurs variantes ou vérifiez les benchmarks NAFEMS dans le Lab 4.',
    actionLabel: 'Voir la validation V&V',
    to: '/lab4/validation',
  },
  {
    step: '04',
    title: 'Consulter les références et le tuteur IA',
    description:
      'Parcourez la bibliothèque scientifique intégrée pour retrouver les équations de référence, puis interrogez le tuteur IA avec le contexte vérifié de votre simulation.',
    actionLabel: 'Ouvrir la bibliothèque',
    to: '/lab1/library',
  },
];

export const LAB_GUIDE_PROFILES: readonly LabGuideProfile[] = [
  {
    id: 'lab1',
    badge: 'LAB 01',
    tabLabel: 'Lab 1 · Structures',
    title: 'Mécanique des structures & Workbench intégré',
    route: '/lab1/lab-structural',
    objective:
      'Modéliser, résoudre et interpréter des portiques et poutres 2D selon la théorie d’Euler-Bernoulli, tout en centralisant projets, bibliothèque de fiches, tuteur IA et 5 mini-labos disciplinaires.',
    features: [
      'Atelier structural en 6 étapes : 1. Model & Supports, 2. Loads & Materials, 3. Solver & Diagnostics, 4. N/V/M & Reactions, 5. Deflection & Stress, 6. Compare.',
      'Presets de modèles prêts à l’emploi (PRJ-204 portique 2 travées, PRJ-191 cas singulier instable, PRJ-172 flambement HEB 300).',
      'Bibliothèque de 6 fiches synthétiques avec aperçu d’équations, copie BibTeX et envoi direct vers le Tuteur IA.',
      'Tuteur IA intégré : il explique vos résultats à partir de la bibliothèque et, quand c’est utile, de sources web vérifiables. Cinq mini-laboratoires complètent l’atelier (géotechnique, hydraulique, matériaux, vibration, robotique).',
    ],
    workflowSteps: [
      'Étape 1 (Model & Supports) : sélectionnez un nœud (N1–N6) ou ajoutez une travée, puis verrouillez/libérez les degrés de liberté Ux, Uy, Rz et les rotules d’extrémité.',
      'Étape 2 (Loads & Materials) : choisissez le profilé acier (IPE 240 à HEB 300), la nuance (S275 à S460 ou Al 6061-T6), la combinaison (SLS/ULS/Vent) et ajoutez des charges UDL, ponctuelles ou moments nodaux.',
      'Étape 3 (Solver & Diagnostics) : contrôlez les degrés de liberté actifs, la conditionnement/convergence et relancez le solveur.',
      'Étapes 4 à 6 : basculez entre N, V, M et réactions dans le Viewport, inspectez flèche/contrainte de Von Mises puis comparez deux variantes (ex. IPE 330 ou nœud N5 articulé).',
    ],
    inputs: [
      'Coordonnées des nœuds X, Z (m) et blocages d’appui (Ux, Uy, Rz).',
      'Relâchements de barre (rigid ou hinge) aux extrémités.',
      'Profilé (IPE/HEB), matériau (E, G, ν, fy, densité) et poids propre.',
      'Charges réparties (kN/m), ponctuelles (kN, ratio de position) et moments nodaux (kN·m).',
    ],
    howToRun:
      'Le calcul se refait automatiquement à chaque modification ; vous pouvez aussi relancer le solveur à l’étape 3 ou 4 et choisir le type d’analyse (statique, flambement…).',
    howToReadResults:
      'Repérez d’abord le statut du calcul (convergé, avertissements, instable). Lisez ensuite le moment maximal Mz (kN·m), l’effort tranchant Vy (kN), l’effort axial N, la flèche maximale δz (mm), le taux d’utilisation et la marge avant flambement λcr.',
    precautions: [
      'Le solveur du Lab 1 traite des portiques plans (2D) en élasticité linéaire, selon la théorie des poutres d’Euler-Bernoulli.',
      'Pour des poutres courtes (L/h < 10), l’effet du cisaillement transverse (Timoshenko) n’est pas inclus dans ce noyau.',
      'Si aucun appui ne bloque le déplacement horizontal, la structure est instable et le calcul s’arrête : c’est le cas illustré par le modèle PRJ-191.',
    ],
    directLinks: [
      { label: 'Ouvrir Labo Structures', to: '/lab1/lab-structural' },
      { label: 'Tableau de bord', to: '/lab1/dashboard' },
      { label: 'Bibliothèque Lab 1', to: '/lab1/library' },
      { label: 'Tuteur IA', to: '/lab1/ai-tutor' },
    ],
  },
  {
    id: 'lab2',
    badge: 'LAB 02',
    tabLabel: 'Lab 2 · Multi-physique',
    title: 'Géotechnique, Hydraulique & Matériaux',
    route: '/lab2/geotech',
    objective:
      'Explorer trois disciplines du génie civil dans un workflow guidé en 5 étapes par laboratoire, avec sauvegarde locale des scénarios et bibliothèque d’équations évaluées en temps réel.',
    features: [
      'Géotechnique : coupe stratigraphique à 3 couches, nappe phréatique, clous/palplanches/drain, courbe de Mohr-Coulomb, surface de glissement (Bishop & estimation SSR).',
      'Hydraulique : profil longitudinal de canal trapézoïdal avec seuil épais et vanne, coupe transversale, hydrogramme, résidu et ressaut hydraulique.',
      'Matériaux : éprouvette ASTM E8, presets alliages (Ti-6Al-4V, Al 7075-T6, AISI 316L), loi Ramberg-Osgood / Hollomon, critère de Considère et surface J₂ (Von Mises / Tresca).',
      'Projets sauvegardés sur votre appareil (avec export en tableur ou fichier texte) et bibliothèque d’équations recalculées en direct.',
    ],
    workflowSteps: [
      'Choisissez votre discipline dans la barre latérale (Geotechnical, Hydraulics ou Materials).',
      'Suivez les 5 onglets numérotés en haut : 1. Géométrie/Milieu → 2. Lois & conditions aux limites → 3. Solveur/Convergence → 4. Résultats visuels → 5. Comparaison.',
      'Dans l’étape 5 (Compare), enregistrez votre jeu de paramètres pour le recharger ou l’exporter depuis « Saved Projects & Runs ».',
    ],
    inputs: [
      'Géotechnique : hauteur H (m), angle β (°), profondeur de nappe (m), r_u, surcharge q (kPa), kh/kv, c′ (kPa), φ′ (°), renforcements.',
      'Hydraulique : longueur de bief (m), pente, largeur b (m), fruit z, hauteur de seuil, débit Q_peak (m³/s), coefficient n de Manning.',
      'Matériaux : longueur utile L0 (mm), largeur w, épaisseur t, module E (GPa), limite σ_0.2 (MPa), coefficients K et n, température (K).',
    ],
    howToRun:
      'Les résultats se recalculent instantanément dès que vous déplacez un curseur ou modifiez un champ.',
    howToReadResults:
      'En Géotechnique, vérifiez le coefficient de sécurité Bishop FoS (seuil nominal ≥ 1,30) et l’enveloppe τf = c′ + σ′ tan(φ′). En Hydraulique, contrôlez la hauteur normale yn, le nombre de Froude Fr (fluvial < 1, torrentiel > 1), la revanche (freeboard) et CFL. En Matériaux, lisez UTS, σ_0.2, la striction εu et la ténacité UT.',
    precautions: [
      'Les modèles du Lab 2 sont des formules simplifiées à but pédagogique : par exemple, la stabilité est estimée à partir du coefficient de Bishop, sans modélisation complète du sol en éléments finis.',
      'Vos essais sauvegardés restent sur cet appareil, dans ce navigateur ; exportez-les (fichier tableur ou texte) pour les conserver durablement.',
    ],
    directLinks: [
      { label: 'Géotechnique', to: '/lab2/geotech' },
      { label: 'Hydraulique', to: '/lab2/hydraulics' },
      { label: 'Matériaux', to: '/lab2/materials' },
      { label: 'Équations live', to: '/lab2/library' },
    ],
  },
  {
    id: 'lab3',
    badge: 'LAB 03',
    tabLabel: 'Lab 3 · Pédagogie',
    title: 'Apprentissage adaptatif, Enseignant & 5 simulateurs',
    route: '/lab3/adaptive-hub',
    objective:
      'Combiner parcours d’apprentissage adaptatif (diagnostic, exercices corrigés, graphe de connaissances), pilotage enseignant et 5 simulateurs scientifiques interactifs.',
    features: [
      'Espace Apprenant (6 vues) : Mon parcours (révisions espacées), Diagnostic QCM (flambement, Terzaghi, hyperstaticité), Exercices, Évaluation pas à pas, Schéma des prérequis, Progression.',
      'Espace Enseignant (4 vues) : Tableau de bord cohortes, Classes, Gestion des séances UE-GC302 (verrouillage/ajout), Suivi individuel.',
      '5 Laboratoires interactifs : Mathématiques (oscillateur de Van der Pol), Physique (ondes et interférences), Robotique (bras articulé), Calcul scientifique (résolution de grands systèmes), Mécanique (bielle-manivelle).',
    ],
    workflowSteps: [
      'Démarrez sur « Centre d’Apprentissage Adaptatif » pour repérer les notions fragiles (ex. longueur de flambement Lk) et lancer une révision ou un exercice ciblé.',
      'Passez le Diagnostic QCM puis résolvez un exercice dans « Évaluation et Correction » : saisissez vos grandeurs numériques en unités SI et vérifiez l’écart toléré.',
      'Utilisez le Graphe des Connaissances pour débloquer les prérequis, puis manipulez les 5 simulateurs dans la section « Laboratoires ».',
    ],
    inputs: [
      'Réponses QCM (diagnostic) et valeurs numériques SI dans les exercices (réactions, moments, flèches, nombre de Froude, contrainte de Von Mises).',
      'Paramètres des simulateurs (frottement, fréquence et forçage en Maths ; méthode de résolution choisie en Calcul scientifique ; position cible en Robotique).',
    ],
    howToRun:
      'Dans les exercices, cliquez sur « Évaluer » pour comparer vos réponses aux valeurs de référence. Dans les simulateurs, ajustez les curseurs puis lancez le calcul pour voir la courbe évoluer.',
    howToReadResults:
      'L’évaluation indique le score par métrique (/20), l’erreur relative (%) par rapport à la tolérance et propose une formule d’indice. Le Graphe des Connaissances colore chaque concept selon votre maîtrise (%).',
    precautions: [
      'Les cohortes, profils étudiants et scores initiaux affichés dans l’espace Enseignant sont des données pédagogiques de démonstration stockées localement dans votre navigateur.',
      'Votre progression et les exercices ajoutés restent sur cet appareil : ils ne sont pas synchronisés entre appareils.',
    ],
    directLinks: [
      { label: 'Mon parcours d’apprentissage', to: '/lab3/adaptive-hub' },
      { label: 'Diagnostic QCM', to: '/lab3/diagnostic' },
      { label: 'Graphe prérequis', to: '/lab3/knowledge-graph' },
      { label: 'Labo Maths', to: '/lab3/lab-math' },
    ],
  },
  {
    id: 'lab4',
    badge: 'LAB 04',
    tabLabel: 'Lab 4 · Validation',
    title: 'Espace transversal, Validation V&V & Documentation technique',
    route: '/lab4/dashboard',
    objective:
      'Vérifier la justesse des solveurs par comparaison à des benchmarks analytiques (NAFEMS, MMS), tracer les exécutions, gérer les unités SI et consulter la documentation technique interne.',
    features: [
      'Validation V&V (/lab4/validation) : cas de référence NAFEMS et solutions manufacturées avec tolérance, erreur relative (%) et graphique interactif de convergence de maillage.',
      'Historique (/lab4/history) : journal filtrable d’exécutions archivées avec empreinte de reproductibilité et bouton de rejeu.',
      'Import / Export (/lab4/io) : interface de gestion des maillages/archives (STEP, Gmsh, VTK, HDF5).',
      'Documentation technique (/lab4/docs) : 5 fiches internes (MEF, conventions de signes SI, SDK plugins, protocole GCI/NAFEMS, schémas HDF5) + convertisseur MPa ↔ Pa ↔ kPa ↔ psi.',
      'Profil & Préférences (/lab4/profile) : bascule SI Strict vs SI Ingénieur.',
    ],
    workflowSteps: [
      'Ouvrez « Validation V&V » et cliquez sur un cas benchmark pour inspecter son équation, la valeur de référence, la valeur solveur et sa courbe de convergence log/linéaire.',
      'Cliquez sur « Lancer la suite V&V » pour actualiser les contrôles et vérifier les statuts PASS / WARN.',
      'Consultez « Documentation » pour vérifier les conventions de signe des efforts N/V/M ou convertir des contraintes en SI Strict.',
    ],
    inputs: [
      'Filtres par statut/domaine, création manuelle d’un run dans l’Historique (laboratoire, solveur, nombre de nœuds), valeur en MPa dans le convertisseur SI et choix du système d’unités dans le Profil.',
    ],
    howToRun:
      'Dans Validation V&V, le bouton « Lancer la suite V&V » déclenche une nouvelle évaluation des cas tests. Dans l’Historique, chaque entrée dispose d’une action « Rejouer » qui crée un nouveau run horodaté.',
    howToReadResults:
      'Un cas test est marqué PASS lorsque ε_rel = |x_solveur − x_référence| / |x_référence| × 100 % reste sous la tolérance fixée (ex. ≤ 1,0 %). Survolez les courbes de convergence pour inspecter le résidu selon le nombre de DDL.',
    precautions: [
      'Les cas de référence et l’historique sont conservés sur votre appareil, dans ce navigateur : aucun gros calculateur extérieur n’est sollicité.',
    ],
    directLinks: [
      { label: 'Validation V&V', to: '/lab4/validation' },
      { label: 'Documentation SI', to: '/lab4/docs' },
      { label: 'Historique', to: '/lab4/history' },
      { label: 'Profil & Unités', to: '/lab4/profile' },
    ],
  },
  {
    id: 'lab5',
    badge: 'LAB 05',
    tabLabel: 'Lab 5 · Gouvernance',
    title: 'Recherche, Devoirs & Administration / Gouvernance IA',
    route: '/lab5/researcher-dashboard',
    objective:
      'Regrouper les outils avancés de pilotage : étude de sensibilité des paramètres, comparaison modèles-essais, registre de données, génération de devoirs et règles d’usage de l’IA.',
    features: [
      'Espace Chercheur (6 vues) : tableau de bord, projets, exploration expérimentale (tirage des paramètres et indices de Sobol), analyse comparative (modèle et essais), registre de données (contrôle d’intégrité et export), générateur de rapports.',
      'Espace Enseignant avancé (2 vues) : créateur de devoirs paramétrés et rapports pédagogiques de cohorte.',
      'Administration & Gouvernance (7 vues) : quotas, utilisateurs et rôles, extensions, moteurs de calcul, sources et licences, suivi de l’activité et règles d’usage de l’IA.',
    ],
    workflowSteps: [
      'Sélectionnez l’un des 3 espaces depuis le menu latéral ou supérieur (Chercheur, Enseignant, Administration).',
      'Dans « Expérimental / Sensibilité », réglez le nombre de tirages (32/64/128), la graine de départ, puis lancez l’étude.',
      'Dans « Données scientifiques », filtrez par format de fichier, vérifiez l’intégrité d’un fichier ou exportez le registre.',
      'Dans « Gouvernance IA » et « Plugins », activez ou désactivez les garde-fous et extensions enregistrées.',
    ],
    inputs: [
      'Nombre de tirages, graine de départ, nombre de calculs en parallèle, formulaires d’ajout de projet/devoir/utilisateur et réglages des règles IA.',
    ],
    howToRun:
      'Chaque module met à jour ses graphiques dès que vous validez un formulaire ou lancez une étude ; les données restent sur votre appareil.',
    howToReadResults:
      'Sur les courbes comparatives, confrontez le résultat du modèle aux mesures d’essai. Sur les diagrammes de sensibilité, repérez les paramètres qui influencent le plus le résultat.',
    precautions: [
      'Les indicateurs d’administration, les journaux et les contrôles affichés dans le Lab 5 sont des écrans de démonstration conservés sur votre appareil : aucun gros calcul distant n’est lancé depuis le navigateur.',
    ],
    directLinks: [
      { label: 'Espace Chercheur', to: '/lab5/researcher-dashboard' },
      { label: 'Sensibilité des paramètres', to: '/lab5/experimental' },
      { label: 'Créateur devoirs', to: '/lab5/assignment-creator' },
      { label: 'Gouvernance IA', to: '/lab5/ai-governance' },
    ],
  },
  {
    id: 'mvp',
    badge: 'Exercice guidé',
    tabLabel: 'Exercice guidé · La poutre',
    title: 'La poutre, pas à pas (calcul envoyé au serveur)',
    route: '/mvp',
    objective:
      'Un exercice de référence sur la poutre : le calcul est envoyé au serveur du site, puis les diagrammes s’affichent. Un exercice à trous auto-corrigé permet de vérifier votre calcul à la main.',
    features: [
      'Formulaire strictement typé SI : Longueur L (m), Module d’Young E (Pa), Moment quadratique I (m⁴), Appuis (Poutre sur 2 appuis ou Console encastrée à gauche) et éditeur de charges (force ponctuelle, charge répartie).',
      'Vérification immédiate de vos valeurs avant l’envoi, puis calcul réel sur le serveur du site.',
      'Visualisations dédiées : cartes d’extrema (|V|max, |M|max, |v|max), diagrammes Effort tranchant V(x) et Moment fléchissant M(x), déformée amplifiée avec facteur automatique ou manuel.',
      'Exercice optionnel à trous (cas SS-01, SS-02, C-01, C-02) avec diagnostics ciblés sur erreurs de signe (D04) ou flèche nulle en bout de console (D05).',
    ],
    workflowSteps: [
      'Renseignez L, E, I en unités SI strictes (m, Pa, m⁴) et sélectionnez la configuration d’appuis.',
      'Ajoutez ou modifiez vos charges dans l’éditeur (valeurs positives = descendantes).',
      'Cliquez sur « Lancer la simulation » : les courbes s’affichent uniquement après réponse valide du serveur.',
      'Complétez ensuite l’exercice à trous sous le formulaire pour tester votre calcul analytique à la main.',
    ],
    inputs: [
      'L > 0 (m), E > 0 (Pa, ex. 2e11 pour 200 GPa), I > 0 (m⁴, ex. 8e-5).',
      'Appui : poutre sur 2 appuis simples, ou console encastrée à gauche.',
      'Charges : force ponctuelle (N, position x dans [0, L]) et/ou charge répartie uniforme (N/m, intervalle [start, end] dans [0, L]).',
    ],
    howToRun:
      'Cliquez sur « Lancer la simulation » : le calcul part vers le serveur du site. En cas d’erreur ou d’indisponibilité, un message clair s’affiche — aucun résultat n’est fabriqué.',
    howToReadResults:
      'Vérifiez d’abord le badge de validation et l’identifiant de simulation. Lisez les extrema |V|max (N), |M|max (N·m) et |v|max (m, positive vers le bas), puis ajustez le facteur d’amplification de la déformée sans confondre géométrie amplifiée et valeur réelle en mètres.',
    precautions: [
      'Toutes les grandeurs doivent être saisies en SI Strict (Pa et N, et non MPa ou kN) : saisir 200 au lieu de 200e9 Pa fausserait la flèche d’un facteur 10⁹.',
      'Contrairement au Lab 1, qui dispose d’un tuteur intégré, l’exercice guidé n’a pas encore de fenêtre de discussion avec le tuteur.',
    ],
    directLinks: [
      { label: 'Ouvrir l’exercice guidé', to: '/mvp' },
    ],
  },
];

export const COURSE_TOPICS: readonly CourseTopicEntry[] = [
  {
    id: 'rdm',
    topic: 'Résistance des matériaux',
    availability: 'available',
    availabilityLabel: 'Disponible dans /bibliotheque/',
    repoStatus:
      '18 PDF vérifiés dans bibliotheque/02_Statique_Mecanique_RDM/ (polycopié français complet Univ. Biskra + notes MIT 2.080J & 16.20 : contrainte, déformation, torsion, poutres, énergie, plasticité).',
    frontendAccess:
      'Fiches analytiques de poutres utilisées par le serveur + formules et résumés dans Lab 1 (/lab1/library), Lab 2 (/lab2/library) et Lab 3 (exercices EX-RDM-11).',
    exactPaths: [
      'bibliotheque/02_Statique_Mecanique_RDM/RDM_Cours/Résistance_des_matériaux_Univ_Biskra.pdf',
      'bibliotheque/02_Statique_Mecanique_RDM/Mecanique_Structures_MIT_2.080J/',
    ],
    howToUse:
      'Sur le dépôt, ouvrez le dossier 02_Statique_Mecanique_RDM/ ou cherchez « RDM » dans bibliotheque/00_Catalogue_General/StructuraLab_Catalogue_General.csv. Dans l’application web, révisez les exercices RDM dans Lab 3 et les fiches de flexion dans Lab 1.',
    targetLink: { label: 'Exercices RDM (Lab 3)', to: '/lab3/exercises' },
  },
  {
    id: 'mecanique-structures',
    topic: 'Mécanique des structures',
    availability: 'available',
    availabilityLabel: 'Disponible dans /bibliotheque/',
    repoStatus:
      'Couvert dans bibliotheque/02_Statique_Mecanique_RDM/ (MIT 2.080J : stabilité élastique, flambement de colonnes, méthodes énergétiques) et bibliotheque/08_Dynamique_Physique/Dynamique_Structures/ (3 polycopiés EMSE, Batna 2).',
    frontendAccess:
      'Présent dans Lab 1 (/lab1/library : Timoshenko Elastic Stability, SL-NOTE-042) et dans le graphe des connaissances de Lab 3 (/lab3/knowledge-graph).',
    exactPaths: [
      'bibliotheque/02_Statique_Mecanique_RDM/Mecanique_Structures_MIT_2.080J/Lecture_9_Stability_of_Elastic_Structures.pdf',
      'bibliotheque/08_Dynamique_Physique/Dynamique_Structures/',
    ],
    howToUse:
      'Pour la stabilité et le flambement, associez le cours MIT 2.080J (Lectures 8–10) aux tests de flambement λcr dans le Lab 1 (PRJ-172).',
    targetLink: { label: 'Bibliothèque Lab 1', to: '/lab1/library' },
  },
  {
    id: 'poutres-portiques',
    topic: 'Analyse des poutres et des portiques',
    availability: 'available',
    availabilityLabel: 'Disponible dans /bibliotheque/',
    repoStatus:
      'Couvert par bibliotheque/03_Analyse_Structures/Structures_Hyperstatiques/Calcul_des_structures_hyperstatiques_Cours_et_exercices_USTO.pdf, les Lectures 4–5 du MIT 2.080J, et les 4 fiches analytiques de poutres (bibliotheque/fiches_scientifiques/).',
    frontendAccess:
      'Simulateur complet de portique 2 travées dans Lab 1 (/lab1/lab-structural), poutre API v1.0 + exercice SS-01 → C-02 sur /mvp, et note SL-NOTE-042 dans /lab1/library.',
    exactPaths: [
      'bibliotheque/03_Analyse_Structures/Structures_Hyperstatiques/Calcul_des_structures_hyperstatiques_Cours_et_exercices_USTO.pdf',
      'bibliotheque/fiches_scientifiques/beam_ss_point_centre.md',
    ],
    howToUse:
      'Étudiez les méthodes des forces/déplacements dans le polycopié USTO, puis reproduisez les cas simples sur /mvp et les portiques continus hyperstatiques dans le Lab 1.',
    targetLink: { label: 'Ouvrir Labo Structures', to: '/lab1/lab-structural' },
  },
  {
    id: 'elements-finis',
    topic: 'Éléments finis',
    availability: 'available',
    availabilityLabel: 'Disponible dans /bibliotheque/',
    repoStatus:
      '13 PDF de cours dans bibliotheque/04_Methode_Elements_Finis/ (CMAP, Univ. Toulouse, élasticité plane, MIT 2.092 & 2.094 Bathe) + 14 devoirs/corrigés dans bibliotheque/12_TD_Exercices_Corriges/Problem_Sets_MIT_2.092 et 2.094.',
    frontendAccess:
      'Formulations MEF (matrices B, D, quadrature de Gauss, Timoshenko) et protocole V&V NAFEMS dans Lab 4 (/lab4/docs et /lab4/validation).',
    exactPaths: [
      'bibliotheque/04_Methode_Elements_Finis/MEF_Cours_FR/Introduction_à_la_méthode_des_Éléments_Finis_CMAP.pdf',
      'bibliotheque/04_Methode_Elements_Finis/MEF_MIT_2.092/Lecture_5_Finite_Element_Formulation.pdf',
    ],
    howToUse:
      'Commencez par le cours CMAP ou Toulouse pour les bases variationnelles, puis passez aux devoirs corrigés MIT 2.092/2.094 et vérifiez la convergence de maillage dans Lab 4.',
    targetLink: { label: 'Docs MEF & V&V (Lab 4)', to: '/lab4/docs' },
  },
  {
    id: 'methodes-numeriques',
    topic: 'Méthodes numériques',
    availability: 'available',
    availabilityLabel: 'Disponible dans /bibliotheque/',
    repoStatus:
      '2 polycopiés d’analyse numérique (Univ. Béchar, Univ. Lyon 1) dans bibliotheque/05_Methodes_Numeriques/, 2 documentations logicielles (SciPy Lecture Notes, SymPy 1.14) dans 16_Documentations_Logiciels/, et 2 articles PINNs (arXiv) dans 15_Articles_Theses/.',
    frontendAccess:
      'Simulateurs numériques interactifs dans Lab 3 : intégrateurs ODE RK45/Radau/BDF4 (/lab3/lab-math) et solveurs creux GMRES/BiCGSTAB/CG (/lab3/lab-hpc).',
    exactPaths: [
      'bibliotheque/05_Methodes_Numeriques/Analyse_Numerique/Analyse_numérique_Univ_Lyon_1.pdf',
      'bibliotheque/05_Methodes_Numeriques/Analyse_Numerique/Analyse_numérique_Cours_et_exercices_Bechar.pdf',
    ],
    howToUse:
      'Utilisez les polycopiés Lyon 1 / Béchar pour les schémas d’intégration et systèmes linéaires, et expérimentez le préconditionnement dans le Labo Calcul Scientifique de Lab 3.',
    targetLink: { label: 'Labo Calcul & Maths (Lab 3)', to: '/lab3/lab-hpc' },
  },
  {
    id: 'structures-metalliques',
    topic: 'Structures métalliques',
    availability: 'partial',
    availabilityLabel: 'Extrait démo uniquement (absent du dépôt PDF)',
    repoStatus:
      'Aucun cours de construction métallique (06_Genie_Civil_Materiaux = 0 document) ni norme Eurocode 3 / CM66 / CCM97 complète dans bibliotheque/ (normes protégées volontairement exclues selon le rapport §6).',
    frontendAccess:
      'Le catalogue du Lab 1 (/lab1/library) contient une fiche synthétique de démonstration (EN 1993-1-1 §6.2.5 sur la résistance plastique Mc,Rd) ainsi que des profilés IPE 240–360 et HEB 300 (S275/S355/S460) dans le Labo Structures.',
    exactPaths: [
      'bibliotheque/00_Catalogue_General/StructuraLab_Rapport_Bibliotheque.md (§6 Ressources payantes non téléchargées)',
    ],
    howToUse:
      'Appuyez-vous sur les cours de RDM et flambement (02_Statique_Mecanique_RDM/) pour les bases théoriques, et utilisez la fiche EN 1993-1-1 du Lab 1 uniquement comme rappel pédagogique (non comme texte normatif complet).',
    targetLink: { label: 'Voir fiche EN 1993-1-1 (Lab 1)', to: '/lab1/library' },
  },
  {
    id: 'beton-arme',
    topic: 'Béton armé',
    availability: 'missing',
    availabilityLabel: 'Non disponible dans la bibliothèque actuelle',
    repoStatus:
      '0 document dans bibliotheque/06_Genie_Civil_Materiaux/ et 0 document dans bibliotheque/07_Normes_Reglementations/ (Eurocode 2 et BAEL absents ; identifié comme manque à combler pour une vague 4 dans StructuraLab_Rapport_Bibliotheque.md §8).',
    frontendAccess:
      'Aucun module de calcul ni fiche de cours Béton armé n’est présent dans les 5 Labs actuels.',
    exactPaths: [
      'bibliotheque/00_Catalogue_General/StructuraLab_Rapport_Bibliotheque.md (§2 & §8)',
    ],
    howToUse:
      'Ne cherchez pas de dimensionnement béton armé dans cette version de StructuraLab ; utilisez les cours de RDM (02_Statique_Mecanique_RDM/) pour les diagrammes N/V/M généraux et consultez des sources externes libres pour le BAEL/Eurocode 2.',
  },
];

export const SIMULATION_PIPELINE = [
  {
    step: '1',
    title: 'Définir la géométrie',
    detail:
      'Positionnez les nœuds en mètres (X, Z) dans Lab 1 ou fixez directement la portée L (m) sur /mvp. Vérifiez l’orientation des axes : X horizontal le long de la poutre, Z vertical.',
  },
  {
    step: '2',
    title: 'Matériaux & propriétés de section',
    detail:
      'Renseignez le module d’Young E (rigidité axiale et flexionnelle) et le moment quadratique I (inertie de flexion). Sur /mvp, E est en Pa (ex. 200e9) et I en m⁴ (ex. 8e-5) ; dans Lab 1, sélectionnez directement un profilé IPE/HEB et une nuance S275/S355/S460.',
  },
  {
    step: '3',
    title: 'Conditions d’appui',
    detail:
      'Bloquez les translations/rotations nécessaires pour empêcher tout mouvement de corps rigide : appui simple (Uy bloqué), articulation (Ux, Uy bloqués), encastrement (Ux, Uy, Rz bloqués). Sur /mvp, choisissez entre Poutre sur 2 appuis (simply_supported) et Console (cantilever).',
  },
  {
    step: '4',
    title: 'Types de charges & combinaisons',
    detail:
      'Appliquez des forces ponctuelles (en N sur /mvp, kN dans Lab 1), des charges réparties uniformes (N/m ou kN/m) ou des moments nodaux (Lab 1). Attention à la convention : sur /mvp, une charge positive est dirigée vers le bas.',
  },
  {
    step: '5',
    title: 'Vérifier les unités SI',
    detail:
      'L’exercice guidé (/mvp) demande les unités SI strictes (m, Pa, m⁴, N). Les Labs 1 à 4 utilisent surtout les unités d’ingénieur (mm, kN, kN·m, MPa) ; le Lab 4 propose un convertisseur rapide entre les deux.',
  },
  {
    step: '6',
    title: 'Lancer et contrôler le calcul',
    detail:
      'Sur l’exercice guidé, cliquez sur « Lancer la simulation » : le calcul part vers le serveur du site, et en cas d’erreur aucun diagramme factice ne s’affiche. Dans le Lab 1, surveillez l’indicateur de convergence et l’équilibre des réactions.',
  },
];
