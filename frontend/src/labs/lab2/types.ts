export type WorkspaceSection =
  | 'dashboard'
  | 'projects'
  | 'library'
  | 'geotech'
  | 'hydraulics'
  | 'materials';

export type LabId = 'geotech' | 'hydraulics' | 'materials';

export type StageIndex = 1 | 2 | 3 | 4 | 5;

export interface SoilLayer {
  id: string;
  code: string;
  name: string;
  uscs: string;
  topElev: number; // m MSL
  sptN60: string;
  dipLabel: string;
  gammaSat: number; // kN/m3
  cohesion: number; // c' kPa
  frictionAngle: number; // phi' deg
  eRef: number; // MPa
  kx: string; // m/s
  color: string;
}

export interface GeotechParams {
  slopeHeight: number; // m (default 8.0)
  slopeBatterDeg: number; // deg (default 33.7 => 1.5H:1V)
  crestWaterDepth: number; // m below crest (default 2.6)
  meshTargetSize: number; // m (default 0.50)
  ru: number; // excess pore ratio (default 0.12)
  surchargeQ: number; // kPa (default 25.0)
  seismicKh: number; // g (default 0.05)
  seismicKv: number; // g (default 0.00)
  hasSheetPile: boolean;
  soilNailCount: number; // 0..5
  toeDrainActive: boolean;
  layers: SoilLayer[];
}

export interface GeotechSlice {
  index: number;
  xMid: number;
  weight: number; // kN/m
  sigmaN: number; // kPa effective
  uw: number; // kPa
  tauMob: number; // kPa
  alphaDeg: number;
}

export interface GeotechResult {
  bishopFos: number;
  /**
   * Estimation pédagogique DÉDUITE du FoS Bishop (FoS − 0,03).
   * Ce n'est PAS le résultat d'un calcul éléments finis / SSR :
   * aucun maillage ni solveur FEM n'est exécuté dans le Lab 2.
   */
  femSsr: number;
  momentResidual: number;
  iterations: number;
  runtimeSec: number;
  deltaMaxMm: number;
  totalWeight: number; // kN/m
  resistingMoment: number; // kN·m/m
  drivingMoment: number; // kN·m/m
  peakUw: number; // kPa
  maxPoreForce: number; // kN/m
  slices: GeotechSlice[];
  srfCurve: { srf: number; dispMm: number }[];
  governingLayer: string;
  criticalRadiusM: number;
  criticalCenter: { x: number; z: number };
  validation: { label: string; status: 'PASS' | 'WARN' | 'FAIL'; detail: string }[];
}

export interface GeotechScenario {
  id: string;
  code: string;
  label: string;
  subtitle: string;
  tone: 'primary' | 'error' | 'success';
  params: GeotechParams;
  fosOverride?: number;
}

export interface HydraulicsParams {
  reachLength: number; // m (default 240)
  bedSlope: number; // S0 (default 0.0025)
  channelWidth: number; // b m (default 6.0)
  sideSlopeZ: number; // z H:1V (default 1.5)
  weirHeight: number; // m (default 1.8)
  weirCrestLength: number; // m (default 8.0)
  weirCd: number; // m^0.5/s (default 1.68)
  weirCrestWidthFactor: number; // 1.0 baseline, >1 widened
  sluiceOpening: number; // a m (default 1.1)
  temperatureC: number; // °C (default 20)
  manningsN: number; // s/m^(1/3) (default 0.014)
  nikuradseMm: number; // mm (default 1.50)
  peakDischarge: number; // m3/s (default 24.5)
  stormDurationMin: number; // min (default 120)
  downstreamSlope: number; // Sf (default 0.0025)
  showSluice: boolean;
  showWeir: boolean;
  showCulvert: boolean;
}

export interface HydraulicsStation {
  station: string;
  x: number;
  y: number;
  v: number;
  fr: number;
  regime: 'Subcritical' | 'Critical' | 'Supercritical';
}

export interface HydraulicsResult {
  densityKgM3: number;
  kinematicViscosity: number; // m2/s
  normalDepth: number; // y_n (m)
  criticalDepth: number; // y_c (m)
  freeboard: number; // m (bank height 2.8m - y_max)
  approachFroude: number;
  chuteFroude: number;
  downstreamFroude: number;
  chuteVelocity: number; // m/s
  jumpSequentY1: number; // m
  jumpSequentY2: number; // m
  jumpEnergyLossPct: number; // %
  peakBedShearPa: number; // Pa
  cfl: number;
  massBalanceErrorPct: number;
  deltaVolM3: number;
  stations: HydraulicsStation[];
  hydrograph: { tMin: number; q: number }[];
  residuals: { step: number; val: number }[];
}

export interface HydraulicsScenario {
  id: string;
  code: string;
  label: string;
  subtitle: string;
  tone: 'primary' | 'error' | 'success';
  params: HydraulicsParams;
}

export type SpecimenType = 'astm_e8' | 'voronoi' | 'cfrp';

export interface MaterialsParams {
  alloyName: string;
  specimenType: SpecimenType;
  gaugeLength: number; // L0 mm (default 50.0)
  gaugeWidth: number; // w mm (default 12.5)
  thickness: number; // t mm (default 3.2)
  density: number; // kg/m3 (default 4430)
  meanGrainUm: number; // um (default 18.4)
  alphaFractionPct: number; // % (default 88)
  youngsModulusGPa: number; // GPa (default 113.8)
  poissonsRatio: number; // (default 0.342)
  yield02MPa: number; // MPa (default 885)
  strengthCoeffK: number; // MPa (default 1145)
  hardeningN: number; // (default 0.082)
  temperatureK: number; // K (default 293.15)
  strainRate: number; // s^-1 (default 1e-3)
  maxStrainPct: number; // % (default 14.2)
}

export interface StressStrainPoint {
  engStrainPct: number;
  engStressMPa: number;
  trueStrain: number;
  trueStressMPa: number;
}

export interface MaterialsResult {
  areaMm2: number;
  ktFillet: number;
  effectiveYieldMPa: number;
  effectiveUtsMPa: number;
  peakTrueStressMPa: number;
  considereStrainPct: number;
  fractureStrainPct: number;
  toughnessMjM3: number;
  reductionOfAreaPct: number;
  finalDeltaLMm: number;
  forceResidual: number;
  avgIterPerStep: number;
  runtimeSec: number;
  curve: StressStrainPoint[];
  residuals: { step: number; logRes: number }[];
  steps: number;
  firstYieldStep: number;
  neckingStep: number;
}

export interface MaterialsScenario {
  id: string;
  code: string;
  label: string;
  subtitle: string;
  tone: 'primary' | 'tertiary' | 'success';
  params: MaterialsParams;
}

export interface SavedRun {
  id: string;
  lab: LabId;
  name: string;
  timestamp: string;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  secondaryNote: string;
  geotechParams?: GeotechParams;
  hydraulicsParams?: HydraulicsParams;
  materialsParams?: MaterialsParams;
}
