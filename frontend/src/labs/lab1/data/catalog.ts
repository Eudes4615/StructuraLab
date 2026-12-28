import type {
  LoadCombinationId,
  LibraryDocument,
  MaterialGrade,
  ProjectFolder,
  ProjectRecord,
  SteelSection,
  StructuralModel,
} from '../types';

export const STEEL_SECTIONS: SteelSection[] = [
  {
    id: 'ipe240',
    name: 'IPE 240',
    h: 240,
    b: 120,
    tw: 6.2,
    tf: 9.8,
    areaCm2: 39.1,
    iyCm4: 3892,
    wplYCm3: 366.6,
    massKgPerM: 30.7,
  },
  {
    id: 'ipe300',
    name: 'IPE 300',
    h: 300,
    b: 150,
    tw: 7.1,
    tf: 10.7,
    areaCm2: 53.8,
    iyCm4: 8356,
    wplYCm3: 628.4,
    massKgPerM: 42.2,
  },
  {
    id: 'ipe330',
    name: 'IPE 330',
    h: 330,
    b: 160,
    tw: 7.5,
    tf: 11.5,
    areaCm2: 62.6,
    iyCm4: 11770,
    wplYCm3: 804.3,
    massKgPerM: 49.1,
  },
  {
    id: 'ipe360',
    name: 'IPE 360',
    h: 360,
    b: 170,
    tw: 8.0,
    tf: 12.7,
    areaCm2: 72.7,
    iyCm4: 16270,
    wplYCm3: 1019.0,
    massKgPerM: 57.1,
  },
  {
    id: 'heb300',
    name: 'HEB 300',
    h: 300,
    b: 300,
    tw: 11.0,
    tf: 19.0,
    areaCm2: 149.1,
    iyCm4: 25170,
    wplYCm3: 1869.0,
    massKgPerM: 117.0,
  },
];

export const MATERIAL_GRADES: MaterialGrade[] = [
  {
    id: 's275',
    name: 'Steel S275',
    E_MPa: 210000,
    G_MPa: 81000,
    nu: 0.3,
    fy_MPa: 275,
    density_kNm3: 78.5,
  },
  {
    id: 's355',
    name: 'Steel S355',
    E_MPa: 210000,
    G_MPa: 81000,
    nu: 0.3,
    fy_MPa: 355,
    density_kNm3: 78.5,
  },
  {
    id: 's460',
    name: 'Steel S460',
    E_MPa: 210000,
    G_MPa: 81000,
    nu: 0.3,
    fy_MPa: 460,
    density_kNm3: 78.5,
  },
  {
    id: 'al6061',
    name: 'Aluminum 6061-T6',
    E_MPa: 68900,
    G_MPa: 26000,
    nu: 0.33,
    fy_MPa: 276,
    density_kNm3: 26.5,
  },
];

export const LOAD_COMBINATIONS: Record<
  LoadCombinationId,
  { label: string; equation: string; factorG: number; factorQ: number; description: string }
> = {
  sls: {
    label: 'SLS Characteristic',
    equation: 'SLS: 1.00·G1 + 1.00·Q1',
    factorG: 1.0,
    factorQ: 1.0,
    description: 'Serviceability limit state check for deflections (L/250).',
  },
  uls: {
    label: 'ULS Fundamental',
    equation: 'ULS: 1.35·G1 + 1.50·Q1',
    factorG: 1.35,
    factorQ: 1.5,
    description: 'Ultimate limit state resistance check per EN 1990.',
  },
  wind: {
    label: 'ULS + Lateral Wind',
    equation: 'ULS: 1.35·G1 + 1.50·W1',
    factorG: 1.0,
    factorQ: 1.25,
    description: 'Elevated lateral drift & moment magnification case.',
  },
};

