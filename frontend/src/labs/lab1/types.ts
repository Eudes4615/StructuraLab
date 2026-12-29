export type AppRoute =
  | 'dashboard'
  | 'projects'
  | 'library'
  | 'ai-tutor'
  | 'learning'
  | 'research'
  | 'teacher'
  | 'admin'
  | 'lab-structural'
  | 'lab-geotech'
  | 'lab-hydraulics'
  | 'lab-materials'
  | 'lab-math'
  | 'lab-robotics';

export type StructuralStage =
  | 'model'
  | 'loads'
  | 'solver'
  | 'viewport'
  | 'stress'
  | 'compare';

export type SupportType = 'free' | 'fixed' | 'pinned' | 'roller' | 'spring';

export interface NodeDef {
  id: string;
  x: number; // meters
  z: number; // meters (vertical up)
  uxLocked: boolean;
  uyLocked: boolean; // vertical Uz restraint in 2D XZ frame
  rzLocked: boolean;
  springKz?: number; // kN/m when elastic spring
}

export interface MemberDef {
  id: string;
  name: string;
  kind: 'beam' | 'column';
  startNodeId: string;
  endNodeId: string;
  startRelease: 'rigid' | 'hinge';
  endRelease: 'rigid' | 'hinge';
}

export type LoadKind = 'udl' | 'point' | 'moment';

export interface LoadDef {
  id: string;
  code: string;
  kind: LoadKind;
  targetType: 'member' | 'node';
  targetId: string;
  magnitude: number; // kN/m (udl), kN (point), kN·m (moment); negative downward for udl/point
  positionRatio?: number; // 0..1 along member for point load
  direction: 'global-z' | 'global-x' | 'moment-y';
  label: string;
}

export type LoadCombinationId = 'sls' | 'uls' | 'wind';

export interface SteelSection {
  id: string;
  name: string;
  h: number; // mm
  b: number; // mm
  tw: number; // mm
  tf: number; // mm
  areaCm2: number; // cm^2
  iyCm4: number; // cm^4
  wplYCm3: number; // cm^3
  massKgPerM: number; // kg/m
}

export interface MaterialGrade {
  id: string;
  name: string;
  E_MPa: number;
  G_MPa: number;
  nu: number;
  fy_MPa: number;
  density_kNm3: number;
}

export interface StructuralModel {
  id: string;
  code: string;
  name: string;
  nodes: NodeDef[];
  members: MemberDef[];
  loads: LoadDef[];
  sectionId: string;
  materialId: string;
  combination: LoadCombinationId;
  includeSelfWeight: boolean;
  analysisType: 'static' | 'buckling' | 'mesh';
}

export interface MemberSamplePoint {
  s: number; // 0..L meters
  x: number;
  z: number;
  N: number; // kN (compression negative)
  V: number; // kN
  M: number; // kN·m
  uGlobalX: number; // mm
  uGlobalZ: number; // mm
  sigmaVM: number; // MPa
}

export interface MemberResult {
  memberId: string;
  length: number;
  angleRad: number;
  nStart: number;
  vStart: number;
  mStart: number;
  nEnd: number;
  vEnd: number;
  mEnd: number;
  maxAbsM: number;
  maxPosM: number;
  minNegM: number;
  maxAbsV: number;
  maxAbsN: number;
  maxDeflMm: number;
  maxSigmaVM: number;
  samples: MemberSamplePoint[];
}

export interface ReactionResult {
  nodeId: string;
  x: number;
  z: number;
  constraint: string;
  rx: number; // kN
  ry: number; // kN (vertical Rz reaction)
  mz: number; // kN·m
}

export type SolverStatus = 'converged' | 'warning' | 'unstable' | 'error';

export interface SolverResult {
  status: SolverStatus;
  statusMessage: string;
  runtimeMs: number;
  dofTotal: number;
  dofFree: number;
  restraintsCount: number;
  determinacyDeg: number;
  conditionEstimate: number;
  equilibriumResidualKN: number;
  totalVerticalLoadKN: number;
  totalHorizontalLoadKN: number;
  reactions: ReactionResult[];
  memberResults: Record<string, MemberResult>;
  nodalDisplacements: Record<string, { uxMm: number; uzMm: number; rzRad: number }>;
  maxMomentKNm: number;
  maxMomentNodeOrMember: string;
  maxMomentSignedKNm: number;
  maxShearKN: number;
  maxAxialCompressionKN: number;
  maxDeflectionMm: number;
  maxDeflectionSpanRatio: number;
  maxBendingStressMPa: number;
  maxShearStressMPa: number;
  maxVonMisesMPa: number;
  utilizationRatioPct: number;
  bucklingFactor: number;
  steelMassKg: number;
  convergenceCurve: number[];
  warnings: string[];
}

export interface SolverRunRecord {
  id: string;
  runNumber: number;
  timestamp: string;
  status: SolverStatus;
  sectionName: string;
  materialName: string;
  maxMomentKNm: number;
  maxDeflectionMm: number;
  utilizationPct: number;
  note: string;
}

export interface SavedScenario {
  id: string;
  label: string;
  colorKey: 'primary' | 'success' | 'tertiary';
  dashed?: boolean;
  model: StructuralModel;
  result: SolverResult;
}

export interface ProjectFolder {
  id: string;
  name: string;
  countLabel?: string;
}

export interface ProjectRecord {
  id: string;
  code: string;
  title: string;
  version: string;
  lastRun: string;
  folderId: string;
  engine: string;
  status: 'converged' | 'warning' | 'unstable';
  statusLabel: string;
  summary: string;
  updatedAgo: string;
  actionLabel: string;
  modelPreset?: StructuralModel;
}

export interface LibraryDocument {
  id: string;
  category: 'papers' | 'standards' | 'docs' | 'notes';
  categoryLabel: string;
  code: string;
  title: string;
  summary: string;
  source: string;
  meta: string;
  verified?: boolean;
  previewSection: string;
  previewTitle: string;
  previewBody: string;
  equationLabel: string;
  equationFormula: string;
  equationExample: string;
  bibtex: string;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  timestamp: string;
  text: string;
  contextLabel?: string;
  equations?: Array<{ label: string; formula: string; value: string }>;
  hints?: string[];
  citations?: string[];
  /** Sources web vérifiables renvoyées par la recherche Google du tuteur (titres + URLs réelles). */
  webSources?: Array<{ title: string; url: string }>;
  /** Vrai si le modèle a effectivement exécuté une recherche web pour cette réponse. */
  webSearched?: boolean;
  error?: boolean;
}
