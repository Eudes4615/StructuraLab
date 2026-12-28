import {
  GeotechParams,
  GeotechResult,
  GeotechScenario,
  HydraulicsParams,
  HydraulicsResult,
  HydraulicsScenario,
  MaterialsParams,
  MaterialsResult,
  MaterialsScenario,
  SoilLayer,
} from '../types';

export const DEFAULT_SOIL_LAYERS: SoilLayer[] = [
  {
    id: 'l1',
    code: 'L1',
    name: 'Sandy Silt',
    uscs: 'ML / SM',
    topElev: 12.0,
    sptN60: '14 blows',
    dipLabel: 'Dip 0.0°',
    gammaSat: 19.2,
    cohesion: 6.0,
    frictionAngle: 29.5,
    eRef: 24.0,
    kx: '1.4e-5',
    color: '#93CCFF',
  },
  {
    id: 'l2',
    code: 'L2',
    name: 'Silty Clay',
    uscs: 'CL',
    topElev: 6.5,
    sptN60: '22 blows',
    dipLabel: 'Dip 1.8° E',
    gammaSat: 18.6,
    cohesion: 18.0,
    frictionAngle: 24.0,
    eRef: 16.5,
    kx: '3.2e-8',
    color: '#FFB690',
  },
  {
    id: 'l3',
    code: 'L3',
    name: 'Basalt Rock',
    uscs: 'R3 (Weathered)',
    topElev: 0.5,
    sptN60: '>50 (Refusal)',
    dipLabel: 'Fixed (Ux, Uy)',
    gammaSat: 24.8,
    cohesion: 220.0,
    frictionAngle: 41.0,
    eRef: 850.0,
    kx: '5.0e-9',
    color: '#6EE7B7',
  },
];

export const DEFAULT_GEOTECH_PARAMS: GeotechParams = {
  slopeHeight: 8.0,
  slopeBatterDeg: 33.7,
  crestWaterDepth: 2.6,
  meshTargetSize: 0.5,
  ru: 0.12,
  surchargeQ: 25.0,
  seismicKh: 0.05,
  seismicKv: 0.0,
  hasSheetPile: false,
  soilNailCount: 0,
  toeDrainActive: false,
  layers: DEFAULT_SOIL_LAYERS,
};

export const GEOTECH_SCENARIOS: GeotechScenario[] = [
  {
    id: 'run-a',
    code: 'RUN-A · BASELINE',
    label: 'Unreinforced 1.5H:1V',
    subtitle: 'Normal WT · 25 kPa Surcharge',
    tone: 'primary',
    params: { ...DEFAULT_GEOTECH_PARAMS },
  },
  {
    id: 'run-b',
    code: 'RUN-B · CRITICAL STORM',
    label: 'Elevated WT + 45 kPa',
    subtitle: 'Storm Saturation · Elevated Pore Pressure',
    tone: 'error',
    params: {
      ...DEFAULT_GEOTECH_PARAMS,
      crestWaterDepth: 0.9,
      ru: 0.34,
      surchargeQ: 45.0,
      seismicKh: 0.08,
    },
  },
  {
    id: 'run-c',
    code: 'RUN-C · MITIGATED',
    label: '3× Soil Nails + Toe Drain',
    subtitle: 'Reinforced Slope · Lowered Phreatic Line',
    tone: 'success',
    params: {
      ...DEFAULT_GEOTECH_PARAMS,
      crestWaterDepth: 4.5,
      ru: 0.05,
      soilNailCount: 3,
      toeDrainActive: true,
    },
  },
];

export const DEFAULT_HYDRAULICS_PARAMS: HydraulicsParams = {
  reachLength: 240.0,
  bedSlope: 0.0025,
  channelWidth: 6.0,
  sideSlopeZ: 1.5,
  weirHeight: 1.8,
  weirCrestLength: 8.0,
  weirCd: 1.68,
  weirCrestWidthFactor: 1.0,
  sluiceOpening: 1.1,
  temperatureC: 20,
  manningsN: 0.014,
  nikuradseMm: 1.5,
  peakDischarge: 24.5,
  stormDurationMin: 120,
  downstreamSlope: 0.0025,
  showSluice: true,
  showWeir: true,
  showCulvert: false,
};

