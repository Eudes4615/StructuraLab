import type { BeamLoad, SupportConfiguration } from "../components/beamEditorTypes";
import type { SimulationRequest, SimulationResult } from "../services/api";

export const G = 9.81; // m/s^2
export const RHO_WATER = 1000; // kg/m^3
export const GAMMA_WATER = 9.81; // kN/m^3
export const ABS_TOLERANCE = 1e-9;

function macaulay(x: number, a: number, power: number): number {
  const diff = x - a;
  if (diff <= 0) return 0;
  return diff ** power;
}

/**
 * Solveur analytique Euler-Bernoulli 2D (port exact des conventions
 * docs/scientific/conventions.md et scientific_engine/analytical/beam_solver.py),
 * étendu par superposition exacte aux charges multiples et partielles.
 */
export function solveBeamAnalytically(
  request: SimulationRequest,
): SimulationResult {
  const simId =
    request.simulation_id && request.simulation_id.trim().length > 0
      ? request.simulation_id
      : `local-${Date.now().toString(36)}`;

  const errorResult = (
    code:
      | "UNSTABLE"
      | "INSUFFICIENT_SUPPORTS"
      | "INVALID_GEOMETRY"
      | "SINGULAR"
      | "INVALID_LOAD"
      | "MISSING_MATERIAL"
      | "INVALID_REQUEST"
      | "UNSUPPORTED_MODEL",
    message: string,
    field?: string,
  ): SimulationResult => ({
    schema_version: "1.0",
    simulation_id: simId,
    status: "error",
    error: {
      code,
      message,
      ...(field ? { details: { field } } : {}),
    },
  });

  if (request.schema_version !== "1.0") {
    return errorResult("INVALID_REQUEST", "schema_version must be 1.0.", "schema_version");
  }
  if (request.model.type !== "beam_2d_euler_bernoulli") {
    return errorResult("UNSUPPORTED_MODEL", "Modèle non pris en charge.", "model.type");
  }
  const support = request.model.support_configuration;
  if (support !== "simply_supported" && support !== "cantilever") {
    return errorResult("UNSTABLE", "Configuration d'appuis inconnue ou instable.", "model.support_configuration");
  }

  const L = request.model.geometry.length.value;
  if (!Number.isFinite(L) || L <= 0) {
    return errorResult("INVALID_GEOMETRY", "La longueur L doit être strictement positive.", "model.geometry.length.value");
  }
  const E = request.model.material.young_modulus?.value;
  if (E === undefined || !Number.isFinite(E)) {
    return errorResult("MISSING_MATERIAL", "Le module d'Young E est requis.", "model.material.young_modulus");
  }
  if (E <= 0) {
    return errorResult("INVALID_GEOMETRY", "Le module d'Young E doit être strictement positif.", "model.material.young_modulus.value");
  }
  const I = request.model.section.second_moment_of_area.value;
  if (!Number.isFinite(I) || I <= 0) {
    return errorResult("INVALID_GEOMETRY", "Le moment quadratique I doit être strictement positif.", "model.section.second_moment_of_area.value");
  }
  if (!request.loads || request.loads.length === 0) {
    return errorResult("INVALID_LOAD", "Au moins une charge est requise.", "loads");
  }

  const ids = new Set<string>();
  for (const load of request.loads) {
    if (!load.id || ids.has(load.id)) {
      return errorResult("INVALID_LOAD", "Les identifiants de charge doivent être uniques.", "loads[].id");
    }
    ids.add(load.id);
    if (!Number.isFinite(load.magnitude.value)) {
      return errorResult("INVALID_LOAD", "La valeur de charge doit être finie.", "loads[].magnitude.value");
    }
    if (load.type === "point_force") {
      if (!Number.isFinite(load.position.value) || load.position.value < 0 || load.position.value > L) {
        return errorResult("INVALID_GEOMETRY", "Position de force ponctuelle hors de [0, L].", "loads[].position.value");
      }
    } else {
      const a = load.start_position.value;
      const b = load.end_position.value;
      if (!Number.isFinite(a) || !Number.isFinite(b) || a < 0 || b > L || a >= b) {
        return errorResult("INVALID_GEOMETRY", "Intervalle de charge répartie invalide dans [0, L].", "loads[]");
      }
    }
  }

  const EI = E * I;
  const sampleCount = Math.min(Math.max(request.solver?.sample_count ?? 201, 21), 1001);
  const tolerance = request.solver?.relative_tolerance ?? 1e-6;

  // Compute global reactions by linear superposition
  let totalLoad = 0;
  let totalMomentAbout0 = 0;
  let rA = 0;
  let rB = 0;
  let mA = 0;

  for (const load of request.loads) {
    if (load.type === "point_force") {
      const P = load.magnitude.value;
      const a = load.position.value;
      totalLoad += P;
      totalMomentAbout0 += P * a;
      if (support === "simply_supported") {
        const rb = (P * a) / L;
        rB += rb;
        rA += P - rb;
      } else {
        rA += P;
        mA += P * a;
      }
    } else {
      const w = load.magnitude.value;
      const a = load.start_position.value;
      const b = load.end_position.value;
      const W = w * (b - a);
      const xc = (a + b) / 2;
      totalLoad += W;
      totalMomentAbout0 += W * xc;
      if (support === "simply_supported") {
        const rb = (W * xc) / L;
        rB += rb;
        rA += W - rb;
      } else {
        rA += W;
        mA += W * xc;
      }
    }
  }

  // Exact evaluation at any x in [0, L]
  const evalAt = (x: number): { vLeft: number; vRight: number; m: number; w: number } => {
    let vLeft = rA;
    let vRight = rA;
    let m = support === "cantilever" ? -mA + rA * x : rA * x;
    let eiW = 0;

    if (support === "simply_supported") {
      eiW = -(rA / 6) * x ** 3;
      let c1Term = (rA / 6) * L ** 3;

      for (const load of request.loads) {
        if (load.type === "point_force") {
          const P = load.magnitude.value;
          const a = load.position.value;
          if (x > a + ABS_TOLERANCE) vLeft -= P;
          if (x >= a - ABS_TOLERANCE) vRight -= P;
          m -= P * macaulay(x, a, 1);
          eiW += (P / 6) * macaulay(x, a, 3);
          c1Term -= (P / 6) * (L - a) ** 3;
        } else {
          const wq = load.magnitude.value;
          const a = load.start_position.value;
          const b = load.end_position.value;
          const dv = -wq * (macaulay(x, a, 1) - macaulay(x, b, 1));
          vLeft += dv;
          vRight += dv;
          m -= (wq / 2) * (macaulay(x, a, 2) - macaulay(x, b, 2));
          eiW += (wq / 24) * (macaulay(x, a, 4) - macaulay(x, b, 4));
          c1Term -= (wq / 24) * ((L - a) ** 4 - (L - b) ** 4);
        }
      }
      const c1 = c1Term / L;
      eiW += c1 * x;
    } else {
      eiW = (mA / 2) * x ** 2 - (rA / 6) * x ** 3;
      for (const load of request.loads) {
        if (load.type === "point_force") {
          const P = load.magnitude.value;
          const a = load.position.value;
          // At free end x = L with P at L, preserve C-01 convention V(L) = P
          if (a < L - ABS_TOLERANCE) {
            if (x > a + ABS_TOLERANCE) vLeft -= P;
            if (x >= a - ABS_TOLERANCE) vRight -= P;
          }
          m -= P * macaulay(x, a, 1);
          eiW += (P / 6) * macaulay(x, a, 3);
        } else {
          const wq = load.magnitude.value;
          const a = load.start_position.value;
          const b = load.end_position.value;
          const dv = -wq * (macaulay(x, a, 1) - macaulay(x, b, 1));
          vLeft += dv;
          vRight += dv;
          m -= (wq / 2) * (macaulay(x, a, 2) - macaulay(x, b, 2));
          eiW += (wq / 24) * (macaulay(x, a, 4) - macaulay(x, b, 4));
        }
      }
    }

    // Clamp tiny floating-point noise at exact boundary points
    const wClean = Math.abs(eiW / EI) < 1e-18 ? 0 : eiW / EI;
    const mClean = Math.abs(m) < 1e-12 ? 0 : m;
    return { vLeft, vRight, m: mClean, w: wClean };
  };

  // Sample grid including exact point-force coordinates
  const xsSet = new Set<number>();
  for (let i = 0; i < sampleCount; i++) {
    xsSet.add((L * i) / (sampleCount - 1));
  }
  for (const load of request.loads) {
    if (load.type === "point_force") {
      xsSet.add(load.position.value);
    } else {
      xsSet.add(load.start_position.value);
      xsSet.add(load.end_position.value);
    }
  }
  const xs = Array.from(xsSet).sort((a, b) => a - b);

  const shearSeries: Array<
    | { x: { value: number; unit: "m" }; value: number; unit: "N" }
    | { x: { value: number; unit: "m" }; left_value: number; right_value: number; unit: "N" }
  > = [];
  const momentSeries: Array<{ x: { value: number; unit: "m" }; value: number; unit: "N.m" }> = [];
  const deflectionSeries: Array<{ x: { value: number; unit: "m" }; value: number; unit: "m" }> = [];

  let maxShear = { value: 0, x: 0 };
  let maxMoment = { value: 0, x: 0 };
  let maxDeflection = { value: 0, x: 0 };

  for (const x of xs) {
    const { vLeft, vRight, m, w } = evalAt(x);
    if (Math.abs(vLeft - vRight) > 1e-6) {
      shearSeries.push({ x: { value: x, unit: "m" }, left_value: vLeft, right_value: vRight, unit: "N" });
    } else {
      shearSeries.push({ x: { value: x, unit: "m" }, value: vRight, unit: "N" });
    }
    momentSeries.push({ x: { value: x, unit: "m" }, value: m, unit: "N.m" });
    deflectionSeries.push({ x: { value: x, unit: "m" }, value: w, unit: "m" });

    const sAbs = Math.max(Math.abs(vLeft), Math.abs(vRight));
    if (sAbs > maxShear.value) maxShear = { value: sAbs, x };
    if (Math.abs(m) > maxMoment.value) maxMoment = { value: Math.abs(m), x };
    if (Math.abs(w) > maxDeflection.value) maxDeflection = { value: Math.abs(w), x };
  }

  const reactions =
    support === "simply_supported"
      ? [
          { support_id: "A", position: { value: 0, unit: "m" }, component: "vertical_force" as const, value: rA, unit: "N" },
          { support_id: "B", position: { value: L, unit: "m" }, component: "vertical_force" as const, value: rB, unit: "N" },
        ]
      : [
          { support_id: "A", position: { value: 0, unit: "m" }, component: "vertical_force" as const, value: rA, unit: "N" },
          { support_id: "A", position: { value: 0, unit: "m" }, component: "moment" as const, value: mA, unit: "N.m" },
        ];

  // Equilibrium & boundary checks
  const forceError =
    support === "simply_supported"
      ? Math.abs(rA + rB - totalLoad)
      : Math.abs(rA - totalLoad);
  const momentError =
    support === "simply_supported"
      ? Math.abs(rB * L - totalMomentAbout0)
      : Math.abs(mA - totalMomentAbout0);

  const v0 = deflectionSeries[0]?.value ?? 0;
  const vL = deflectionSeries[deflectionSeries.length - 1]?.value ?? 0;
  const mL = momentSeries[momentSeries.length - 1]?.value ?? 0;
  const boundaryError =
    support === "simply_supported"
      ? Math.max(Math.abs(v0), Math.abs(vL))
      : Math.max(Math.abs(v0), Math.abs(mL));
  const boundaryOk = boundaryError <= Math.max(ABS_TOLERANCE, tolerance * Math.max(maxMoment.value, 1));

  const checks = [
    {
      name: "vertical_force_equilibrium",
      passed: forceError <= Math.max(ABS_TOLERANCE, tolerance * Math.max(Math.abs(totalLoad), 1)),
      absolute_error: forceError,
      tolerance,
    },
    {
      name: "moment_equilibrium",
      passed: momentError <= Math.max(ABS_TOLERANCE, tolerance * Math.max(Math.abs(totalMomentAbout0), maxMoment.value, 1)),
      absolute_error: momentError,
      tolerance,
    },
    {
      name: "support_boundary_conditions",
      passed: boundaryOk,
      absolute_error: boundaryError,
      tolerance,
    },
  ];

  const allPassed = checks.every((c) => c.passed);

  return {
    schema_version: "1.0",
    simulation_id: simId,
    status: "ok",
    model: {
      type: "beam_2d_euler_bernoulli",
      assumptions: [
        "Euler-Bernoulli",
        "linear_elastic",
        "small_displacements",
        "constant_E",
        "constant_I",
        "static",
        "superposition_enabled",
      ],
    },
    units: {
      length: "m",
      force: "N",
      moment: "N.m",
      distributed_load: "N/m",
      stress: "Pa",
      deflection: "m",
      rotation: "rad",
    },
    reactions,
    diagrams: {
      shear_force: shearSeries,
      bending_moment: momentSeries,
      deflection: deflectionSeries,
    },
    extrema: {
      max_abs_shear: { value: maxShear.value, position: { value: maxShear.x, unit: "m" }, unit: "N" },
      max_abs_moment: { value: maxMoment.value, position: { value: maxMoment.x, unit: "m" }, unit: "N.m" },
      max_abs_deflection: { value: maxDeflection.value, position: { value: maxDeflection.x, unit: "m" }, unit: "m" },
    },
    validation: {
      state: allPassed ? "valid" : "numerical_warning",
      checks,
    },
    warnings: allPassed ? [] : ["Un ou plusieurs contrôles numériques dépassent la tolérance cible."],
    solver: {
      method: "analytical",
      version: "0.2.0-local",
    },
  };
}

