export type ViewId =
  | 'dashboard'
  | 'profile'
  | 'notifications'
  | 'history'
  | 'io'
  | 'validation'
  | 'docs';

export type UnitSystem = 'si_strict' | 'si_engineer';

export interface UserProfile {
  fullName: string;
  role: string;
  institution: string;
  department: string;
  email: string;
  orcid: string;
  unitSystem: UnitSystem;
  significantDigits: number;
  notation: 'fixed' | 'scientific' | 'engineering';
  defaultSolver: 'PETSc GMRES' | 'MUMPS Direct' | 'CG Precond. ICC' | 'Newton-Raphson';
  defaultTolerance: string;
  maxIterations: number;
  exportFormat: 'VTK (.vtu)' | 'LaTeX IMRaD (.tex)' | 'HDF5 (.h5)' | 'CSV (.csv)';
  notifySolverDone: boolean;
  notifyPedagogyAlerts: boolean;
  notifyValidationFail: boolean;
  autoArchiveRuns: boolean;
}

export type NotificationCategory = 'solver' | 'pedagogy' | 'validation' | 'system';

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  sourceLabel: string;
  timestampLabel: string;
  createdAt: string;
  title: string;
  summary: string;
  details: string;
  severity: 'success' | 'warning' | 'error' | 'info';
  read: boolean;
  targetView: ViewId;
  targetRefId?: string;
}

/**
 * 'Brouillon' désigne une fiche créée localement SANS qu'aucun solveur
 * ait été exécuté : ses métriques sont vides ou reprises telles quelles
 * de la fiche source, jamais présentées comme un résultat calculé.
 */
export type ExperimentStatus = 'Convergé' | 'Limite' | 'Divergé' | 'Brouillon';

export interface ConvergencePoint {
  step: number;
  residual: number;
  reference?: number;
}

export interface ExperimentRun {
  id: string;
  labCode: string;
  labName: string;
  module: string;
  title: string;
  solver: string;
  meshNodes: number;
  meshElements: number;
  durationSec: number;
  iterations: number;
  finalResidual: number;
  status: ExperimentStatus;
  statusNote: string;
  /** Primary scalar metric stored in SI Strict base (Pa, m, or dimensionless) */
  primaryMetricLabel: string;
  primaryMetricValueSi: number;
  primaryMetricKind: 'stress' | 'length' | 'force' | 'ratio';
  executedAt: string;
  author: string;
  parameters: Record<string, string>;
  convergence: ConvergencePoint[];
  checksum: string;
}

export interface ImportRecord {
  id: string;
  filename: string;
  format: '.msh' | '.step' | '.iges' | '.inp' | '.csv' | '.json';
  sizeBytes: number;
  importedAt: string;
  status: 'Validé' | 'Reçu — non validé' | 'Avertissement' | 'Erreur';
  nodes?: number;
  elements?: number;
  previewText: string;
  notes: string;
}

export interface ExportRecord {
  id: string;
  filename: string;
  format: 'vtu' | 'tex' | 'csv' | 'json' | 'h5';
  sizeLabel: string;
  createdAt: string;
  status: 'Prêt' | 'Archivé';
  sourceRunId: string;
  description: string;
  contentGenerator: 'vtu' | 'tex' | 'csv' | 'json';
}

export interface ValidationCase {
  id: string;
  code: string;
  title: string;
  domain: 'Structures' | 'Géotechnique' | 'Hydraulique' | 'Calcul';
  standard: string;
  referenceLabel: string;
  referenceValue: number;
  unitKind: 'stress' | 'length' | 'ratio';
  solverValue: number;
  relativeErrorPct: number;
  tolerancePct: number;
  status: 'PASS' | 'WARN' | 'FAIL';
  lastRunAt: string;
  description: string;
  equation: string;
  meshConvergence: {
    dofs: number;
    errorPct: number;
  }[];
}

export interface DocArticle {
  id: string;
  category: 'FORMULATIONS' | 'CONVENTIONS SI' | 'SDK PLUGINS' | 'VALIDATION' | 'SCHÉMAS HDF5';
  title: string;
  excerpt: string;
  readTime: string;
  version: string;
  updatedAt: string;
  sections: {
    heading: string;
    body: string;
    equation?: string;
    code?: string;
    codeLang?: string;
  }[];
}