export const HYDRAULICS_SCENARIOS: HydraulicsScenario[] = [
  {
    id: 'run-h1',
    code: 'RUN-H1 · Q_10YR BASE',
    label: '10-Year Design Storm',
    subtitle: 'Q = 24.5 m³/s · Standard Weir',
    tone: 'primary',
    params: { ...DEFAULT_HYDRAULICS_PARAMS },
  },
  {
    id: 'run-h2',
    code: 'RUN-H2 · Q_100YR FLOOD',
    label: '100-Year Flood Event',
    subtitle: 'Q = 41.0 m³/s · Standard Weir',
    tone: 'error',
    params: {
      ...DEFAULT_HYDRAULICS_PARAMS,
      peakDischarge: 41.0,
      weirCrestWidthFactor: 1.0,
    },
  },
  {
    id: 'run-h3',
    code: 'RUN-H3 · WIDENED CREST',
    label: 'Widened Spillway Crest',
    subtitle: 'Q = 41.0 m³/s · Crest ×1.45',
    tone: 'success',
    params: {
      ...DEFAULT_HYDRAULICS_PARAMS,
      peakDischarge: 41.0,
      channelWidth: 8.7,
      weirCrestWidthFactor: 1.45,
    },
  },
];

export const DEFAULT_MATERIALS_PARAMS: MaterialsParams = {
  alloyName: 'Ti-6Al-4V Mill-Annealed',
  specimenType: 'astm_e8',
  gaugeLength: 50.0,
  gaugeWidth: 12.5,
  thickness: 3.2,
  density: 4430,
  meanGrainUm: 18.4,
  alphaFractionPct: 88,
  youngsModulusGPa: 113.8,
  poissonsRatio: 0.342,
  yield02MPa: 885.0,
  strengthCoeffK: 1145.0,
  hardeningN: 0.082,
  temperatureK: 293.15,
  strainRate: 1e-3,
  maxStrainPct: 14.2,
};

export const MATERIALS_PRESETS: Record<string, Partial<MaterialsParams>> = {
  'Ti-6Al-4V Mill-Annealed': {
    alloyName: 'Ti-6Al-4V Mill-Annealed',
    youngsModulusGPa: 113.8,
    poissonsRatio: 0.342,
    yield02MPa: 885,
    strengthCoeffK: 1145,
    hardeningN: 0.082,
    maxStrainPct: 14.2,
    density: 4430,
  },
  'Ti-6Al-4V As-Cast': {
    alloyName: 'Ti-6Al-4V As-Cast',
    youngsModulusGPa: 110.0,
    poissonsRatio: 0.34,
    yield02MPa: 810,
    strengthCoeffK: 1065,
    hardeningN: 0.072,
    maxStrainPct: 9.5,
    density: 4430,
  },
  'Ti-6Al-4V STA (Aged)': {
    alloyName: 'Ti-6Al-4V STA (Aged)',
    youngsModulusGPa: 116.5,
    poissonsRatio: 0.342,
    yield02MPa: 1065,
    strengthCoeffK: 1320,
    hardeningN: 0.068,
    maxStrainPct: 10.4,
    density: 4430,
  },
  'Al 7075-T6': {
    alloyName: 'Al 7075-T6',
    youngsModulusGPa: 71.7,
    poissonsRatio: 0.33,
    yield02MPa: 503,
    strengthCoeffK: 685,
    hardeningN: 0.095,
    maxStrainPct: 11.0,
    density: 2810,
  },
  'AISI 316L Stainless': {
    alloyName: 'AISI 316L Stainless',
    youngsModulusGPa: 193.0,
    poissonsRatio: 0.3,
    yield02MPa: 290,
    strengthCoeffK: 1190,
    hardeningN: 0.31,
    maxStrainPct: 38.0,
    density: 8000,
  },
};