// =========================================================================
// 2. Materials Science Solver
// =========================================================================

export type MaterialPresetId = "steel_s355" | "steel_s235" | "concrete_c30" | "alu_6061" | "glulam_gl28h" | "custom";

export interface MaterialPreset {
  id: MaterialPresetId;
  name: string;
  category: string;
  youngModulus: number; // Pa
  yieldStrength: number; // Pa
  density: number; // kg/m^3
  poissonRatio: number;
  thermalAlpha: number; // 1/K
  ultimateStrain: number; // dimensionless
  note: string;
}

export const MATERIAL_PRESETS: readonly MaterialPreset[] = [
  {
    id: "steel_s355",
    name: "Acier S355",
    category: "Métal de structure",
    youngModulus: 210e9,
    yieldStrength: 355e6,
    density: 7850,
    poissonRatio: 0.3,
    thermalAlpha: 12e-6,
    ultimateStrain: 0.15,
    note: "Conforme aux nuances courantes EN 1993-1-1 pour ouvrages de génie civil.",
  },
  {
    id: "steel_s235",
    name: "Acier S235",
    category: "Métal de structure",
    youngModulus: 210e9,
    yieldStrength: 235e6,
    density: 7850,
    poissonRatio: 0.3,
    thermalAlpha: 12e-6,
    ultimateStrain: 0.18,
    note: "Nuance ductile standard pour charpentes et passerelles légères.",
  },
  {
    id: "concrete_c30",
    name: "Béton C30/37",
    category: "Matériau minéral",
    youngModulus: 33e9,
    yieldStrength: 30e6,
    density: 2500,
    poissonRatio: 0.2,
    thermalAlpha: 10e-6,
    ultimateStrain: 0.0035,
    note: "Résistance caractéristique en compression (modèle linéaire équivalent).",
  },
  {
    id: "alu_6061",
    name: "Aluminium 6061-T6",
    category: "Alliage léger",
    youngModulus: 69e9,
    yieldStrength: 276e6,
    density: 2700,
    poissonRatio: 0.33,
    thermalAlpha: 23.6e-6,
    ultimateStrain: 0.12,
    note: "Bon rapport résistance / masse, module d'élasticité trois fois plus faible que l'acier.",
  },
  {
    id: "glulam_gl28h",
    name: "Bois lamellé GL28h",
    category: "Matériau biosourcé",
    youngModulus: 12.6e9,
    yieldStrength: 28e6,
    density: 460,
    poissonRatio: 0.35,
    thermalAlpha: 5e-6,
    ultimateStrain: 0.008,
    note: "Faible poids propre et très bonne efficacité environnementale en flexion.",
  },
];