export function createBaselinePortalFrame(): StructuralModel {
  return {
    id: 'prj-204',
    code: 'PRJ-204',
    name: '2-Span Portal Frame',
    nodes: [
      { id: 'N1', x: 0.0, z: 0.0, uxLocked: true, uyLocked: true, rzLocked: true },
      { id: 'N2', x: 6.0, z: 0.0, uxLocked: true, uyLocked: true, rzLocked: false },
      { id: 'N3', x: 12.0, z: 0.0, uxLocked: false, uyLocked: true, rzLocked: false },
      { id: 'N4', x: 0.0, z: 4.5, uxLocked: false, uyLocked: false, rzLocked: false },
      { id: 'N5', x: 6.0, z: 4.5, uxLocked: false, uyLocked: false, rzLocked: false },
      { id: 'N6', x: 12.0, z: 4.5, uxLocked: false, uyLocked: false, rzLocked: false },
    ],
    members: [
      { id: 'C1', name: 'Column C1', kind: 'column', startNodeId: 'N1', endNodeId: 'N4', startRelease: 'rigid', endRelease: 'rigid' },
      { id: 'C2', name: 'Column C2', kind: 'column', startNodeId: 'N2', endNodeId: 'N5', startRelease: 'rigid', endRelease: 'rigid' },
      { id: 'C3', name: 'Column C3', kind: 'column', startNodeId: 'N3', endNodeId: 'N6', startRelease: 'rigid', endRelease: 'rigid' },
      { id: 'B1', name: 'Beam B1', kind: 'beam', startNodeId: 'N4', endNodeId: 'N5', startRelease: 'rigid', endRelease: 'rigid' },
      { id: 'B2', name: 'Beam B2', kind: 'beam', startNodeId: 'N5', endNodeId: 'N6', startRelease: 'rigid', endRelease: 'rigid' },
    ],
    loads: [
      {
        id: 'udl-01',
        code: 'UDL-01',
        kind: 'udl',
        targetType: 'member',
        targetId: 'B1',
        magnitude: -18.0,
        direction: 'global-z',
        label: 'Distributed (q)',
      },
      {
        id: 'pt-02',
        code: 'PT-02',
        kind: 'point',
        targetType: 'member',
        targetId: 'B2',
        magnitude: -45.0,
        positionRatio: 0.5,
        direction: 'global-z',
        label: 'Point Load (P)',
      },
      {
        id: 'mom-03',
        code: 'MOM-03',
        kind: 'moment',
        targetType: 'node',
        targetId: 'N4',
        magnitude: 24.0,
        direction: 'moment-y',
        label: 'Nodal Moment (M)',
      },
    ],
    sectionId: 'ipe300',
    materialId: 's355',
    combination: 'sls',
    includeSelfWeight: true,
    analysisType: 'static',
  };
}

export function createUnstableTrussFrame(): StructuralModel {
  const base = createBaselinePortalFrame();
  return {
    ...base,
    id: 'prj-191',
    code: 'PRJ-191',
    name: 'Truss Roof Buckling Test',
    nodes: base.nodes.map((n) =>
      n.id === 'N1' || n.id === 'N2' || n.id === 'N3'
        ? { ...n, uxLocked: false, uyLocked: true, rzLocked: false }
        : n
    ),
  };
}

export function createStiffenedModel(base: StructuralModel): StructuralModel {
  return {
    ...base,
    id: `${base.id}-stiffened`,
    sectionId: 'ipe330',
  };
}

export function createPinnedN5Model(base: StructuralModel): StructuralModel {
  return {
    ...base,
    id: `${base.id}-pinned-n5`,
    members: base.members.map((m) => {
      if (m.id === 'B1') return { ...m, endRelease: 'hinge' };
      if (m.id === 'B2') return { ...m, startRelease: 'hinge' };
      return m;
    }),
  };
}

export const INITIAL_FOLDERS: ProjectFolder[] = [
  { id: 'steel', name: 'Structural Steel & Timber' },
  { id: 'geotech', name: 'Geotechnical & Slopes' },
  { id: 'hydraulics', name: 'Hydraulic Networks' },
  { id: 'coursework', name: 'CE-302 Coursework' },
];

