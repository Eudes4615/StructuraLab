import crypto from 'node:crypto';

export interface ContractQuantity {
  value: number;
  unit: string;
}

export interface PointForceInput {
  id: string;
  type: 'point_force';
  magnitude: ContractQuantity;
  position: ContractQuantity;
}

export interface UdlInput {
  id: string;
  type: 'uniformly_distributed_load';
  magnitude: ContractQuantity;
  start_position: ContractQuantity;
  end_position: ContractQuantity;
}

export type ContractLoad = PointForceInput | UdlInput;

export interface SimulationRequestPayload {
  schema_version: '1.0';
  simulation_id?: string;
  model: {
    type: string;
    support_configuration: 'simply_supported' | 'cantilever';
    geometry: { length: ContractQuantity };
    material: { young_modulus?: ContractQuantity };
    section: { second_moment_of_area: ContractQuantity };
  };
  loads: ContractLoad[];
  solver?: {
    method?: 'analytical';
    sample_count?: number;
    relative_tolerance?: number;
  };
  metadata?: {
    source?: string;
    client_version?: string;
  };
}

export type ContractErrorCode =
  | 'UNSTABLE'
  | 'INSUFFICIENT_SUPPORTS'
  | 'INVALID_GEOMETRY'
  | 'SINGULAR'
  | 'INVALID_LOAD'
  | 'MISSING_MATERIAL'
  | 'INVALID_REQUEST'
  | 'UNSUPPORTED_MODEL';

export interface ContractErrorEnvelope {
  schema_version: '1.0';
  simulation_id: string;
  status: 'error';
  error: {
    code: ContractErrorCode;
    message: string;
    details?: {
      field?: string;
      constraint?: string;
    };
  };
}

export interface ContractSuccessEnvelope {
  schema_version: '1.0';
  simulation_id: string;
  status: 'ok';
  model: {
    type: 'beam_2d_euler_bernoulli';
    assumptions: string[];
  };
  units: {
    length: 'm';
    force: 'N';
    moment: 'N.m';
    distributed_load: 'N/m';
    stress: 'Pa';
    deflection: 'm';
    rotation: 'rad';
  };
  reactions: Array<{
    support_id: string;
    position: { value: number; unit: 'm' };
    component: 'vertical_force' | 'moment';
    value: number;
    unit: 'N' | 'N.m';
  }>;
  diagrams: {
    shear_force: Array<
      | { x: { value: number; unit: 'm' }; value: number; unit: 'N' }
      | { x: { value: number; unit: 'm' }; left_value: number; right_value: number; unit: 'N' }
    >;
    bending_moment: Array<{ x: { value: number; unit: 'm' }; value: number; unit: 'N.m' }>;
    deflection: Array<{ x: { value: number; unit: 'm' }; value: number; unit: 'm' }>;
  };
  extrema: {
    max_abs_shear: { value: number; position: { value: number; unit: 'm' }; unit: 'N' };
    max_abs_moment: { value: number; position: { value: number; unit: 'm' }; unit: 'N.m' };
    max_abs_deflection: { value: number; position: { value: number; unit: 'm' }; unit: 'm' };
  };
  validation: {
    state: 'valid' | 'numerical_warning';
    checks: Array<{
      name: string;
      passed: boolean;
      relative_error?: number;
      absolute_error?: number;
      tolerance?: number;
      message?: string;
    }>;
  };
  warnings: string[];
  solver: {
    method: 'analytical';
    version: string;
  };
}

export type ContractSimulationResult = ContractSuccessEnvelope | ContractErrorEnvelope;

export interface HttpSimulationOutcome {
  httpStatus: 200 | 422;
  body: ContractSimulationResult;
}

const ABS_TOLERANCE = 1e-9;
const SOLVER_VERSION = '1.0.0';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function unknownKey(obj: Record<string, unknown>, allowed: readonly string[]): string | null {
  for (const key of Object.keys(obj)) {
    if (!allowed.includes(key)) return key;
  }
  return null;
}

