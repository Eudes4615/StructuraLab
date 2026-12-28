import { describe, expect, it } from "vitest";
import { SUPPORT_CONFIGURATIONS, validateBeamLoads, type PointForce, type UniformlyDistributedLoad } from "./beamEditorTypes";

const point: PointForce = {
  id: "P1",
  type: "point_force",
  magnitude: { value: 12000, unit: "N" },
  position: { value: 3, unit: "m" },
};
const distributed: UniformlyDistributedLoad = {
  id: "q1",
  type: "uniformly_distributed_load",
  magnitude: { value: -500, unit: "N/m" },
  start_position: { value: 0, unit: "m" },
  end_position: { value: 6, unit: "m" },
};

describe("beamEditorTypes (converti depuis le test autonome de la PR #15)", () => {
  it("expose uniquement les deux configurations canoniques v1.0", () => {
    expect(SUPPORT_CONFIGURATIONS.map((option) => option.value)).toEqual(["simply_supported", "cantilever"]);
  });

  it("accepte des charges SI valides et signale les cas invalides", () => {
    expect(validateBeamLoads([point, distributed], 6)).toEqual([]);
    expect(validateBeamLoads([], 6).some((issue) => issue.code === "no_loads")).toBe(true);
    expect(validateBeamLoads([point], 0).some((issue) => issue.code === "invalid_length")).toBe(true);

    const outOfBoundsPoint: PointForce = { ...point, position: { value: 6.1, unit: "m" } };
    const invalidInterval: UniformlyDistributedLoad = { ...distributed, start_position: { value: 4, unit: "m" }, end_position: { value: 4, unit: "m" } };
    const nonFinitePoint: PointForce = { ...point, magnitude: { value: Number.NaN, unit: "N" } };
    expect(validateBeamLoads([outOfBoundsPoint], 6).some((issue) => issue.code === "out_of_bounds")).toBe(true);
    expect(validateBeamLoads([invalidInterval], 6).some((issue) => issue.code === "invalid_interval")).toBe(true);
    expect(validateBeamLoads([point, { ...point }], 6).some((issue) => issue.code === "duplicate_id")).toBe(true);
    expect(validateBeamLoads([nonFinitePoint], 6).some((issue) => issue.code === "non_finite")).toBe(true);
  });
});
