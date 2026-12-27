import { SUPPORT_CONFIGURATIONS, validateBeamLoads, type BeamLoad, type PointForce, type UniformlyDistributedLoad } from "./beamEditorTypes";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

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

function main(): void {
  assert(SUPPORT_CONFIGURATIONS.map((option) => option.value).join(",") === "simply_supported,cantilever", "selector must expose only v1.0 canonical supports");
  assert(validateBeamLoads([point, distributed], 6).length === 0, "valid SI point and distributed loads should pass");
  assert(validateBeamLoads([], 6).some((issue) => issue.code === "no_loads"), "empty loads must be flagged because v1.0 requires at least one");
  assert(validateBeamLoads([point], 0).some((issue) => issue.code === "invalid_length"), "invalid beam length must be rejected");
  const outOfBoundsPoint: PointForce = { ...point, position: { value: 6.1, unit: "m" } };
  const invalidInterval: UniformlyDistributedLoad = { ...distributed, start_position: { value: 4, unit: "m" }, end_position: { value: 4, unit: "m" } };
  const nonFinitePoint: PointForce = { ...point, magnitude: { value: Number.NaN, unit: "N" } };
  assert(validateBeamLoads([outOfBoundsPoint], 6).some((issue) => issue.code === "out_of_bounds"), "out-of-range point load must be flagged");
  assert(validateBeamLoads([invalidInterval], 6).some((issue) => issue.code === "invalid_interval"), "distributed interval must have positive length");
  assert(validateBeamLoads([point, { ...point }], 6).some((issue) => issue.code === "duplicate_id"), "load ids must be unique");
  assert(validateBeamLoads([nonFinitePoint], 6).some((issue) => issue.code === "non_finite"), "non-finite loads must be flagged");
  console.log("beam editor validation tests: passed");
}

main();
