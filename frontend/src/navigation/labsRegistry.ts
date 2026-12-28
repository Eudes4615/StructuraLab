import type { AppRoute as Lab1Route } from '../labs/lab1/types';
import type { WorkspaceSection as Lab2Section } from '../labs/lab2/types';
import type { ScreenId as Lab3Screen } from '../labs/lab3/types';
import type { ViewId as Lab4View } from '../labs/lab4/types/structuralab';
import type { RouteId as Lab5Route } from '../labs/lab5/types';

export const LAB1_ROUTES: readonly Lab1Route[] = [
  'dashboard',
  'projects',
  'library',
  'ai-tutor',
  'learning',
  'research',
  'teacher',
  'admin',
  'lab-structural',
  'lab-geotech',
  'lab-hydraulics',
  'lab-materials',
  'lab-math',
  'lab-robotics',
];

export const LAB2_SECTIONS: readonly Lab2Section[] = [
  'dashboard',
  'projects',
  'library',
  'geotech',
  'hydraulics',
  'materials',
];

export const LAB3_SCREENS: readonly Lab3Screen[] = [
  'adaptive-hub',
  'diagnostic',
  'exercises',
  'evaluation',
  'knowledge-graph',
  'progress',
  'teacher-dashboard',
  'classes',
  'courses',
  'students',
  'lab-math',
  'lab-physics',
  'lab-robotics',
  'lab-hpc',
  'lab-mechanics',
];

export const LAB4_VIEWS: readonly Lab4View[] = [
  'dashboard',
  'profile',
  'notifications',
  'history',
  'io',
  'validation',
  'docs',
];

export const LAB5_ROUTES: readonly Lab5Route[] = [
  'main-dashboard',
  'researcher-dashboard',
  'research-projects',
  'experimental',
  'comparative',
  'scientific-data',
  'report-generator',
  'assignment-creator',
  'pedagogical-reports',
  'platform-admin',
  'users-roles',
  'plugins-center',
  'scientific-engines',
  'sources-licenses',
  'observability',
  'ai-governance',
];

export interface UnifiedLabEntry {
  id: 'lab1' | 'lab2' | 'lab3' | 'lab4' | 'lab5' | 'mvp';
  index: string;
  code: string;
  domain: string;
  title: string;
  shortTitle: string;
  path: string;
  defaultPath: string;
  summary: string;
  codeToneClass: string;
  hoverBorderClass: string;
  quickLinks: Array<{ label: string; to: string }>;
  note?: string;
}