export type SectionShape = "i_beam" | "rectangle" | "hollow_rect" | "circular";

export interface SectionParams {
  shape: SectionShape;
  height: number; // m
  width: number; // m
  flangeThickness: number; // m (for i_beam)
  webThickness: number; // m (for i_beam)
  wallThickness: number; // m (for hollow_rect)
}

export interface MaterialsState {
  presetId: MaterialPresetId;
  youngModulus: number; // Pa
  yieldStrength: number; // Pa
  density: number; // kg/m^3
  poissonRatio: number;
  thermalAlpha: number; // 1/K
  deltaT: number; // °C / K
  section: SectionParams;
}

export interface MaterialResult {
  area: number; // m^2
  secondMomentOfArea: number; // m^4
  yMax: number; // m
  elasticModulusW: number; // m^3
  selfWeightPerMeter: number; // N/m
  bendingStressMax: number; // Pa
  yieldStrain: number; // dimensionless
  operatingStrain: number; // dimensionless
  thermalStrain: number; // dimensionless
  thermalStressRestrained: number; // Pa
  utilizationRatio: number; // sigma / fy
  safetyFactor: number; // fy / sigma
  status: "safe" | "warning" | "critical";
  curve: Array<{ strain: number; stress: number }>; // for stress-strain chart
}