export const INITIAL_PROJECTS: ProjectRecord[] = [
  {
    id: 'prj-204',
    code: 'PRJ-204',
    title: '2-Span Portal Frame (IPE 300)',
    version: 'v1.4',
    lastRun: 'Run #12',
    folderId: 'steel',
    engine: 'Structural Mechanics',
    status: 'converged',
    statusLabel: 'Validated',
    summary: 'Steel IPE 300 (S355), distributed dead + point load combination with rigid joints at N4–N6.',
    updatedAgo: '18m ago',
    actionLabel: 'Open Model',
    modelPreset: createBaselinePortalFrame(),
  },
  {
    id: 'prj-198',
    code: 'PRJ-198',
    title: 'Clay Slope Seepage 3D',
    version: 'v1.2',
    lastRun: 'Run #06',
    folderId: 'geotech',
    engine: 'Geotechnical Eng.',
    status: 'warning',
    statusLabel: 'Low FS (1.12)',
    summary: '3-layer Mohr-Coulomb profile with elevated phreatic surface. Factor of safety below 1.25 threshold.',
    updatedAgo: '2h ago',
    actionLabel: 'Inspect Slope',
  },
  {
    id: 'prj-191',
    code: 'PRJ-191',
    title: 'Truss Roof Buckling Test',
    version: 'v2.1',
    lastRun: 'Run #08',
    folderId: 'steel',
    engine: 'Structural Mechanics',
    status: 'unstable',
    statusLabel: 'Unstable Model',
    summary: 'Singular stiffness matrix [K] detected. Insufficient horizontal restraint along X-axis.',
    updatedAgo: '1d ago',
    actionLabel: 'Fix Supports',
    modelPreset: createUnstableTrussFrame(),
  },
  {
    id: 'prj-184',
    code: 'PRJ-184',
    title: 'Glulam Timber Cantilever',
    version: 'v1.0',
    lastRun: 'Run #03',
    folderId: 'steel',
    engine: 'Materials Science',
    status: 'warning',
    statusLabel: 'Mesh Warning',
    summary: 'High aspect-ratio cantilever under tip point load comparing shear deflection contribution.',
    updatedAgo: '3d ago',
    actionLabel: 'Open Lab',
  },
  {
    id: 'prj-179',
    code: 'PRJ-179',
    title: 'Loop Network Hardy-Cross',
    version: 'v1.1',
    lastRun: 'Run #09',
    folderId: 'hydraulics',
    engine: 'Hydraulics',
    status: 'warning',
    statusLabel: 'Max Iter',
    summary: 'Two-loop municipal distribution network solving Darcy-Weisbach head loss residuals.',
    updatedAgo: '4d ago',
    actionLabel: 'Open Lab',
  },
  {
    id: 'prj-172',
    code: 'PRJ-172',
    title: 'HEB 300 Column Buckling',
    version: 'v1.0',
    lastRun: 'Run #04',
    folderId: 'coursework',
    engine: 'Structural Mechanics',
    status: 'converged',
    statusLabel: 'Validated',
    summary: 'CE-302 assignment evaluating Euler critical load factor for braced steel columns.',
    updatedAgo: '5d ago',
    actionLabel: 'Open Lab',
    modelPreset: {
      ...createBaselinePortalFrame(),
      id: 'prj-172',
      code: 'PRJ-172',
      name: 'HEB 300 Column Buckling',
      sectionId: 'heb300',
    },
  },
];

