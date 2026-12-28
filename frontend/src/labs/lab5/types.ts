export type WorkspaceId = 'overview' | 'researcher' | 'teacher' | 'admin';

export type RouteId =
  | 'main-dashboard'
  // Espace Chercheur (6)
  | 'researcher-dashboard'
  | 'research-projects'
  | 'experimental'
  | 'comparative'
  | 'scientific-data'
  | 'report-generator'
  // Espace Enseignant (2)
  | 'assignment-creator'
  | 'pedagogical-reports'
  // Administration (7)
  | 'platform-admin'
  | 'users-roles'
  | 'plugins-center'
  | 'scientific-engines'
  | 'sources-licenses'
  | 'observability'
  | 'ai-governance';

export interface RouteMeta {
  id: RouteId;
  workspace: WorkspaceId;
  sidebarLabel: string;
  tabLabel: string;
  headerTitle: string;
  footerMeta: string;
  isAccentSecondary?: boolean;
}

export interface ReproRun {
  id: string;
  study: string;
  projectCode: string;
  solver: string;
  fingerprintShort: string;
  fingerprintFull: string;
  status: 'Validé' | 'Vérifié';
  duration: string;
  cpuHours: number;
  date: string;
  author: string;
  convergenceTol: string;
}

export interface ResearchProject {
  id: string;
  code: string;
  status: 'Actif' | 'Calibration' | 'Archivé';
  title: string;
  description: string;
  team: string;
  doi?: string;
  linkedRoute: RouteId;
  linkedLabel: string;
  runsCount: number;
  storageGb: number;
  updatedAt: string;
}

export interface SobolParam {
  id: string;
  name: string;
  symbol: string;
  unit: string;
  range: string;
  min: number;
  max: number;
  s1: number;
  sT: number;
}

export interface LhsSamplePoint {
  index: number;
  kSatNorm: number;
  cohesion: number;
  safetyFactor: number;
  converged: boolean;
}

export interface BenchmarkPoint {
  strain: number;
  model: number;
  experimental: number;
  residual: number;
}

export interface ScientificDataset {
  id: string;
  filename: string;
  format: 'HDF5' | 'Parquet' | 'NetCDF';
  sizeGb: number;
  sizeLabel: string;
  integrity: 'Vérifié (CRC32)' | 'En attente';
  crc32: string;
  sha256: string;
  projectCode: string;
  units: string;
  records: string;
  updatedAt: string;
  fairScore: string;
}

export interface AssignmentItem {
  id: string;
  code: string;
  title: string;
  cohort: string;
  tolerance: string;
  variablesSummary: string;
  tutorPolicy: 'exam' | 'guided' | 'off';
  status: 'Brouillon' | 'Publié';
  dueDate: string;
  submissionsCount: number;
  totalStudents: number;
}

export interface StudentVariant {
  studentId: string;
  lengthM: number;
  loadKnM: number;
  profile: 'IPE 200' | 'IPE 240' | 'HEA 180';
  maxMomentKnM: number;
  inertiaCm4: number;
}

export interface GradeBucket {
  range: string;
  all: number;
  ingGc3: number;
  l3Meca: number;
  tone: 'error' | 'tertiary' | 'primary' | 'success';
}

export interface DeptQuota {
  id: string;
  name: string;
  code: string;
  usedGb: number;
  limitGb: number;
  status: 'Nominal' | 'Attention';
  activeUsers: number;
}

export interface SystemLogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'AUDIT' | 'ALERTE';
  service: string;
  message: string;
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: 'Chercheur / Enseignant' | 'Administrateur Labo' | 'Étudiant ING-GC3' | 'Étudiant L3-MECA' | 'Ingénieur Calcul';
  labs: string;
  auth: 'SSO + MFA' | 'SSO';
  status: 'Actif' | 'Suspendu';
  lastSeen: string;
}

export interface PluginExtension {
  id: string;
  name: string;
  version: string;
  signature: 'Signé' | 'Interne';
  status: 'Actif' | 'Désactivé';
  enabled: boolean;
  category: 'Lois matériaux' | 'Normes' | 'Maillage' | 'Export';
  description: string;
  sandbox: string;
  memoryLimitMb: number;
  maintainer: string;
}

export interface ScientificEngine {
  id: string;
  name: string;
  version: string;
  domain: string;
  allocation: string;
  status: 'En ligne' | 'Maintenance';
  workers: number;
  maxWorkers: number;
  gpuEnabled: boolean;
  latencyMs: number;
}

export interface SoftwareLicense {
  id: string;
  component: string;
  category: 'Solveur' | 'Bibliothèque' | 'Référentiel normatif' | 'Format';
  license: string;
  compliance: 'Conforme' | 'Valide (2027)' | 'Renouvellement prévu';
  verifiedAt: string;
  notes: string;
}

export interface TelemetryPoint {
  time: string;
  p95Ms: number;
  p50Ms: number;
  cpuPct: number;
}

export interface ClusterNode {
  id: string;
  name: string;
  role: 'Calcul MPI' | 'GPU CUDA' | 'Stockage HDF5';
  cpuLoad: number;
  memUsedPct: number;
  jobsActive: number;
  status: 'Nominal' | 'Charge élevée';
}

export interface AIPolicyItem {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
  category: 'Confidentialité' | 'Traçabilité' | 'Pédagogie' | 'Intégrité';
}

export interface AIAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  context: string;
  action: string;
  piiRedacted: number;
  hash: string;
}