export const MATERIALS_SCENARIOS: MaterialsScenario[] = [
  {
    id: 'run-m1',
    code: 'RUN-M1 · AS-CAST',
    label: 'As-Cast α+β',
    subtitle: 'Coarser lamellar microstructure',
    tone: 'tertiary',
    params: { ...DEFAULT_MATERIALS_PARAMS, ...MATERIALS_PRESETS['Ti-6Al-4V As-Cast'] },
  },
  {
    id: 'run-m2',
    code: 'RUN-M2 · MILL-ANNEALED',
    label: 'Mill-Annealed Grade 5',
    subtitle: 'Balanced strength & ductility',
    tone: 'primary',
    params: { ...DEFAULT_MATERIALS_PARAMS },
  },
  {
    id: 'run-m3',
    code: 'RUN-M3 · STA (AGED)',
    label: 'Solution-Treated & Aged',
    subtitle: 'Peak yield & ultimate tensile',
    tone: 'success',
    params: { ...DEFAULT_MATERIALS_PARAMS, ...MATERIALS_PRESETS['Ti-6Al-4V STA (Aged)'] },
  },
];

export interface EquationEntry {
  id: string;
  discipline: 'geotech' | 'hydraulics' | 'materials';
  title: string;
  formula: string;
  description: string;
  variables: { sym: string; label: string }[];
  evaluate: (
    g: GeotechParams,
    gr: GeotechResult,
    h: HydraulicsParams,
    hr: HydraulicsResult,
    m: MaterialsParams,
    mr: MaterialsResult
  ) => string;
}