export function computeSectionProperties(section: SectionParams): { area: number; inertia: number; yMax: number } {
  const h = Math.max(section.height, 0.02);
  const b = Math.max(section.width, 0.02);

  if (section.shape === "rectangle") {
    return {
      area: b * h,
      inertia: (b * h ** 3) / 12,
      yMax: h / 2,
    };
  }
  if (section.shape === "circular") {
    return {
      area: (Math.PI * h ** 2) / 4,
      inertia: (Math.PI * h ** 4) / 64,
      yMax: h / 2,
    };
  }
  if (section.shape === "hollow_rect") {
    const t = Math.min(Math.max(section.wallThickness, 0.002), Math.min(b, h) * 0.45);
    const bi = b - 2 * t;
    const hi = h - 2 * t;
    return {
      area: b * h - bi * hi,
      inertia: (b * h ** 3 - bi * hi ** 3) / 12,
      yMax: h / 2,
    };
  }
  // i_beam (symmetric I/H profile)
  const tf = Math.min(Math.max(section.flangeThickness, 0.003), h * 0.35);
  const tw = Math.min(Math.max(section.webThickness, 0.002), b * 0.6);
  const hw = h - 2 * tf;
  const area = 2 * b * tf + hw * tw;
  const inertia = (b * h ** 3 - (b - tw) * hw ** 3) / 12;
  return { area, inertia, yMax: h / 2 };
}

