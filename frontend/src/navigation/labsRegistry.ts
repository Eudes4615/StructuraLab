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
    title: 'Structures : poutres, portiques et appuis',
    shortTitle: 'Lab 1 · Structures',
    path: '/lab1',
    defaultPath: '/lab1/lab-structural',
    summary:
      'Construisez une structure, placez les appuis et les charges, puis observez les réactions, l’effort tranchant, le moment fléchissant et la déformation. Comparez plusieurs hypothèses avant de conclure.',
    codeToneClass: 'text-light-primary dark:text-dark-primary',
    hoverBorderClass: 'hover:border-light-primary/60 dark:hover:border-dark-primary/60',
    quickLinks: [
      { label: 'Labo structures', to: '/lab1/lab-structural' },
      { label: 'Tableau de bord', to: '/lab1/dashboard' },
      { label: 'Projets', to: '/lab1/projects' },
      { label: 'Bibliothèque', to: '/lab1/library' },
      { label: 'Tuteur IA', to: '/lab1/ai-tutor' },
    ],
    note: 'Le tuteur vous aide à interpréter vos résultats ; il ne remplace pas le calcul de la structure.',
  },
  {
    id: 'lab2',
    index: '02',
    code: 'LAB 2',
    domain: 'Multi-physique appliquée',
    title: 'Sol, eau et matériaux',
    shortTitle: 'Lab 2 · Multi-physique',
    path: '/lab2',
    defaultPath: '/lab2/geotech',
    summary:
      'Étudiez la stabilité d’une pente, l’écoulement de l’eau dans un canal et le comportement d’un matériau sous charge, avec les hypothèses et les unités visibles à chaque étape.',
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
    title: 'Apprendre à votre rythme',
    shortTitle: 'Lab 3 · Pédagogie',
    path: '/lab3',
    defaultPath: '/lab3/adaptive-hub',
    summary:
      'Suivez votre progression, identifiez les notions à retravailler et entraînez-vous avec des exercices corrigés en mathématiques, physique, robotique et mécanique.',
    codeToneClass: 'text-light-secondary dark:text-dark-secondary',
    hoverBorderClass: 'hover:border-light-secondary/60 dark:hover:border-dark-secondary/60',
    quickLinks: [
      { label: 'Mon parcours d’apprentissage', to: '/lab3/adaptive-hub' },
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
    title: 'Vérifier avant de conclure',
    shortTitle: 'Lab 4 · Validation',
    path: '/lab4',
    defaultPath: '/lab4/dashboard',
    summary:
      'Gardez une trace de vos essais, comparez vos résultats à des cas de référence et exportez vos calculs pour les relire ou les partager avec votre enseignant.',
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
    title: 'Projets, rapports et classe',
    shortTitle: 'Lab 5 · Gouvernance',
    path: '/lab5',
    defaultPath: '/lab5/researcher-dashboard',
    summary:
      'Organisez vos projets, comparez des variantes, préparez un rapport et créez des devoirs pour vos étudiants à partir des mêmes résultats vérifiés.',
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
    code: 'EXERCICE GUIDÉ',
    domain: 'Poutre isostatique',
    title: 'La poutre, pas à pas',
    shortTitle: 'Exercice guidé · La poutre',
    path: '/mvp',
    defaultPath: '/mvp',
    summary:
      'Un exercice court pour appliquer la théorie : choisissez la longueur, les appuis et la charge, puis lisez les diagrammes d’effort tranchant, de moment fléchissant et de déformation.',
    codeToneClass: 'text-light-on-surface-variant dark:text-dark-on-surface-variant',
    hoverBorderClass: 'hover:border-light-primary/60 dark:hover:border-dark-primary/60',
    quickLinks: [
      { label: 'Ouvrir l’exercice guidé', to: '/mvp' },
    ],
    note: 'Aucun résultat n’est inventé : si le calcul ne peut pas être envoyé, l’exercice l’explique clairement.',
  },
];
