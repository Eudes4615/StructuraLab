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
  code: string;
  title: string;
  shortTitle: string;
  path: string;
  defaultPath: string;
  summary: string;
  accentClass: string;
  badgeClass: string;
  quickLinks: Array<{ label: string; to: string }>;
  note?: string;
}

export const UNIFIED_LABS: readonly UnifiedLabEntry[] = [
  {
    id: 'lab1',
    code: 'LAB 1',
    title: 'Mécanique des structures & Workbench',
    shortTitle: 'Lab 1 · Structures',
    path: '/lab1',
    defaultPath: '/lab1/lab-structural',
    summary:
      'Solveur éléments finis 2D déterministe (N/V/M, contraintes Von Mises, déformée), comparaison de scénarios, projets, bibliothèque scientifique et tuteur IA.',
    accentClass: 'border-l-4 border-l-light-primary dark:border-l-dark-primary',
    badgeClass: 'bg-light-primary/10 text-light-primary dark:bg-dark-primary/15 dark:text-dark-primary',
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
    code: 'LAB 2',
    title: 'Géotechnique, Hydraulique & Matériaux',
    shortTitle: 'Lab 2 · Multi-physique',
    path: '/lab2',
    defaultPath: '/lab2/geotech',
    summary:
      'Workbench 5 étapes pour la stabilité de pente (Bishop/Mohr-Coulomb), l’hydraulique à surface libre (Manning/Froude) et les lois de comportement matériaux.',
    accentClass: 'border-l-4 border-l-light-tertiary dark:border-l-dark-tertiary',
    badgeClass: 'bg-light-tertiary/10 text-light-tertiary dark:bg-dark-tertiary/15 dark:text-dark-tertiary',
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
    code: 'LAB 3',
    title: 'Apprentissage adaptatif & Sciences',
    shortTitle: 'Lab 3 · Pédagogie',
    path: '/lab3',
    defaultPath: '/lab3/adaptive-hub',
    summary:
      'Hub d’apprentissage adaptatif, diagnostic cognitif, exercices, graphe des connaissances, espace enseignant et 5 laboratoires (Maths, Physique, Robotique, HPC, Mécanique).',
    accentClass: 'border-l-4 border-l-light-secondary dark:border-l-dark-secondary',
    badgeClass: 'bg-light-secondary/10 text-light-secondary dark:bg-dark-secondary/15 dark:text-dark-secondary',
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
    code: 'LAB 4',
    title: 'Espace transversal & Validation V&V',
    shortTitle: 'Lab 4 · Validation',
    path: '/lab4',
    defaultPath: '/lab4/dashboard',
    summary:
      'Validation scientifique NAFEMS, historique reproductible des expériences, imports/exports (STEP, Gmsh, VTK, HDF5), notifications, profil SI et documentation.',
    accentClass: 'border-l-4 border-l-light-success dark:border-l-dark-success',
    badgeClass: 'bg-light-success/10 text-light-success dark:bg-dark-success/15 dark:text-dark-success',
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
    code: 'LAB 5',
    title: 'Recherche, Pédagogie & Gouvernance IA',
    shortTitle: 'Lab 5 · Gouvernance',
    path: '/lab5',
    defaultPath: '/lab5/researcher-dashboard',
    summary:
      'Tableau de bord chercheur, analyse Sobol/comparative, rapports scientifiques, devoirs pédagogiques, administration, registre des moteurs/plugins et gouvernance IA.',
    accentClass: 'border-l-4 border-l-sky-600 dark:border-l-sky-400',
    badgeClass: 'bg-sky-600/10 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300',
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
    code: 'MVP v1.0',
    title: 'Laboratoire poutre API v1.0 & Exercice P4-A2',
    shortTitle: 'MVP Poutre',
    path: '/mvp',
    defaultPath: '/mvp',
    summary:
      'Interface initiale du dépôt reliée au contrat API v1.0 (POST /simulate), visualisations SVG V/M/déformée et exercice optionnel à trous SS-01 → C-02.',
    accentClass: 'border-l-4 border-l-slate-500 dark:border-l-slate-400',
    badgeClass: 'bg-slate-500/10 text-slate-700 dark:bg-slate-400/15 dark:text-slate-300',
    quickLinks: [
      { label: 'Ouvrir le laboratoire MVP', to: '/mvp' },
    ],
    note: 'Le bouton de simulation requiert un backend exposant POST /simulate (non implémenté dans backend/app/main.py).',
  },
];