export const LIBRARY_DOCUMENTS: LibraryDocument[] = [
  {
    id: 'en-1993',
    category: 'standards',
    categoryLabel: 'STANDARD',
    code: 'EN 1993-1-1:2005',
    title: 'Eurocode 3: Design of Steel Structures — General Rules & Buildings',
    summary:
      'Covers cross-section classification, bending resistance, shear buckling, and stability of steel portal frames.',
    source: 'CEN / TC 250',
    meta: 'Cited in PRJ-204',
    verified: true,
    previewSection: 'Section 6.2.5',
    previewTitle: 'EN 1993-1-1: Bending Resistance',
    previewBody:
      'The design value of the bending moment MEd at each cross-section shall satisfy MEd / Mc,Rd ≤ 1.0, where Mc,Rd for Class 1 and Class 2 cross-sections is determined from the plastic section modulus Wpl,y.',
    equationLabel: 'Eq. (6.13) — Plastic Moment Resistance:',
    equationFormula: 'Mc,Rd = (Wpl,y · fy) / γM0',
    equationExample: 'IPE 300 (S355): Wpl,y = 628.4 cm³ · γM0 = 1.00 → Mc,Rd = 223.1 kN·m',
    bibtex: '@standard{EN1993-1-1, title={Eurocode 3: Design of steel structures}, organization={CEN}, year={2005}}',
  },
  {
    id: 'timoshenko-1961',
    category: 'standards',
    categoryLabel: 'BOOK',
    code: 'TIMOSHENKO & GERE',
    title: 'Theory of Elastic Stability (2nd Edition)',
    summary:
      'Foundational analytical derivations for Euler column buckling, frame sway stability, and critical load factors λcr.',
    source: 'McGraw-Hill',
    meta: 'Structural Mechanics',
    verified: true,
    previewSection: 'Chapter 2 · §2.10',
    previewTitle: 'Elastic Buckling of Portal Frames',
    previewBody:
      'In a multi-column frame with rigid beam-column joints, lateral stiffness couples with axial compression in the interior columns. The critical elastic load factor λcr equals the ratio of critical buckling load Pcr to the applied axial demand.',
    equationLabel: 'Euler Critical Buckling Load:',
    equationFormula: 'Pcr = (π² · E · Iy) / (K · L)²',
    equationExample: 'IPE 300 (H = 4.50 m, K = 1.0): Pcr ≈ 8,553 kN',
    bibtex: '@book{timoshenko1961theory, title={Theory of Elastic Stability}, author={Timoshenko, S. P. and Gere, J. M.}, year={1961}, publisher={McGraw-Hill}}',
  },
  {
    id: 'chen-rossi-geotech',
    category: 'papers',
    categoryLabel: 'PAPER',
    code: 'DOI: 10.1016/j.compgeo',
    title: '3D Shear Strength Reduction for Layered Cohesive Slopes',
    summary:
      'Numerical benchmarking of Mohr-Coulomb elasto-plastic finite element convergence under transient phreatic drawdown.',
    source: 'A. Chen, M. Rossi',
    meta: 'Geotechnical Eng.',
    verified: true,
    previewSection: 'Section 3.2',
    previewTitle: 'Mohr-Coulomb Strength Reduction Factor',
    previewBody:
      'By progressively scaling cohesion c′ and friction angle tan(φ′) by a strength reduction factor SRF until non-convergence occurs, the critical slip surface emerges naturally without assumed slice geometry.',
    equationLabel: 'Factored Shear Strength Envelope:',
    equationFormula: 'τf = (c′ + σ′ · tan φ′) / SRF',
    equationExample: 'PRJ-198 Clay Layer: c′ = 18 kPa, φ′ = 24° → FS = 1.12',
    bibtex: '@article{chen2024ssr, title={3D Shear Strength Reduction for Layered Cohesive Slopes}, author={Chen, A. and Rossi, M.}, journal={Computers and Geotechnics}, year={2024}}',
  },
  {
    id: 'sl-note-042',
    category: 'notes',
    categoryLabel: 'LAB NOTE',
    code: 'SL-NOTE-042',
    title: 'Solver Verification: Euler-Bernoulli vs. Timoshenko Beam Elements',
    summary:
      'Internal laboratory note comparing shear locking and deflection residuals for L/h < 10 steel girders.',
    source: 'Dr. Elena Vance',
    meta: 'Updated 2d ago',
    previewSection: 'Verification §1.4',
    previewTitle: 'Slenderness & Shear Deformation Threshold',
    previewBody:
      'For IPE 300 beams spanning L = 6.00 m (L/h = 20), shear deformation contributes under 1.8% of midspan deflection, validating Euler-Bernoulli thin-beam theory inside the StructuraLab 2D frame kernel.',
    equationLabel: 'Midspan Deflection (Simply Supported UDL):',
    equationFormula: 'δmax = (5 · q · L⁴) / (384 · E · Iy)',
    equationExample: 'Rigid continuity at N5 reduces midspan δ compared to pinned spans.',
    bibtex: '@techreport{vance2026eb, title={Solver Verification: Euler-Bernoulli vs. Timoshenko Beam Elements}, author={Vance, Elena}, institution={StructuraLab}, year={2026}}',
  },
  {
    id: 'en-1990',
    category: 'docs',
    categoryLabel: 'TECH DOC',
    code: 'EN 1990:2002',
    title: 'Eurocode 0: Basis of Structural Design — Load Combinations',
    summary:
      'Partial safety factors and combination rules for permanent (G), variable (Q), and lateral wind (W) actions.',
    source: 'CEN / TC 250',
    meta: 'SLS & ULS Rules',
    verified: true,
    previewSection: 'Table A1.2(B)',
    previewTitle: 'Fundamental ULS Combination Eq. (6.10)',
    previewBody:
      'Permanent unfavorable actions use γG = 1.35 while leading variable actions use γQ = 1.50. Serviceability deflection limits commonly adopt δmax ≤ L/250 for roofs and floor beams.',
    equationLabel: 'Combination Equation:',
    equationFormula: 'Ed = Σ(γG,j · Gk,j) + γQ,1 · Qk,1',
    equationExample: 'For L = 6.00 m span: SLS limit L/250 = 24.0 mm',
    bibtex: '@standard{EN1990, title={Eurocode 0: Basis of structural design}, organization={CEN}, year={2002}}',
  },
  {
    id: 'hardy-cross-1936',
    category: 'papers',
    categoryLabel: 'PAPER',
    code: 'UIUC BULLETIN 286',
    title: 'Analysis of Flow in Networks of Conduits or Conductors',
    summary:
      'Classic iterative relaxation procedure enforcing continuity at junctions and zero net head loss around closed loops.',
    source: 'Hardy Cross',
    meta: 'Hydraulics',
    previewSection: 'Iterative Correction',
    previewTitle: 'Flow Correction Term ΔQ',
    previewBody:
      'Starting with continuity-balanced initial flows, each closed loop iteratively updates ΔQ to drive Σhf → 0 within tolerance ε = 10⁻⁵.',
    equationLabel: 'Darcy-Weisbach Loop Correction:',
    equationFormula: 'ΔQ = -Σ(hf) / (2 · Σ|hf / Q|)',
    equationExample: 'Converges typically within 6–12 iterations for 2-loop networks.',
    bibtex: '@techreport{cross1936, title={Analysis of Flow in Networks of Conduits or Conductors}, author={Cross, Hardy}, year={1936}}',
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'n1',
    kind: 'success' as const,
    text: 'Solver Plugin FEA-Shell-v1.8 verified & registered.',
    time: '12m ago',
    unread: true,
  },
  {
    id: 'n2',
    kind: 'warning' as const,
    text: 'PRJ-198 Factor of Safety dropped below 1.25 target.',
    time: '2h ago',
    unread: true,
  },
  {
    id: 'n3',
    kind: 'info' as const,
    text: 'CE-302 Assignment: Frame Buckling Lab due Friday 17:00.',
    time: '1d ago',
    unread: true,
  },
];