export function extractSimulationId(raw: unknown): string {
  if (isRecord(raw) && typeof raw.simulation_id === 'string') {
    const len = raw.simulation_id.length;
    if (len >= 1 && len <= 128) return raw.simulation_id;
  }
  return crypto.randomUUID();
}

export function makeErrorEnvelope(
  simulationId: string,
  code: ContractErrorCode,
  message: string,
  details?: { field?: string; constraint?: string },
): ContractErrorEnvelope {
  const envelope: ContractErrorEnvelope = {
    schema_version: '1.0',
    simulation_id: simulationId,
    status: 'error',
    error: {
      code,
      message,
    },
  };
  if (details && (details.field !== undefined || details.constraint !== undefined)) {
    envelope.error.details = {
      ...(details.field !== undefined ? { field: details.field } : {}),
      ...(details.constraint !== undefined ? { constraint: details.constraint } : {}),
    };
  }
  return envelope;
}

function validateQuantityShape(
  value: unknown,
  expectedUnit: string,
  fieldPath: string,
): { ok: true; value: number } | { ok: false; message: string; field: string; constraint?: string } {
  if (!isRecord(value)) {
    return { ok: false, message: `${fieldPath} must be an object { value, unit }.`, field: fieldPath };
  }
  const extra = unknownKey(value, ['value', 'unit']);
  if (extra) {
    return {
      ok: false,
      message: `Unknown field "${extra}" in ${fieldPath}.`,
      field: `${fieldPath}.${extra}`,
      constraint: 'additionalProperties: false',
    };
  }
  if (!isFiniteNumber(value.value)) {
    return { ok: false, message: `${fieldPath}.value must be a finite number.`, field: `${fieldPath}.value` };
  }
  if (value.unit !== expectedUnit) {
    return {
      ok: false,
      message: `${fieldPath}.unit must be "${expectedUnit}".`,
      field: `${fieldPath}.unit`,
      constraint: `unit == ${expectedUnit}`,
    };
  }
  return { ok: true, value: value.value };
}

function macaulay(x: number, a: number, power: number): number {
  const diff = x - a;
  if (diff <= 0) return 0;
  return diff ** power;
}

function cleanZero(value: number, eps = 1e-12): number {
  if (Object.is(value, -0) || Math.abs(value) < eps) return 0;
  return value;
}

function clampPosition(x: number, beamLength: number): number {
  if (x < 0 && x > -ABS_TOLERANCE) return 0;
  if (x > beamLength && x < beamLength + ABS_TOLERANCE) return beamLength;
  return cleanZero(x, 1e-15);
}

/**
 * Validates and solves a StructuraLab SimulationRequest v1.0.
 * - Structural/schema violations -> HTTP 422 with INVALID_REQUEST
 * - Physical/business violations -> HTTP 200 with status: "error"
 * - Valid models -> HTTP 200 with status: "ok"
 */
