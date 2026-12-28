export type SectionId = 'learning' | 'teacher' | 'labs';

export type ScreenId =
  // Apprentissage & Pédagogie (6)
  | 'adaptive-hub'
  | 'diagnostic'
  | 'exercises'
  | 'evaluation'
  | 'knowledge-graph'
  | 'progress'
  // Espace Enseignant (4)
  | 'teacher-dashboard'
  | 'classes'
  | 'courses'
  | 'students'
  // Laboratoires Scientifiques (5)
  | 'lab-math'
  | 'lab-physics'
  | 'lab-robotics'
  | 'lab-hpc'
  | 'lab-mechanics';

export interface ScreenMeta {
  id: ScreenId;
  section: SectionId;
  label: string;
  shortLabel: string;
  headerTitle: string;
  breadcrumbParent: string;
  breadcrumbLeaf?: string;
  sidebarFooterLabel: string;
  sidebarFooterValue?: string;
  badgeNumber?: string;
  solverStatus?: string;
  solverMetric?: string;
}

export interface DiagnosticQuestion {
  id: string;
  itemNumber: number;
  domainId: string;
  theta: string;
  title: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface CognitiveDomain {
  id: string;
  label: string;
  mastery: number;
  status: 'success' | 'tertiary' | 'error' | 'primary';
}

export interface RetentionItem {
  id: string;
  label: string;
  retention: number;
  schedule: string;
  status: 'success' | 'primary' | 'error';
  lastReviewed?: string;
}

export interface ExerciseMetric {
  id: string;
  name: string;
  unit: string;
  referenceValue: number;
  defaultStudentValue: number;
  maxPoints: number;
  tolerancePct: number;
  isSymbolic?: boolean;
  symbolicAnswer?: string;
}

export interface ExerciseItem {
  id: string;
  code: string;
  title: string;
  lab: string;
  labShort: string;
  level: 'L3 / Licence' | 'M1 / Ingénieur' | 'M2 / Recherche';
  validation: string;
  validationTone: 'success' | 'primary' | 'tertiary';
  conceptNodeId: string;
  description: string;
  tutorHint: string;
  tutorFormula: string;
  metrics: ExerciseMetric[];
}

export interface KnowledgeNode {
  id: string;
  label: string;
  fullTitle: string;
  mastery: number;
  status: 'mastered' | 'in_progress' | 'gap' | 'locked';
  x: number;
  y: number;
  width: number;
  height: number;
  prerequisites: string[];
  unlocks: string[];
  formula: string;
  labTarget?: ScreenId;
  summary: string;
}

export interface KnowledgeEdge {
  from: string;
  to: string;
  dashed?: boolean;
}

export interface LabProgressRow {
  id: string;
  labLabel: string;
  targetScreen: ScreenId;
  completedTP: number;
  totalTP: number;
  mastery: number;
  tone: 'success' | 'primary' | 'tertiary';
  lastSession: string;
}

export interface ClassCohort {
  id: string;
  code: string;
  title: string;
  count: number;
  labs: string;
  avgMastery: number;
  tone: 'success' | 'primary' | 'tertiary';
}

export interface CourseModule {
  id: string;
  tag: string;
  title: string;
  statusLabel: string;
  statusTone: 'primary' | 'success' | 'tertiary' | 'secondary' | 'muted';
  completedCount: number;
  totalCount: number;
  locked: boolean;
  targetScreen: ScreenId;
  description: string;
}

export interface StudentRecord {
  id: string;
  name: string;
  cohort: string;
  mastery: number;
  validatedTP: number;
  totalTP: number;
  aiHints: number;
  alert: string;
  alertTone: 'success' | 'error' | 'tertiary';
  lastActive: string;
  weakConcept: string;
  recentScore: string;
}
