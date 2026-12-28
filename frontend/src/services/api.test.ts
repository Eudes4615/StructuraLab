import {
  ApiError,
  mapSimulationResult,
  runWithState,
  SimulationApiClient,
  SimulationResultSuccess,
} from "./api";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function response(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const validResult: SimulationResultSuccess = {
  schema_version: "1.0",
  simulation_id: "test-1",
  status: "ok",
  model: { type: "beam_2d_euler_bernoulli", assumptions: ["Euler-Bernoulli"] },
  units: {
    length: "m", force: "N", moment: "N.m", distributed_load: "N/m",
    stress: "Pa", deflection: "m", rotation: "rad",
  },
  reactions: [],
  diagrams: {
    shear_force: [
      { x: { value: 0, unit: "m" }, value: 6, unit: "N" },
      { x: { value: 3, unit: "m" }, left_value: 6, right_value: -6, unit: "N" },
      { x: { value: 6, unit: "m" }, value: -6, unit: "N" },
    ],
    bending_moment: [
      { x: { value: 0, unit: "m" }, value: 0, unit: "N.m" },
      { x: { value: 3, unit: "m" }, value: 18, unit: "N.m" },
    ],
    deflection: [
      { x: { value: 0, unit: "m" }, value: 0, unit: "m" },
      { x: { value: 3, unit: "m" }, value: 0.003, unit: "m" },
    ],
  },
  extrema: {
    max_abs_shear: { value: 6, position: { value: 0, unit: "m" }, unit: "N" },
    max_abs_moment: { value: 18, position: { value: 3, unit: "m" }, unit: "N.m" },
    max_abs_deflection: { value: 0.003, position: { value: 3, unit: "m" }, unit: "m" },
  },
  validation: { state: "valid", checks: [] },
  warnings: [],
  solver: { method: "analytical", version: "test" },
};

async function assertInvalidSimulationPayload(body: unknown, message: string): Promise<void> {
  const client = new SimulationApiClient({ fetchImpl: async () => response(body) });
  let rejected = false;
  try {
    await client.simulate({
      schema_version: "1.0",
      model: {
        type: "beam_2d_euler_bernoulli",
        support_configuration: "simply_supported",
        geometry: { length: { value: 6, unit: "m" } },
        material: {},
        section: { second_moment_of_area: { value: 8e-5, unit: "m^4" } },
      },
      loads: [{ id: "P1", type: "point_force", magnitude: { value: 12_000, unit: "N" }, position: { value: 3, unit: "m" } }],
    });
  } catch (error) {
    rejected = error instanceof ApiError;
  }
  assert(rejected, message);
}

async function main(): Promise<void> {
  let capturedUrl = "";
  let capturedInit: RequestInit | undefined;
  const client = new SimulationApiClient({
    baseUrl: "http://localhost:8000/",
    fetchImpl: async (input, init) => {
      capturedUrl = String(input);
      capturedInit = init;
      return response(validResult);
    },
  });

  const result = await client.simulate({
    schema_version: "1.0",
    model: {
      type: "beam_2d_euler_bernoulli",
      support_configuration: "simply_supported",
      geometry: { length: { value: 6, unit: "m" } },
      material: { young_modulus: { value: 200e9, unit: "Pa" } },
      section: { second_moment_of_area: { value: 8e-5, unit: "m^4" } },
    },
    loads: [{ id: "P1", type: "point_force", magnitude: { value: 12_000, unit: "N" }, position: { value: 3, unit: "m" } }],
  });
  assert(capturedUrl === "http://localhost:8000/simulate", "base URL/path normalization failed");
  assert(capturedInit?.method === "POST", "simulate must use POST");
  assert(capturedInit?.headers !== undefined, "JSON headers must be set");
  assert(result.status === "ok", "successful result must be returned");

  const mapped = mapSimulationResult(result);
  assert(mapped.simulationId === "test-1", "simulation id must be retained");
  assert(mapped.shearForce[1].leftValue === 6 && mapped.shearForce[1].rightValue === -6, "shear discontinuity must be preserved");
  assert(mapped.bendingMoment[1].unit === "N.m", "SI unit must be preserved");

  const missingSolver = { ...validResult } as unknown as Record<string, unknown>;
  delete missingSolver.solver;
  await assertInvalidSimulationPayload(missingSolver, "success result must include the required solver metadata");

  const outOfRangePosition = {
    ...validResult,
    diagrams: {
      ...validResult.diagrams,
      bending_moment: [
        { ...validResult.diagrams.bending_moment[0], x: { value: 8, unit: "m" } },
        ...validResult.diagrams.bending_moment.slice(1),
      ],
    },
  };
  await assertInvalidSimulationPayload(outOfRangePosition, "series positions outside the requested beam length must be rejected");

  const malformedCheck = {
    ...validResult,
    validation: { state: "valid", checks: [{ name: "equilibrium", passed: "yes" }] },
  };
  await assertInvalidSimulationPayload(malformedCheck, "validation checks must match the required field types");

  await assertInvalidSimulationPayload(
    { schema_version: "1.0", simulation_id: "bad-2", status: "error", error: { code: "INVALID_REQUEST" } },
    "error responses must include a non-empty message",
  );
  await assertInvalidSimulationPayload(
    { schema_version: "1.0", simulation_id: "bad-3", status: "error", error: { code: "NOT_A_CONTRACT_CODE", message: "Erreur" } },
    "error responses must use a contract code",
  );
  await assertInvalidSimulationPayload(
    { schema_version: "1.0", simulation_id: "bad-4", status: "error", error: { code: "INVALID_REQUEST", message: "Erreur", details: null } },
    "error details must be omitted or an object, not null",
  );

  const businessError = {
    schema_version: "1.0",
    simulation_id: "bad-1",
    status: "error",
    error: { code: "INVALID_GEOMETRY", message: "Longueur invalide" },
  } as const;
  const errorClient = new SimulationApiClient({ fetchImpl: async () => response(businessError) });
  const errorResult = await errorClient.simulate({
    schema_version: "1.0",
    model: {
      type: "beam_2d_euler_bernoulli",
      support_configuration: "simply_supported",
      geometry: { length: { value: -1, unit: "m" } },
      material: {},
      section: { second_moment_of_area: { value: 1, unit: "m^4" } },
    },
    loads: [{ id: "P1", type: "point_force", magnitude: { value: 1, unit: "N" }, position: { value: 0, unit: "m" } }],
  });
  assert(errorResult.status === "error", "HTTP 200 business errors must remain typed results");
  let refusedErrorDiagram = false;
  try { mapSimulationResult(errorResult); } catch (error) { refusedErrorDiagram = error instanceof ApiError; }
  assert(refusedErrorDiagram, "error result must not become visualization data");

  const invalidClient = new SimulationApiClient({
    fetchImpl: async () => response({ ...businessError, error: { code: "INVALID_REQUEST", message: "Structure invalide" } }, 422),
  });
  let captured422 = false;
  try {
    await invalidClient.simulate({ schema_version: "1.0", model: {} as never, loads: [] });
  } catch (error) {
    captured422 = error instanceof ApiError && error.httpStatus === 422 && error.code === "INVALID_REQUEST";
  }
  assert(captured422, "HTTP 422 contract error details must be preserved");

  const states: string[] = [];
  const value = await runWithState(async () => "ok", (state) => states.push(state.status));
  assert(value === "ok" && states.join(",") === "loading,success", "loading/success states must be emitted");
  const failureStates: string[] = [];
  try {
    await runWithState(async () => { throw new ApiError("offline"); }, (state) => failureStates.push(state.status));
  } catch { /* expected */ }
  assert(failureStates.join(",") === "loading,error", "loading/error states must be emitted");

  console.log("P2-A5 API client tests: passed");
}

void main();