export function solveMaterials(state: MaterialsState, maxAbsMomentNm: number): MaterialResult {
  const { area, inertia, yMax } = computeSectionProperties(state.section);
  const elasticModulusW = inertia / Math.max(yMax, 1e-6);
  const selfWeightPerMeter = state.density * G * area;
  const bendingStressMax = Math.abs(maxAbsMomentNm) / Math.max(elasticModulusW, 1e-9);
  const yieldStrain = state.yieldStrength / Math.max(state.youngModulus, 1);
  const operatingStrain = bendingStressMax / Math.max(state.youngModulus, 1);
  const thermalStrain = state.thermalAlpha * state.deltaT;
  const thermalStressRestrained = state.youngModulus * Math.abs(thermalStrain);
  const utilizationRatio = bendingStressMax / Math.max(state.yieldStrength, 1);
  const safetyFactor = bendingStressMax > 0 ? state.yieldStrength / bendingStressMax : Infinity;

  let status: "safe" | "warning" | "critical" = "safe";
  if (utilizationRatio > 1.0) status = "critical";
  else if (utilizationRatio > 0.8) status = "warning";

  // Bilinear elastic-hardening curve up to max(2.2 * eps_y, 1.3 * eps_op)
  const epsMaxPlot = Math.max(yieldStrain * 2.5, operatingStrain * 1.25, 0.002);
  const hardeningSlope = state.youngModulus * 0.03;
  const curve: Array<{ strain: number; stress: number }> = [];
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const eps = (epsMaxPlot * i) / steps;
    const stress =
      eps <= yieldStrain
        ? state.youngModulus * eps
        : state.yieldStrength + hardeningSlope * (eps - yieldStrain);
    curve.push({ strain: eps, stress });
  }

  return {
    area,
    secondMomentOfArea: inertia,
    yMax,
    elasticModulusW,
    selfWeightPerMeter,
    bendingStressMax,
    yieldStrain,
    operatingStrain,
    thermalStrain,
    thermalStressRestrained,
    utilizationRatio,
    safetyFactor,
    status,
    curve,
  };
}

