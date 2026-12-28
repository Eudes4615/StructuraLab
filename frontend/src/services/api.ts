/**
 * Client HTTP typé StructuraLab v1.0.
 * Les endpoints sont appelés selon le contrat, mais leur disponibilité dépend
 * de l'implémentation coordonnée côté backend.
 */

export interface Quantity {
  value: number;
  unit: string;
}

export interface PointForce {
  id: string;
  type: "point_force";
  magnitude: Quantity;
  position: Quantity;
}

export interface UniformlyDistributedLoad {
  id: string;
  type: "uniformly_distributed_load";
  magnitude: Quantity;
  start_position: Quantity;
  end_position: Quantity;
}

export interface SimulationRequest {
  schema_version: "1.0";
  simulation_id?: string;
  model: {
    type: string;
    support_configuration: "simply_supported" | "cantilever";
    geometry: { length: Quantity };
    material: { young_modulus?: Quantity };
    section: { second_moment_of_area: Quantity };
  };
  loads: Array<PointForce | UniformlyDistributedLoad>;
  solver?: {
    method?: "analytical";
    sample_count?: number;
    relative_tolerance?: number;
  };
  metadata?: { source?: string; client_version?: string };
}

export interface SeriesPoint {
  x: Quantity;
  value: number;
  unit: string;
}

export interface ShearDiscontinuity {
  x: Quantity;
  left_value: number;
  right_value: number;
  unit: string;
}

export type ShearPoint = SeriesPoint | ShearDiscontinuity;

export interface SimulationResultSuccess {
  schema_version: "1.0";
  simulation_id: string;
  status: "ok";
  model: { type: string; assumptions: string[] };
  units: {
    length: string;
    force: string;
    moment: string;
    distributed_load: string;
    stress: string;
    deflection: string;
    rotation: string;
  };
  reactions: Array<{
    support_id: string;
    position: Quantity;
    component: "vertical_force" | "moment";
    value: number;
    unit: string;
  }>;
  diagrams: {
    shear_force: ShearPoint[];
    bending_moment: SeriesPoint[];
    deflection: SeriesPoint[];
  };
  extrema: {
    max_abs_shear: { value: number; position: Quantity; unit: string };
    max_abs_moment: { value: number; position: Quantity; unit: string };
    max_abs_deflection: { value: number; position: Quantity; unit: string };
  };
  validation: {
    state: "valid" | "numerical_warning";
    checks: Array<{ name: string; passed: boolean; [key: string]: unknown }>;
  };
  warnings: string[];
  solver: { method: string; version: string };
}

export interface SimulationResultError {
  schema_version: "1.0";
  simulation_id: string;
  status: "error";
  error: {
    code:
      | "UNSTABLE"
      | "INSUFFICIENT_SUPPORTS"
      | "INVALID_GEOMETRY"
      | "SINGULAR"
      | "INVALID_LOAD"
      | "MISSING_MATERIAL"
      | "INVALID_REQUEST"
      | "UNSUPPORTED_MODEL";
    message: string;
    details?: Record<string, unknown>;
  };
}

export type SimulationResult = SimulationResultSuccess | SimulationResultError;

export interface TutorRequest {
  question: string;
  result: SimulationResult;
}

export interface TutorResponse {
  answer: string;
  citations: string[];
}

export interface HealthResponse {
  status: "ok";
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly httpStatus?: number,
    readonly code?: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type RequestState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: ApiError };

export type StateListener<T> = (state: RequestState<T>) => void;

/** Exécute une opération et émet explicitement ses états loading/success/error. */
export async function runWithState<T>(
  operation: () => Promise<T>,
  onState: StateListener<T>,
): Promise<T> {
  onState({ status: "loading" });
  try {
    const data = await operation();
    onState({ status: "success", data });
    return data;
  } catch (error) {
    const apiError =
      error instanceof ApiError
        ? error
        : new ApiError(error instanceof Error ? error.message : "Erreur réseau inconnue.");
    onState({ status: "error", error: apiError });
    throw apiError;
  }
}

