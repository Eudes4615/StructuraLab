import { describe, expect, it } from "vitest";
import {
  ApiError,
  mapSimulationResult,
  runWithState,
  SimulationApiClient,
  type SimulationRequest,
  type SimulationResultSuccess,
} from "./api";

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

const validRequest: SimulationRequest = {
  schema_version: "1.0",
  model: {
    type: "beam_2d_euler_bernoulli",
    support_configuration: "simply_supported",
    geometry: { length: { value: 6, unit: "m" } },
    material: { young_modulus: { value: 200e9, unit: "Pa" } },
    section: { second_moment_of_area: { value: 8e-5, unit: "m^4" } },
  },
  loads: [{ id: "P1", type: "point_force", magnitude: { value: 12_000, unit: "N" }, position: { value: 3, unit: "m" } }],
};

async function expectInvalidPayload(body: unknown): Promise<void> {
  const client = new SimulationApiClient({ fetchImpl: async () => response(body) });
  await expect(client.simulate(validRequest)).rejects.toBeInstanceOf(ApiError);
}

describe("SimulationApiClient (converti depuis le test autonome de la PR #14)", () => {
  it("appelle POST /simulate, normalise l’URL et mappe les diagrammes en conservant la discontinuité", async () => {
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

    const result = await client.simulate(validRequest);
    expect(capturedUrl).toBe("http://localhost:8000/simulate");
    expect(capturedInit?.method).toBe("POST");
    expect(result.status).toBe("ok");

    const mapped = mapSimulationResult(result);
    expect(mapped.simulationId).toBe("test-1");
    expect(mapped.shearForce[1].leftValue).toBe(6);
    expect(mapped.shearForce[1].rightValue).toBe(-6);
    expect(mapped.bendingMoment[1].unit).toBe("N.m");
  });

  it("rejette les payloads de succès non conformes au contrat v1.0", async () => {
    const missingSolver = { ...validResult } as unknown as Record<string, unknown>;
    delete missingSolver.solver;
    await expectInvalidPayload(missingSolver);

    await expectInvalidPayload({
      ...validResult,
      diagrams: {
        ...validResult.diagrams,
        bending_moment: [
          { ...validResult.diagrams.bending_moment[0], x: { value: 8, unit: "m" } },
          ...validResult.diagrams.bending_moment.slice(1),
        ],
      },
    });

    await expectInvalidPayload({
      ...validResult,
      validation: { state: "valid", checks: [{ name: "equilibrium", passed: "yes" }] },
    });
  });

  it("rejette les enveloppes d’erreur non conformes", async () => {
    await expectInvalidPayload({ schema_version: "1.0", simulation_id: "bad-2", status: "error", error: { code: "INVALID_REQUEST" } });
    await expectInvalidPayload({ schema_version: "1.0", simulation_id: "bad-3", status: "error", error: { code: "NOT_A_CONTRACT_CODE", message: "Erreur" } });
    await expectInvalidPayload({ schema_version: "1.0", simulation_id: "bad-4", status: "error", error: { code: "INVALID_REQUEST", message: "Erreur", details: null } });
  });

  it("conserve les erreurs métier HTTP 200 comme résultats typés sans diagramme, et les erreurs 422 comme ApiError", async () => {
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
    expect(errorResult.status).toBe("error");
    expect(() => mapSimulationResult(errorResult)).toThrow(ApiError);

    const invalidClient = new SimulationApiClient({
      fetchImpl: async () => response({ ...businessError, error: { code: "INVALID_REQUEST", message: "Structure invalide" } }, 422),
    });
    await expect(invalidClient.simulate({ schema_version: "1.0", model: {} as never, loads: [] })).rejects.toMatchObject({
      httpStatus: 422,
      code: "INVALID_REQUEST",
    });
  });

  it("émet les états loading/success puis loading/error", async () => {
    const states: string[] = [];
    await expect(runWithState(async () => "ok", (state) => states.push(state.status))).resolves.toBe("ok");
    expect(states).toEqual(["loading", "success"]);

    const failureStates: string[] = [];
    await expect(runWithState(async () => { throw new ApiError("offline"); }, (state) => failureStates.push(state.status)))
      .rejects.toBeInstanceOf(ApiError);
    expect(failureStates).toEqual(["loading", "error"]);
  });
});