// =========================================================================
// 3. Geotechnics Solver (Terzaghi / Meyerhof bearing capacity + stresses)
// =========================================================================

export interface GeotechState {
  soilName: string;
  unitWeight: number; // kN/m^3 (dry/moist)
  saturatedWeight: number; // kN/m^3
  cohesion: number; // kPa
  frictionAngleDeg: number; // degrees
  waterTableDepth: number; // m below ground surface
  footingWidth: number; // m (B)
  footingLength: number; // m (L_f)
  embedmentDepth: number; // m (D_f)
  coupleWaterFromHydraulics: boolean;
}

export interface StressProfilePoint {
  depth: number; // m
  totalStress: number; // kPa
  porePressure: number; // kPa
  effectiveStress: number; // kPa
}

export interface GeotechResult {
  nc: number;
  nq: number;
  ngamma: number;
  appliedVerticalKn: number;
  appliedMomentKnm: number;
  eccentricity: number; // m
  effectiveWidth: number; // m
  appliedPressureKpa: number;
  overburdenEffectiveKpa: number;
  ultimateCapacityKpa: number;
  safetyFactor: number;
  settlementEstimateMm: number; // elastic estimate
  status: "safe" | "warning" | "critical";
  profile: StressProfilePoint[];
  effectiveWaterDepth: number;
}