export interface VisualizationPoint {
  x: number;
  unitX: string;
  value?: number;
  leftValue?: number;
  rightValue?: number;
  unit: string;
}

export interface VisualizationData {
  simulationId: string;
  validationState: "valid" | "numerical_warning";
  warnings: string[];
  shearForce: VisualizationPoint[];
  bendingMoment: VisualizationPoint[];
  deflection: VisualizationPoint[];
}

/** Convertit uniquement un résultat réussi, en conservant valeurs et unités SI. */
export function mapSimulationResult(result: SimulationResult): VisualizationData {
  if (result.status === "error") {
    throw new ApiError(
      `Aucun diagramme ne peut être produit : ${result.error.message}`,
      200,
      result.error.code,
      result.error.details,
    );
  }

  return {
    simulationId: result.simulation_id,
    validationState: result.validation.state,
    warnings: [...result.warnings],
    shearForce: result.diagrams.shear_force.map((point) => ({
      x: point.x.value,
      unitX: point.x.unit,
      unit: point.unit,
      ...( "left_value" in point
        ? { leftValue: point.left_value, rightValue: point.right_value }
        : { value: point.value }),
    })),
    bendingMoment: result.diagrams.bending_moment.map((point) => ({
      x: point.x.value,
      unitX: point.x.unit,
      value: point.value,
      unit: point.unit,
    })),
    deflection: result.diagrams.deflection.map((point) => ({
      x: point.x.value,
      unitX: point.x.unit,
      value: point.value,
      unit: point.unit,
    })),
  };
}