export const UNIFIED_LABS: readonly UnifiedLabEntry[] = [
  {
    id: 'lab1',
    index: '01',
    code: 'LAB 1',
    domain: 'Mécanique des structures',
    title: 'Mécanique des structures & Workbench',
    shortTitle: 'Lab 1 · Structures',
    path: '/lab1',
    defaultPath: '/lab1/lab-structural',
    summary:
      'Solveur éléments finis 2D déterministe (N/V/M, contraintes Von Mises, déformée), comparaison de scénarios, projets, bibliothèque scientifique et tuteur IA.',
    codeToneClass: 'text-light-primary dark:text-dark-primary',
    hoverBorderClass: 'hover:border-light-primary/60 dark:hover:border-dark-primary/60',
    quickLinks: [
      { label: 'Labo structures', to: '/lab1/lab-structural' },
      { label: 'Tableau de bord', to: '/lab1/dashboard' },
      { label: 'Projets', to: '/lab1/projects' },
      { label: 'Bibliothèque', to: '/lab1/library' },
      { label: 'Tuteur IA', to: '/lab1/ai-tutor' },
    ],
    note: 'Le tuteur IA appelle POST /api/tutor (dépend de GEMINI_API_KEY côté serveur).',
  },
  {
    id: 'lab2',
    index: '02',
    code: 'LAB 2',
    domain: 'Multi-physique appliquée',
    title: 'Géotechnique, Hydraulique & Matériaux',
    shortTitle: 'Lab 2 · Multi-physique',
    path: '/lab2',
    defaultPath: '/lab2/geotech',
    summary:
      'Workbench 5 étapes pour la stabilité de pente (Bishop/Mohr-Coulomb), l’hydraulique à surface libre (Manning/Froude) et les lois de comportement matériaux.',
    codeToneClass: 'text-light-tertiary dark:text-dark-tertiary',
    hoverBorderClass: 'hover:border-light-tertiary/60 dark:hover:border-dark-tertiary/60',
    quickLinks: [
      { label: 'Géotechnique', to: '/lab2/geotech' },
      { label: 'Hydraulique', to: '/lab2/hydraulics' },
      { label: 'Matériaux', to: '/lab2/materials' },
      { label: 'Projets', to: '/lab2/projects' },
      { label: 'Bibliothèque', to: '/lab2/library' },
    ],
  },
  {
    id: 'lab3',
    index: '03',
    code: 'LAB 3',
    domain: 'Pédagogie scientifique',
    title: 'Apprentissage adaptatif & Sciences',
    shortTitle: 'Lab 3 · Pédagogie',
    path: '/lab3',
    defaultPath: '/lab3/adaptive-hub',
    summary:
      'Hub d’apprentissage adaptatif, diagnostic cognitif, exercices, graphe des connaissances, espace enseignant et 5 laboratoires (Maths, Physique, Robotique, HPC, Mécanique).',
    codeToneClass: 'text-light-secondary dark:text-dark-secondary',
    hoverBorderClass: 'hover:border-light-secondary/60 dark:hover:border-dark-secondary/60',
    quickLinks: [
      { label: 'Hub adaptatif', to: '/lab3/adaptive-hub' },
      { label: 'Diagnostic', to: '/lab3/diagnostic' },
      { label: 'Enseignant', to: '/lab3/teacher-dashboard' },
      { label: 'Labo Maths', to: '/lab3/lab-math' },
      { label: 'Labo Robotique', to: '/lab3/lab-robotics' },
    ],
  },
  {
    id: 'lab4',
    index: '04',
    code: 'LAB 4',
    domain: 'Vérification & Validation',
    title: 'Espace transversal & Validation V&V',
    shortTitle: 'Lab 4 · Validation',
    path: '/lab4',
    defaultPath: '/lab4/dashboard',
    summary:
      'Validation scientifique NAFEMS, historique reproductible des expériences, imports/exports (STEP, Gmsh, VTK, HDF5), notifications, profil SI et documentation.',
    codeToneClass: 'text-light-success dark:text-dark-success',
    hoverBorderClass: 'hover:border-light-success/60 dark:hover:border-dark-success/60',
    quickLinks: [
      { label: 'Tableau de bord', to: '/lab4/dashboard' },
      { label: 'Validation V&V', to: '/lab4/validation' },
      { label: 'Historique', to: '/lab4/history' },
      { label: 'Import / Export', to: '/lab4/io' },
      { label: 'Documentation', to: '/lab4/docs' },
    ],
  },
  {
    id: 'lab5',
    index: '05',
    code: 'LAB 5',
    domain: 'Recherche & Gouvernance',
    title: 'Recherche, Pédagogie & Gouvernance IA',
    shortTitle: 'Lab 5 · Gouvernance',
    path: '/lab5',
    defaultPath: '/lab5/researcher-dashboard',
    summary:
      'Tableau de bord chercheur, analyse Sobol/comparative, rapports scientifiques, devoirs pédagogiques, administration, registre des moteurs/plugins et gouvernance IA.',
    codeToneClass: 'text-sky-700 dark:text-sky-400',
    hoverBorderClass: 'hover:border-sky-600/60 dark:hover:border-sky-400/60',
    quickLinks: [
      { label: 'Chercheur', to: '/lab5/researcher-dashboard' },
      { label: 'Analyse comparative', to: '/lab5/comparative' },
      { label: 'Devoirs', to: '/lab5/assignment-creator' },
      { label: 'Administration', to: '/lab5/platform-admin' },
      { label: 'Gouvernance IA', to: '/lab5/ai-governance' },
    ],
  },
  {
    id: 'mvp',
    index: '06',
    code: 'MVP v1.0',
    domain: 'Contrat analytique SI',
    title: 'Laboratoire poutre API v1.0 & Exercice P4-A2',
    shortTitle: 'MVP Poutre',
    path: '/mvp',
    defaultPath: '/mvp',
    summary:
      'Interface initiale du dépôt reliée au contrat API v1.0 (POST /simulate), visualisations SVG V/M/déformée et exercice optionnel à trous SS-01 → C-02.',
    codeToneClass: 'text-light-on-surface-variant dark:text-dark-on-surface-variant',
    hoverBorderClass: 'hover:border-light-primary/60 dark:hover:border-dark-primary/60',
    quickLinks: [
      { label: 'Ouvrir le laboratoire MVP', to: '/mvp' },
    ],
    note: 'Relié aux endpoints backend POST /simulate et POST /tutor/ask (contrat v1.0).',
  },
];