export function solveGeotech(
  state: GeotechState,
  verticalReactionN: number,
  momentReactionNm: number,
  coupledWaterDepthM?: number,
): GeotechResult {
  const zw =
    state.coupleWaterFromHydraulics && coupledWaterDepthM !== undefined
      ? Math.max(0, coupledWaterDepthM)
      : Math.max(0, state.waterTableDepth);

  const phiDeg = Math.min(Math.max(state.frictionAngleDeg, 0), 45);
  const phiRad = (phiDeg * Math.PI) / 180;
  const tanPhi = Math.tan(phiRad);

  const nq = Math.exp(Math.PI * tanPhi) * Math.tan(Math.PI / 4 + phiRad / 2) ** 2;
  const nc = phiDeg < 0.01 ? 5.14 : (nq - 1) / tanPhi;
  const ngamma = 2 * (nq + 1) * tanPhi;

  const gamma = Math.max(state.unitWeight, 10);
  const gammaSat = Math.max(state.saturatedWeight, gamma);
  const gammaSub = Math.max(gammaSat - GAMMA_WATER, 1);

  const B = Math.max(state.footingWidth, 0.3);
  const Lf = Math.max(state.footingLength, 0.3);
  const Df = Math.max(state.embedmentDepth, 0);

  // Overburden effective stress at depth Df
  const totalAtDf =
    zw >= Df ? gamma * Df : gamma * zw + gammaSat * (Df - zw);
  const uAtDf = zw >= Df ? 0 : GAMMA_WATER * (Df - zw);
  const overburdenEffectiveKpa = Math.max(totalAtDf - uAtDf, 0);

  // Effective unit weight within influence zone [Df, Df + B]
  let gammaEff = gamma;
  if (zw <= Df) {
    gammaEff = gammaSub;
  } else if (zw < Df + B) {
    const ratio = (zw - Df) / B;
    gammaEff = gammaSub + ratio * (gamma - gammaSub);
  }

  const appliedVerticalKn = Math.max(Math.abs(verticalReactionN) / 1000, 0);
  const appliedMomentKnm = Math.abs(momentReactionNm) / 1000;
  const eccentricity =
    appliedVerticalKn > 1e-6 ? Math.min(appliedMomentKnm / appliedVerticalKn, B * 0.48) : 0;
  const effectiveWidth = Math.max(B - 2 * eccentricity, 0.1);
  const appliedPressureKpa = appliedVerticalKn / (effectiveWidth * Lf);

  const ultimateCapacityKpa =
    Math.max(state.cohesion, 0) * nc +
    overburdenEffectiveKpa * nq +
    0.5 * gammaEff * effectiveWidth * ngamma;

  const safetyFactor =
    appliedPressureKpa > 1e-6 ? ultimateCapacityKpa / appliedPressureKpa : Infinity;

  // Indicative elastic settlement (Schmertmann/Boussinesq simplified, Es ~ 15-80 MPa from phi)
  const soilModulusKpa = (12000 + phiDeg * 1400 + Math.max(state.cohesion, 0) * 180);
  const settlementEstimateMm =
    (appliedPressureKpa * effectiveWidth * 0.85 * 1000) / Math.max(soilModulusKpa, 1000);

  let status: "safe" | "warning" | "critical" = "safe";
  if (safetyFactor < 1.5 || eccentricity > B / 3) status = "critical";
  else if (safetyFactor < 2.5 || eccentricity > B / 6) status = "warning";

  const profile: StressProfilePoint[] = [];
  const maxDepth = 8;
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const z = (maxDepth * i) / steps;
    const totalStress = zw >= z ? gamma * z : gamma * zw + gammaSat * (z - zw);
    const porePressure = zw >= z ? 0 : GAMMA_WATER * (z - zw);
    profile.push({
      depth: z,
      totalStress,
      porePressure,
      effectiveStress: Math.max(totalStress - porePressure, 0),
    });
  }

  return {
    nc,
    nq,
    ngamma,
    appliedVerticalKn,
    appliedMomentKnm,
    eccentricity,
    effectiveWidth,
    appliedPressureKpa,
    overburdenEffectiveKpa,
    ultimateCapacityKpa,
    safetyFactor,
    settlementEstimateMm,
    status,
    profile,
    effectiveWaterDepth: zw,
  };
}

// =========================================================================
// 4. Hydraulics Solver (Manning open channel + hydrodynamic thrust)
// =========================================================================

export interface HydraulicsState {
  channelWidth: number; // m (b)
  slope: number; // m/m (S0)
  manningN: number; // s/m^(1/3)
  discharge: number; // m^3/s (Q)
  bankHeight: number; // m (distance from bed to soil surface)
  pierWidth: number; // m (projected width against flow)
  dragCoefficient: number; // C_d
}

export interface HydraulicsResult {
  normalDepth: number; // m (y_n)
  criticalDepth: number; // m (y_c)
  velocity: number; // m/s
  froude: number;
  regime: "Fluvial" | "Critique" | "Torrentiel";
  specificEnergy: number; // m
  hydraulicRadius: number; // m
  hydrostaticForceN: number; // N on pier
  hydrodynamicDragN: number; // N on pier
  totalHydraulicLoadN: number; // N
  equivalentWaterTableDepthM: number; // m below ground surface
  status: "safe" | "warning" | "critical";
  energyCurve: Array<{ depth: number; energy: number }>;
}

function manningDischarge(y: number, b: number, s0: number, n: number): number {
  const area = b * y;
  const perimeter = b + 2 * y;
  const rh = area / perimeter;
  return (1 / n) * area * rh ** (2 / 3) * Math.sqrt(s0);
}