export interface SimulationApiOptions {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const ERROR_CODES: readonly string[] = [
  "UNSTABLE",
  "INSUFFICIENT_SUPPORTS",
  "INVALID_GEOMETRY",
  "SINGULAR",
  "INVALID_LOAD",
  "MISSING_MATERIAL",
  "INVALID_REQUEST",
  "UNSUPPORTED_MODEL",
];

function hasOnlyKeys(value: Record<string, unknown>, allowed: readonly string[]): boolean {
  return Object.keys(value).every((key) => allowed.includes(key));
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isQuantity(value: unknown, unit: string): value is Quantity {
  return isRecord(value) && hasOnlyKeys(value, ["value", "unit"]) &&
    isFiniteNumber(value.value) && value.unit === unit;
}

function isPosition(value: unknown, beamLength: number): value is Quantity {
  return isQuantity(value, "m") && value.value >= 0 && value.value <= beamLength;
}

function isErrorBody(body: unknown): body is SimulationResultError {
  if (!isRecord(body) || !hasOnlyKeys(body, ["schema_version", "simulation_id", "status", "error"]) ||
      body.schema_version !== "1.0" || typeof body.simulation_id !== "string" || body.simulation_id.length === 0 ||
      body.status !== "error" || !isRecord(body.error) ||
      !hasOnlyKeys(body.error, ["code", "message", "details"])) return false;

  const error = body.error;
  if (typeof error.code !== "string" || !ERROR_CODES.includes(error.code) ||
      typeof error.message !== "string" || error.message.length === 0) return false;
  if (!("details" in error)) return true;
  if (!isRecord(error.details)) return false;
  return (! ("field" in error.details) || typeof error.details.field === "string") &&
    (! ("constraint" in error.details) || typeof error.details.constraint === "string");
}

function asApiErrorBody(body: unknown): ApiError | undefined {
  if (!isErrorBody(body)) return undefined;
  return new ApiError(
    body.error.message,
    undefined,
    body.error.code,
    isRecord(body.error.details) ? body.error.details : undefined,
  );
}

function isSeriesPoint(value: unknown, unit: string, beamLength: number): boolean {
  return isRecord(value) && hasOnlyKeys(value, ["x", "value", "unit"]) &&
    isPosition(value.x, beamLength) && isFiniteNumber(value.value) && value.unit === unit;
}

function isShearEntry(value: unknown, beamLength: number): boolean {
  if (!isRecord(value) || value.unit !== "N" || !isPosition(value.x, beamLength)) return false;
  if ("left_value" in value || "right_value" in value) {
    return hasOnlyKeys(value, ["x", "left_value", "right_value", "unit"]) &&
      isFiniteNumber(value.left_value) && isFiniteNumber(value.right_value);
  }
  return hasOnlyKeys(value, ["x", "value", "unit"]) && isFiniteNumber(value.value);
}

function isExtremum(value: unknown, unit: string, beamLength: number): boolean {
  return isRecord(value) && hasOnlyKeys(value, ["value", "position", "unit"]) &&
    isFiniteNumber(value.value) && value.value >= 0 &&
    isPosition(value.position, beamLength) && value.unit === unit;
}

function isValidationCheck(value: unknown): boolean {
  if (!isRecord(value) || !hasOnlyKeys(value, ["name", "passed", "relative_error", "absolute_error", "tolerance", "message"]) ||
      typeof value.name !== "string" || typeof value.passed !== "boolean") return false;
  for (const key of ["relative_error", "absolute_error"] as const) {
    if (key in value && (!isFiniteNumber(value[key]) || value[key] < 0)) return false;
  }
  if ("tolerance" in value && (!isFiniteNumber(value.tolerance) || value.tolerance <= 0)) return false;
  return !("message" in value) || typeof value.message === "string";
}

function isSuccessBody(value: unknown, beamLength: number): value is SimulationResultSuccess {
  if (!isRecord(value)) return false;
  const body = value;
  if (!hasOnlyKeys(body, ["schema_version", "simulation_id", "status", "model", "units", "reactions", "diagrams", "extrema", "validation", "warnings", "solver"]) ||
      body.schema_version !== "1.0" || typeof body.simulation_id !== "string" || body.simulation_id.length === 0 ||
      body.status !== "ok" || !isRecord(body.model) || !hasOnlyKeys(body.model, ["type", "assumptions"]) ||
      body.model.type !== "beam_2d_euler_bernoulli" || !isStringArray(body.model.assumptions) ||
      !isRecord(body.units) || !hasOnlyKeys(body.units, ["length", "force", "moment", "distributed_load", "stress", "deflection", "rotation"]) ||
      body.units.length !== "m" || body.units.force !== "N" || body.units.moment !== "N.m" ||
      body.units.distributed_load !== "N/m" || body.units.stress !== "Pa" ||
      body.units.deflection !== "m" || body.units.rotation !== "rad" ||
      !Array.isArray(body.reactions) || !isRecord(body.diagrams) ||
      !hasOnlyKeys(body.diagrams, ["shear_force", "bending_moment", "deflection"]) ||
      !Array.isArray(body.diagrams.shear_force) || body.diagrams.shear_force.length < 2 ||
      !body.diagrams.shear_force.every((point) => isShearEntry(point, beamLength)) ||
      !Array.isArray(body.diagrams.bending_moment) || body.diagrams.bending_moment.length < 2 ||
      !body.diagrams.bending_moment.every((point) => isSeriesPoint(point, "N.m", beamLength)) ||
      !Array.isArray(body.diagrams.deflection) || body.diagrams.deflection.length < 2 ||
      !body.diagrams.deflection.every((point) => isSeriesPoint(point, "m", beamLength)) ||
      !isRecord(body.extrema) || !hasOnlyKeys(body.extrema, ["max_abs_shear", "max_abs_moment", "max_abs_deflection"]) ||
      !isExtremum(body.extrema.max_abs_shear, "N", beamLength) ||
      !isExtremum(body.extrema.max_abs_moment, "N.m", beamLength) ||
      !isExtremum(body.extrema.max_abs_deflection, "m", beamLength) ||
      !isRecord(body.validation) || !hasOnlyKeys(body.validation, ["state", "checks"]) ||
      (body.validation.state !== "valid" && body.validation.state !== "numerical_warning") ||
      !Array.isArray(body.validation.checks) || !body.validation.checks.every(isValidationCheck) ||
      !isStringArray(body.warnings) || !isRecord(body.solver) ||
      !hasOnlyKeys(body.solver, ["method", "version"]) ||
      typeof body.solver.method !== "string" || typeof body.solver.version !== "string") return false;

  return body.reactions.every((reaction) => isRecord(reaction) &&
    hasOnlyKeys(reaction, ["support_id", "position", "component", "value", "unit"]) &&
    typeof reaction.support_id === "string" && isPosition(reaction.position, beamLength) &&
    isFiniteNumber(reaction.value) &&
    ((reaction.component === "vertical_force" && reaction.unit === "N") ||
      (reaction.component === "moment" && reaction.unit === "N.m")));
}

function isSimulationResult(body: unknown, beamLength: number | undefined): body is SimulationResult {
  if (isErrorBody(body)) return true;
  if (!isRecord(body) || beamLength === undefined || !Number.isFinite(beamLength) || beamLength <= 0) return false;
  return isSuccessBody(body, beamLength);
}

function requestedBeamLength(request: SimulationRequest): number | undefined {
  const model = isRecord(request) ? request.model : undefined;
  const geometry = isRecord(model) ? model.geometry : undefined;
  const length = isRecord(geometry) ? geometry.length : undefined;
  return isQuantity(length, "m") && length.value > 0 ? length.value : undefined;
}

export class SimulationApiClient {
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: SimulationApiOptions = {}) {
    this.baseUrl = (options.baseUrl ?? "").replace(/\/$/, "");
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
  }

  async health(): Promise<HealthResponse> {
    const body = await this.requestJson<unknown>("/health", { method: "GET" });
    if (!isRecord(body) || body.status !== "ok") {
      throw new ApiError("Réponse /health non conforme au contrat.");
    }
    return { status: "ok" };
  }

  async simulate(request: SimulationRequest): Promise<SimulationResult> {
    const body = await this.requestJson<unknown>("/simulate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
    if (!isSimulationResult(body, requestedBeamLength(request))) {
      throw new ApiError("Réponse /simulate invalide ou incompatible avec le contrat v1.0.");
    }
    return body;
  }

  async askTutor(request: TutorRequest): Promise<TutorResponse> {
    if (request.question.length > 2000) {
      throw new ApiError("La question dépasse la limite contractuelle de 2 000 caractères.", undefined, "INVALID_REQUEST");
    }
    const body = await this.requestJson<unknown>("/tutor/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
    if (!isRecord(body) || typeof body.answer !== "string" || !Array.isArray(body.citations) || !body.citations.every((item) => typeof item === "string")) {
      throw new ApiError("Réponse /tutor/ask invalide ou incompatible avec le contrat.");
    }
    return { answer: body.answer, citations: body.citations };
  }

  private async requestJson<T>(path: string, init: RequestInit): Promise<T> {
    let response: Response;
    try {
      response = await this.fetchImpl(`${this.baseUrl}${path}`, {
        ...init,
        headers: { Accept: "application/json", ...init.headers },
      });
    } catch (error) {
      throw new ApiError(error instanceof Error ? error.message : "Service API inaccessible.");
    }

    const raw = await response.text();
    let body: unknown;
    try {
      body = raw.length > 0 ? JSON.parse(raw) : undefined;
    } catch {
      throw new ApiError("La réponse du serveur n’est pas un JSON valide.", response.status);
    }

    if (!response.ok) {
      const contractError = asApiErrorBody(body);
      if (contractError) {
        throw new ApiError(contractError.message, response.status, contractError.code, contractError.details);
      }
      throw new ApiError(`La requête a échoué avec le statut HTTP ${response.status}.`, response.status);
    }
    if (body === undefined) throw new ApiError("Le serveur a renvoyé une réponse JSON vide.", response.status);
    return body as T;
  }
}