export function executeSimulationContract(rawBody: unknown): HttpSimulationOutcome {
  const simId = extractSimulationId(rawBody);
  const fail422 = (message: string, field?: string, constraint?: string): HttpSimulationOutcome => ({
    httpStatus: 422,
    body: makeErrorEnvelope(simId, 'INVALID_REQUEST', message, field || constraint ? { field, constraint } : undefined),
  });
  const fail200 = (
    code: ContractErrorCode,
    message: string,
    field?: string,
    constraint?: string,
  ): HttpSimulationOutcome => ({
    httpStatus: 200,
    body: makeErrorEnvelope(simId, code, message, field || constraint ? { field, constraint } : undefined),
  });

  if (!isRecord(rawBody)) {
    return fail422('SimulationRequest must be a JSON object.');
  }

  const topExtra = unknownKey(rawBody, ['schema_version', 'simulation_id', 'model', 'loads', 'solver', 'metadata']);
  if (topExtra) {
    return fail422(`Unknown field "${topExtra}" in SimulationRequest.`, topExtra, 'additionalProperties: false');
  }

  if (rawBody.schema_version !== '1.0') {
    return fail422('schema_version must be exactly "1.0".', 'schema_version', '1.0');
  }

  if ('simulation_id' in rawBody) {
    if (typeof rawBody.simulation_id !== 'string' || rawBody.simulation_id.length < 1 || rawBody.simulation_id.length > 128) {
      return fail422('simulation_id must be a string with length between 1 and 128.', 'simulation_id');
    }
  }

  if ('metadata' in rawBody) {
    if (!isRecord(rawBody.metadata)) {
      return fail422('metadata must be an object.', 'metadata');
    }
    const metaExtra = unknownKey(rawBody.metadata, ['source', 'client_version']);
    if (metaExtra) {
      return fail422(`Unknown field "${metaExtra}" in metadata.`, `metadata.${metaExtra}`, 'additionalProperties: false');
    }
    if ('source' in rawBody.metadata && (typeof rawBody.metadata.source !== 'string' || rawBody.metadata.source.length > 128)) {
      return fail422('metadata.source must be a string of max 128 characters.', 'metadata.source');
    }
    if (
      'client_version' in rawBody.metadata &&
      (typeof rawBody.metadata.client_version !== 'string' || rawBody.metadata.client_version.length > 64)
    ) {
      return fail422('metadata.client_version must be a string of max 64 characters.', 'metadata.client_version');
    }
  }

  // Solver options (structural validation)
  let sampleCount = 201;
  let relativeTolerance = 1e-6;
  if ('solver' in rawBody) {
    if (!isRecord(rawBody.solver)) {
      return fail422('solver must be an object.', 'solver');
    }
    const solverExtra = unknownKey(rawBody.solver, ['method', 'sample_count', 'relative_tolerance']);
    if (solverExtra) {
      return fail422(`Unknown field "${solverExtra}" in solver.`, `solver.${solverExtra}`, 'additionalProperties: false');
    }
    if ('method' in rawBody.solver && rawBody.solver.method !== 'analytical') {
      return fail422('solver.method must be "analytical".', 'solver.method', 'analytical');
    }
    if ('sample_count' in rawBody.solver) {
      const sc = rawBody.solver.sample_count;
      if (typeof sc !== 'number' || !Number.isInteger(sc) || sc < 2 || sc > 10001) {
        return fail422('solver.sample_count must be an integer between 2 and 10001.', 'solver.sample_count', '2 <= sample_count <= 10001');
      }
      sampleCount = sc;
    }
    if ('relative_tolerance' in rawBody.solver) {
      const tol = rawBody.solver.relative_tolerance;
      if (!isFiniteNumber(tol) || tol <= 0) {
        return fail422('solver.relative_tolerance must be a finite strictly positive number.', 'solver.relative_tolerance', '> 0');
      }
      relativeTolerance = tol;
    }
  }

  // Model structural validation
  const model = rawBody.model;
  if (!isRecord(model)) {
    return fail422('model is required and must be an object.', 'model');
  }
  const modelExtra = unknownKey(model, ['type', 'support_configuration', 'geometry', 'material', 'section']);
  if (modelExtra) {
    return fail422(`Unknown field "${modelExtra}" in model.`, `model.${modelExtra}`, 'additionalProperties: false');
  }

  if (typeof model.type !== 'string' || model.type.length < 1 || model.type.length > 128) {
    return fail422('model.type must be a non-empty string (max 128 chars).', 'model.type');
  }
  if (model.support_configuration !== 'simply_supported' && model.support_configuration !== 'cantilever') {
    return fail422(
      'model.support_configuration must be "simply_supported" or "cantilever".',
      'model.support_configuration',
      'simply_supported | cantilever',
    );
  }
  const support = model.support_configuration;

  // Geometry structural validation
  if (!isRecord(model.geometry)) {
    return fail422('model.geometry must be an object.', 'model.geometry');
  }
  const geoExtra = unknownKey(model.geometry, ['length']);
  if (geoExtra) {
    return fail422(`Unknown field "${geoExtra}" in model.geometry.`, `model.geometry.${geoExtra}`, 'additionalProperties: false');
  }
  const lengthCheck = validateQuantityShape(model.geometry.length, 'm', 'model.geometry.length');
  if (!lengthCheck.ok) {
    return fail422(lengthCheck.message, lengthCheck.field, lengthCheck.constraint);
  }
  const L = lengthCheck.value;

  // Material structural validation (young_modulus is optional in schema -> MISSING_MATERIAL in business step)
  if (!isRecord(model.material)) {
    return fail422('model.material must be an object.', 'model.material');
  }
  const matExtra = unknownKey(model.material, ['young_modulus']);
  if (matExtra) {
    return fail422(`Unknown field "${matExtra}" in model.material.`, `model.material.${matExtra}`, 'additionalProperties: false');
  }
  let E: number | undefined;
  if ('young_modulus' in model.material) {
    const eCheck = validateQuantityShape(model.material.young_modulus, 'Pa', 'model.material.young_modulus');
    if (!eCheck.ok) {
      return fail422(eCheck.message, eCheck.field, eCheck.constraint);
    }
    E = eCheck.value;
  }

  // Section structural validation
  if (!isRecord(model.section)) {
    return fail422('model.section must be an object.', 'model.section');
  }
  const secExtra = unknownKey(model.section, ['second_moment_of_area']);
  if (secExtra) {
    return fail422(`Unknown field "${secExtra}" in model.section.`, `model.section.${secExtra}`, 'additionalProperties: false');
  }
  const iCheck = validateQuantityShape(model.section.second_moment_of_area, 'm^4', 'model.section.second_moment_of_area');
  if (!iCheck.ok) {
    return fail422(iCheck.message, iCheck.field, iCheck.constraint);
  }
  const I = iCheck.value;

  // Loads structural validation
  if (!Array.isArray(rawBody.loads) || rawBody.loads.length === 0) {
    return fail422('loads must be a non-empty array.', 'loads', 'minItems: 1');
  }

  const parsedLoads: ContractLoad[] = [];
  for (let idx = 0; idx < rawBody.loads.length; idx++) {
    const item = rawBody.loads[idx];
    if (!isRecord(item)) {
      return fail422(`loads[${idx}] must be an object.`, `loads[${idx}]`);
    }
    if (typeof item.id !== 'string' || item.id.length < 1 || item.id.length > 64) {
      return fail422(`loads[${idx}].id must be a non-empty string (max 64 chars).`, `loads[${idx}].id`);
    }
    if (item.type === 'point_force') {
      const extra = unknownKey(item, ['id', 'type', 'magnitude', 'position']);
      if (extra) {
        return fail422(`Unknown field "${extra}" in point_force load.`, `loads[${idx}].${extra}`, 'additionalProperties: false');
      }
      const mag = validateQuantityShape(item.magnitude, 'N', `loads[${idx}].magnitude`);
      if (!mag.ok) return fail422(mag.message, mag.field, mag.constraint);
      const pos = validateQuantityShape(item.position, 'm', `loads[${idx}].position`);
      if (!pos.ok) return fail422(pos.message, pos.field, pos.constraint);
      parsedLoads.push({
        id: item.id,
        type: 'point_force',
        magnitude: { value: mag.value, unit: 'N' },
        position: { value: pos.value, unit: 'm' },
      });
    } else if (item.type === 'uniformly_distributed_load') {
      const extra = unknownKey(item, ['id', 'type', 'magnitude', 'start_position', 'end_position']);
      if (extra) {
        return fail422(`Unknown field "${extra}" in uniformly_distributed_load.`, `loads[${idx}].${extra}`, 'additionalProperties: false');
      }
      const mag = validateQuantityShape(item.magnitude, 'N/m', `loads[${idx}].magnitude`);
      if (!mag.ok) return fail422(mag.message, mag.field, mag.constraint);
      const start = validateQuantityShape(item.start_position, 'm', `loads[${idx}].start_position`);
      if (!start.ok) return fail422(start.message, start.field, start.constraint);
      const end = validateQuantityShape(item.end_position, 'm', `loads[${idx}].end_position`);
      if (!end.ok) return fail422(end.message, end.field, end.constraint);
      parsedLoads.push({
        id: item.id,
        type: 'uniformly_distributed_load',
        magnitude: { value: mag.value, unit: 'N/m' },
        start_position: { value: start.value, unit: 'm' },
        end_position: { value: end.value, unit: 'm' },
      });
    } else {
      return fail422(`loads[${idx}].type must be "point_force" or "uniformly_distributed_load".`, `loads[${idx}].type`);
    }
  }

  // =========================================================================
  // Business validation (HTTP 200 status: "error") in strict contract priority:
  // 1. INVALID_GEOMETRY -> 2. MISSING_MATERIAL -> 3. INVALID_LOAD -> ... -> 7. UNSUPPORTED_MODEL
  // =========================================================================
  if (L <= 0) {
    return fail200('INVALID_GEOMETRY', 'La longueur L de la poutre doit être strictement positive.', 'model.geometry.length.value', '> 0');
  }
  if (E !== undefined && E <= 0) {
    return fail200('INVALID_GEOMETRY', 'Le module d’Young E doit être strictement positif.', 'model.material.young_modulus.value', '> 0');
  }
  if (I <= 0) {
    return fail200('INVALID_GEOMETRY', 'Le moment quadratique I doit être strictement positif.', 'model.section.second_moment_of_area.value', '> 0');
  }

  for (let idx = 0; idx < parsedLoads.length; idx++) {
    const load = parsedLoads[idx];
    if (load.type === 'point_force') {
      if (load.position.value < 0 || load.position.value > L) {
        return fail200(
          'INVALID_GEOMETRY',
          `La position de la charge "${load.id}" est hors de [0, L].`,
          `loads[${idx}].position.value`,
          '0 <= position <= L',
        );
      }
    } else {
      const a = load.start_position.value;
      const b = load.end_position.value;
      if (a < 0 || b > L || a >= b) {
        return fail200(
          'INVALID_GEOMETRY',
          `L’intervalle [${a}, ${b}] de la charge "${load.id}" est invalide pour [0, L].`,
          `loads[${idx}]`,
          '0 <= start_position < end_position <= L',
        );
      }
    }
  }

  if (E === undefined) {
    return fail200(
      'MISSING_MATERIAL',
      'Le module d’Young est requis pour le modèle élastique Euler-Bernoulli.',
      'model.material.young_modulus',
      'required',
    );
  }

  const seenIds = new Set<string>();
  for (let idx = 0; idx < parsedLoads.length; idx++) {
    const loadId = parsedLoads[idx].id;
    if (seenIds.has(loadId)) {
      return fail200('INVALID_LOAD', `Identifiant de charge dupliqué : "${loadId}".`, `loads[${idx}].id`, 'unique');
    }
    seenIds.add(loadId);
  }

  if (model.type !== 'beam_2d_euler_bernoulli') {
    return fail200(
      'UNSUPPORTED_MODEL',
      `Le modèle "${model.type}" n’est pas pris en charge ; seul "beam_2d_euler_bernoulli" est implémenté.`,
      'model.type',
      'beam_2d_euler_bernoulli',
    );
  }

  // =========================================================================
  // Exact Analytical Euler-Bernoulli Solver (Superposition)
  // =========================================================================
  const EI = E * I;
  let totalLoad = 0;
  let totalMomentAbout0 = 0;
  let rA = 0;
  let rB = 0;
  let mA = 0;

  for (const load of parsedLoads) {
    if (load.type === 'point_force') {
      const P = load.magnitude.value;
      const a = load.position.value;
      totalLoad += P;
      totalMomentAbout0 += P * a;
      if (support === 'simply_supported') {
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
      if (support === 'simply_supported') {
        const rb = (W * xc) / L;
        rB += rb;
        rA += W - rb;
      } else {
        rA += W;
        mA += W * xc;
      }
    }
  }

  const evalAt = (x: number): { vLeft: number; vRight: number; m: number; w: number; theta: number } => {
    let vLeft = rA;
    let vRight = rA;
    let m = support === 'cantilever' ? -mA + rA * x : rA * x;
    let eiTheta = 0;
    let eiW = 0;

    if (support === 'simply_supported') {
      eiTheta = -(rA / 2) * x ** 2;
      eiW = -(rA / 6) * x ** 3;
      let c1Term = (rA / 6) * L ** 3;

      for (const load of parsedLoads) {
        if (load.type === 'point_force') {
          const P = load.magnitude.value;
          const a = load.position.value;
          if (x > a + ABS_TOLERANCE) vLeft -= P;
          if (x >= a - ABS_TOLERANCE) vRight -= P;
          m -= P * macaulay(x, a, 1);
          eiTheta += (P / 2) * macaulay(x, a, 2);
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
          eiTheta += (wq / 6) * (macaulay(x, a, 3) - macaulay(x, b, 3));
          eiW += (wq / 24) * (macaulay(x, a, 4) - macaulay(x, b, 4));
          c1Term -= (wq / 24) * ((L - a) ** 4 - (L - b) ** 4);
        }
      }
      const c1 = c1Term / L;
      eiTheta += c1;
      eiW += c1 * x;
    } else {
      eiTheta = mA * x - (rA / 2) * x ** 2;
      eiW = (mA / 2) * x ** 2 - (rA / 6) * x ** 3;
      for (const load of parsedLoads) {
        if (load.type === 'point_force') {
          const P = load.magnitude.value;
          const a = load.position.value;
          // At free end x=L with P at L, retain C-01 convention V(L)=P
          if (a < L - ABS_TOLERANCE) {
            if (x > a + ABS_TOLERANCE) vLeft -= P;
            if (x >= a - ABS_TOLERANCE) vRight -= P;
          }
          m -= P * macaulay(x, a, 1);
          eiTheta += (P / 2) * macaulay(x, a, 2);
          eiW += (P / 6) * macaulay(x, a, 3);
        } else {
          const wq = load.magnitude.value;
          const a = load.start_position.value;
          const b = load.end_position.value;
          const dv = -wq * (macaulay(x, a, 1) - macaulay(x, b, 1));
          vLeft += dv;
          vRight += dv;
          m -= (wq / 2) * (macaulay(x, a, 2) - macaulay(x, b, 2));
          eiTheta += (wq / 6) * (macaulay(x, a, 3) - macaulay(x, b, 3));
          eiW += (wq / 24) * (macaulay(x, a, 4) - macaulay(x, b, 4));
        }
      }
    }

    return {
      vLeft: cleanZero(vLeft),
      vRight: cleanZero(vRight),
      m: cleanZero(m),
      w: cleanZero(eiW / EI, 1e-18),
      theta: cleanZero(eiTheta / EI, 1e-18),
    };
  };

  // Sample grid preserving exact requested sampleCount plus load coordinates
  const xsSet = new Set<number>();
  for (let i = 0; i < sampleCount; i++) {
    xsSet.add(clampPosition((L * i) / (sampleCount - 1), L));
  }
  for (const load of parsedLoads) {
    if (load.type === 'point_force') {
      xsSet.add(clampPosition(load.position.value, L));
    } else {
      xsSet.add(clampPosition(load.start_position.value, L));
      xsSet.add(clampPosition(load.end_position.value, L));
    }
  }
  const xs = Array.from(xsSet).sort((a, b) => a - b);

  const shearSeries: ContractSuccessEnvelope['diagrams']['shear_force'] = [];
  const momentSeries: ContractSuccessEnvelope['diagrams']['bending_moment'] = [];
  const deflectionSeries: ContractSuccessEnvelope['diagrams']['deflection'] = [];

  let maxShear = { value: 0, x: 0 };
  let maxMoment = { value: 0, x: 0 };
  let maxDeflection = { value: 0, x: 0 };

  for (const x of xs) {
    const { vLeft, vRight, m, w } = evalAt(x);
    if (Math.abs(vLeft - vRight) > 1e-6) {
      shearSeries.push({ x: { value: x, unit: 'm' }, left_value: vLeft, right_value: vRight, unit: 'N' });
    } else {
      shearSeries.push({ x: { value: x, unit: 'm' }, value: vRight, unit: 'N' });
    }
    momentSeries.push({ x: { value: x, unit: 'm' }, value: m, unit: 'N.m' });
    deflectionSeries.push({ x: { value: x, unit: 'm' }, value: w, unit: 'm' });

    const sAbs = Math.max(Math.abs(vLeft), Math.abs(vRight));
    if (sAbs > maxShear.value) maxShear = { value: sAbs, x };
    if (Math.abs(m) > maxMoment.value) maxMoment = { value: Math.abs(m), x };
    if (Math.abs(w) > maxDeflection.value) maxDeflection = { value: Math.abs(w), x };
  }

  const reactions: ContractSuccessEnvelope['reactions'] =
    support === 'simply_supported'
      ? [
          { support_id: 'A', position: { value: 0, unit: 'm' }, component: 'vertical_force', value: cleanZero(rA), unit: 'N' },
          { support_id: 'B', position: { value: L, unit: 'm' }, component: 'vertical_force', value: cleanZero(rB), unit: 'N' },
        ]
      : [
          { support_id: 'A', position: { value: 0, unit: 'm' }, component: 'vertical_force', value: cleanZero(rA), unit: 'N' },
          { support_id: 'A', position: { value: 0, unit: 'm' }, component: 'moment', value: cleanZero(mA), unit: 'N.m' },
        ];

  const forceError = support === 'simply_supported' ? Math.abs(rA + rB - totalLoad) : Math.abs(rA - totalLoad);
  const momentError = support === 'simply_supported' ? Math.abs(rB * L - totalMomentAbout0) : Math.abs(mA - totalMomentAbout0);

  const end0 = evalAt(0);
  const endL = evalAt(L);
  const hasFreeEndPointForce =
    support === 'cantilever' &&
    parsedLoads.some((ld) => ld.type === 'point_force' && Math.abs(ld.position.value - L) <= ABS_TOLERANCE);

  const boundaryError =
    support === 'simply_supported'
      ? Math.max(Math.abs(end0.w), Math.abs(endL.w))
      : Math.max(Math.abs(end0.w), Math.abs(end0.theta), Math.abs(endL.m), hasFreeEndPointForce ? 0 : Math.abs(endL.vRight));

  const boundaryOk =
    support === 'simply_supported'
      ? Math.abs(end0.w) <= ABS_TOLERANCE && Math.abs(endL.w) <= ABS_TOLERANCE
      : Math.abs(end0.w) <= ABS_TOLERANCE &&
        Math.abs(end0.theta) <= 1e-6 &&
        Math.abs(endL.m) <= ABS_TOLERANCE &&
        (hasFreeEndPointForce || Math.abs(endL.vRight) <= ABS_TOLERANCE);

  const checks: ContractSuccessEnvelope['validation']['checks'] = [
    {
      name: 'vertical_force_equilibrium',
      passed: forceError <= Math.max(ABS_TOLERANCE, relativeTolerance * Math.max(Math.abs(totalLoad), 1)),
      absolute_error: forceError,
      tolerance: relativeTolerance,
    },
    {
      name: 'moment_equilibrium',
      passed: momentError <= Math.max(ABS_TOLERANCE, relativeTolerance * Math.max(Math.abs(totalMomentAbout0), maxMoment.value, 1)),
      absolute_error: momentError,
      tolerance: relativeTolerance,
    },
    {
      name: 'support_boundary_conditions',
      passed: boundaryOk,
      absolute_error: boundaryError,
      tolerance: relativeTolerance,
    },
  ];

  // Add analytical reference checks when matching the 4 Phase-1 reference cases
  if (parsedLoads.length === 1) {
    const only = parsedLoads[0];
    let refM: number | null = null;
    let refW: number | null = null;

    if (support === 'simply_supported' && only.type === 'point_force' && Math.abs(only.position.value - L / 2) <= ABS_TOLERANCE) {
      refM = Math.abs((only.magnitude.value * L) / 4);
      refW = Math.abs((only.magnitude.value * L ** 3) / (48 * EI));
    } else if (
      support === 'simply_supported' &&
      only.type === 'uniformly_distributed_load' &&
      Math.abs(only.start_position.value) <= ABS_TOLERANCE &&
      Math.abs(only.end_position.value - L) <= ABS_TOLERANCE
    ) {
      refM = Math.abs((only.magnitude.value * L ** 2) / 8);
      refW = Math.abs((5 * only.magnitude.value * L ** 4) / (384 * EI));
    } else if (support === 'cantilever' && only.type === 'point_force' && Math.abs(only.position.value - L) <= ABS_TOLERANCE) {
      refM = Math.abs(only.magnitude.value * L);
      refW = Math.abs((only.magnitude.value * L ** 3) / (3 * EI));
    } else if (
      support === 'cantilever' &&
      only.type === 'uniformly_distributed_load' &&
      Math.abs(only.start_position.value) <= ABS_TOLERANCE &&
      Math.abs(only.end_position.value - L) <= ABS_TOLERANCE
    ) {
      refM = Math.abs((only.magnitude.value * L ** 2) / 2);
      refW = Math.abs((only.magnitude.value * L ** 4) / (8 * EI));
    }

    if (refM !== null && refW !== null) {
      const relM = Math.abs(maxMoment.value - refM) / Math.max(refM, ABS_TOLERANCE);
      const relW = Math.abs(maxDeflection.value - refW) / Math.max(refW, ABS_TOLERANCE);
      checks.push(
        {
          name: 'analytical_reference_Mmax',
          passed: relM <= relativeTolerance,
          relative_error: relM,
          tolerance: relativeTolerance,
        },
        {
          name: 'analytical_reference_vmax',
          passed: relW <= relativeTolerance,
          relative_error: relW,
          tolerance: relativeTolerance,
        },
      );
    }
  }

  const allPassed = checks.every((c) => c.passed);

  return {
    httpStatus: 200,
    body: {
      schema_version: '1.0',
      simulation_id: simId,
      status: 'ok',
      model: {
        type: 'beam_2d_euler_bernoulli',
        assumptions: [
          'Euler-Bernoulli',
          'linear_elastic',
          'small_displacements',
          'constant_E',
          'constant_I',
          'static',
          'self_weight_excluded',
        ],
      },
      units: {
        length: 'm',
        force: 'N',
        moment: 'N.m',
        distributed_load: 'N/m',
        stress: 'Pa',
        deflection: 'm',
        rotation: 'rad',
      },
      reactions,
      diagrams: {
        shear_force: shearSeries,
        bending_moment: momentSeries,
        deflection: deflectionSeries,
      },
      extrema: {
        max_abs_shear: { value: maxShear.value, position: { value: maxShear.x, unit: 'm' }, unit: 'N' },
        max_abs_moment: { value: maxMoment.value, position: { value: maxMoment.x, unit: 'm' }, unit: 'N.m' },
        max_abs_deflection: { value: maxDeflection.value, position: { value: maxDeflection.x, unit: 'm' }, unit: 'm' },
      },
      validation: {
        state: allPassed ? 'valid' : 'numerical_warning',
        checks,
      },
      warnings: allPassed ? [] : ['Un ou plusieurs contrôles numériques dépassent la tolérance cible.'],
      solver: {
        method: 'analytical',
        version: SOLVER_VERSION,
      },
    },
  };
}