export function solveHydraulics(state: HydraulicsState): HydraulicsResult {
  const b = Math.max(state.channelWidth, 0.2);
  const s0 = Math.max(state.slope, 1e-5);
  const n = Math.max(state.manningN, 0.008);
  const q = Math.max(state.discharge, 0.01);

  // Bisection solver for Manning normal depth y_n
  let lo = 0.001;
  let hi = 25;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (manningDischarge(mid, b, s0, n) < q) lo = mid;
    else hi = mid;
  }
  const normalDepth = (lo + hi) / 2;
  const area = b * normalDepth;
  const hydraulicRadius = area / (b + 2 * normalDepth);
  const velocity = q / area;
  const froude = velocity / Math.sqrt(G * normalDepth);
  const criticalDepth = (q ** 2 / (G * b ** 2)) ** (1 / 3);
  const specificEnergy = normalDepth + velocity ** 2 / (2 * G);

  const regime: "Fluvial" | "Critique" | "Torrentiel" =
    froude < 0.95 ? "Fluvial" : froude <= 1.05 ? "Critique" : "Torrentiel";

  const bp = Math.max(state.pierWidth, 0.1);
  const cd = Math.max(state.dragCoefficient, 0.2);
  const hydrostaticForceN = 0.5 * RHO_WATER * G * normalDepth ** 2 * bp;
  const hydrodynamicDragN = 0.5 * cd * RHO_WATER * velocity ** 2 * (bp * normalDepth);
  const totalHydraulicLoadN = hydrostaticForceN + hydrodynamicDragN;

  const equivalentWaterTableDepthM = Math.max(0, state.bankHeight - normalDepth);

  let status: "safe" | "warning" | "critical" = "safe";
  if (normalDepth >= state.bankHeight || froude > 1.2) status = "critical";
  else if (normalDepth >= state.bankHeight * 0.78 || froude > 0.85) status = "warning";

  const maxYPlot = Math.max(normalDepth * 1.9, criticalDepth * 2.1, state.bankHeight * 1.05, 1.5);
  const energyCurve: Array<{ depth: number; energy: number }> = [];
  const yStart = Math.max(criticalDepth * 0.35, 0.08);
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const y = yStart + ((maxYPlot - yStart) * i) / steps;
    const v = q / (b * y);
    const e = y + v ** 2 / (2 * G);
    if (e <= maxYPlot * 2.4) {
      energyCurve.push({ depth: y, energy: e });
    }
  }

  return {
    normalDepth,
    criticalDepth,
    velocity,
    froude,
    regime,
    specificEnergy,
    hydraulicRadius,
    hydrostaticForceN,
    hydrodynamicDragN,
    totalHydraulicLoadN,
    equivalentWaterTableDepthM,
    status,
    energyCurve,
  };
}

// =========================================================================
// Helper: Build SimulationRequest from Beam State
// =========================================================================

export interface BeamProjectState {
  length: number;
  youngModulus: number;
  secondMomentOfArea: number;
  supportConfiguration: SupportConfiguration;
  loads: BeamLoad[];
}

export function buildBeamSimulationRequest(beam: BeamProjectState): SimulationRequest {
  return {
    schema_version: "1.0",
    model: {
      type: "beam_2d_euler_bernoulli",
      support_configuration: beam.supportConfiguration,
      geometry: { length: { value: beam.length, unit: "m" } },
      material: { young_modulus: { value: beam.youngModulus, unit: "Pa" } },
      section: { second_moment_of_area: { value: beam.secondMomentOfArea, unit: "m^4" } },
    },
    loads: beam.loads.map((load) =>
      load.type === "point_force"
        ? {
            id: load.id,
            type: "point_force" as const,
            magnitude: { value: load.magnitude.value, unit: "N" },
            position: { value: load.position.value, unit: "m" },
          }
        : {
            id: load.id,
            type: "uniformly_distributed_load" as const,
            magnitude: { value: load.magnitude.value, unit: "N/m" },
            start_position: { value: load.start_position.value, unit: "m" },
            end_position: { value: load.end_position.value, unit: "m" },
          },
    ),
  };
}