export const SCIENTIFIC_EQUATIONS: EquationEntry[] = [
  {
    id: 'mohr-coulomb',
    discipline: 'geotech',
    title: 'Mohr-Coulomb Effective Shear Strength',
    formula: "τ_f = c' + (σ_n − u_w) · tan(φ')",
    description:
      'Governs drained shear resistance along potential failure surfaces using effective cohesion, normal stress, pore water pressure, and friction angle.',
    variables: [
      { sym: "c'", label: 'Effective cohesion (kPa)' },
      { sym: 'σ_n', label: 'Total normal stress (kPa)' },
      { sym: 'u_w', label: 'Pore water pressure (kPa)' },
      { sym: "φ'", label: 'Effective internal friction angle (°)' },
    ],
    evaluate: (g) => {
      const l2 = g.layers[1] ?? g.layers[0];
      const phiRad = (l2.frictionAngle * Math.PI) / 180;
      const sigmaEff = 120 - 45;
      const tf = l2.cohesion + sigmaEff * Math.tan(phiRad);
      return `L2 (${l2.name}) at σ'=75 kPa → τ_f = ${tf.toFixed(1)} kPa`;
    },
  },
  {
    id: 'bishop-fos',
    discipline: 'geotech',
    title: 'Bishop Simplified Method of Slices',
    formula: "FoS = Σ[ (c'·b + (W − u_w·b)·tan φ') / m_α ] / Σ[ W·sin α ]",
    description:
      'Iterative limit equilibrium formulation enforcing global moment equilibrium about the circular slip center while accounting for interslice normal forces.',
    variables: [
      { sym: 'W', label: 'Slice total weight (kN/m)' },
      { sym: 'b', label: 'Slice width (m)' },
      { sym: 'α', label: 'Base inclination angle (°)' },
      { sym: 'm_α', label: "cos α + (sin α · tan φ') / FoS" },
    ],
    evaluate: (_g, gr) => `Current run → FoS = ${gr.bishopFos.toFixed(2)} (SSR = ${gr.femSsr.toFixed(2)})`,
  },
  {
    id: 'mannings-eq',
    discipline: 'hydraulics',
    title: "Manning's Open-Channel Flow Equation",
    formula: 'Q = (1 / n) · A · R_h^(2/3) · S_0^(1/2)',
    description:
      'Empirical uniform flow relation connecting volumetric discharge, channel geometry, hydraulic radius, bed slope, and surface roughness coefficient.',
    variables: [
      { sym: 'n', label: "Manning's roughness (s/m¹/³)" },
      { sym: 'A', label: 'Wetted cross-sectional area (m²)' },
      { sym: 'R_h', label: 'Hydraulic radius A / P (m)' },
      { sym: 'S_0', label: 'Channel bed slope (m/m)' },
    ],
    evaluate: (_g, _gr, h, hr) => `Q = ${h.peakDischarge.toFixed(1)} m³/s, n = ${h.manningsN.toFixed(3)} → y_n = ${hr.normalDepth.toFixed(2)} m`,
  },
  {
    id: 'belanger-jump',
    discipline: 'hydraulics',
    title: 'Belanger Hydraulic Jump Sequent Depth',
    formula: 'y₂ / y₁ = 0.5 · (√(1 + 8·Fr₁²) − 1)',
    description:
      'Momentum conservation across a stationary hydraulic jump transitioning flow from supercritical to subcritical regime with turbulent energy dissipation.',
    variables: [
      { sym: 'y₁', label: 'Upstream supercritical depth (m)' },
      { sym: 'y₂', label: 'Downstream subcritical sequent depth (m)' },
      { sym: 'Fr₁', label: 'Upstream Froude number v₁ / √(g·y₁)' },
    ],
    evaluate: (_g, _gr, _h, hr) => `Fr₁ = ${hr.chuteFroude.toFixed(2)} → y₁ = ${hr.jumpSequentY1.toFixed(2)} m to y₂ = ${hr.jumpSequentY2.toFixed(2)} m (ΔE = ${hr.jumpEnergyLossPct.toFixed(1)}%)`,
  },
  {
    id: 'ramberg-osgood',
    discipline: 'materials',
    title: 'Ramberg-Osgood Elasto-Plastic Law',
    formula: 'ε = σ / E + 0.002 · (σ / σ_0.2)^(1 / n)',
    description:
      'Smooth nonlinear stress-strain relationship describing elastic stiffness E, continuous yielding near the 0.2% offset proof stress, and isotropic strain hardening.',
    variables: [
      { sym: 'E', label: "Young's elastic modulus (GPa)" },
      { sym: 'σ_0.2', label: '0.2% offset yield strength (MPa)' },
      { sym: 'n', label: 'Strain-hardening exponent' },
    ],
    evaluate: (_g, _gr, _h, _hr, m, mr) => `${m.alloyName} → σ_0.2 = ${mr.effectiveYieldMPa.toFixed(0)} MPa, UTS = ${mr.effectiveUtsMPa.toFixed(0)} MPa`,
  },
  {
    id: 'von-mises',
    discipline: 'materials',
    title: 'Von Mises J₂ Yield Criterion',
    formula: 'σ_vM = √(σ₁² − σ₁·σ₂ + σ₂²) ≤ σ_y',
    description:
      'Distortion energy yield envelope in the plane-stress principal plane defining the elastic limit for ductile metallic alloys under multiaxial loading.',
    variables: [
      { sym: 'σ₁, σ₂', label: 'Principal stresses (MPa)' },
      { sym: 'σ_y', label: 'Uniaxial yield strength (MPa)' },
      { sym: 'J₂', label: 'Second deviatoric stress invariant' },
    ],
    evaluate: (_g, _gr, _h, _hr, _m, mr) => `Uniaxial limit σ_y = ${mr.effectiveYieldMPa.toFixed(1)} MPa · Necking peak σ_T = ${mr.peakTrueStressMPa.toFixed(0)} MPa`,
  },
];
