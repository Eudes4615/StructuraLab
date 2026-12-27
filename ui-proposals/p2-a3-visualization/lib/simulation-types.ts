/**
 * Read-only TypeScript mirror of `contracts/simulation.schema.md` (SimulationResult, schema 1.0).
 * PROPOSAL: replace with the official shared types once the frontend contract owner publishes them.
 * These types never add fields that the contract does not define.
 */

export type LengthQuantity = { value: number; unit: "m" }

export type SeriesPoint<U extends string> = {
  x: LengthQuantity
  value: number
  unit: U
}

export type DiscontinuityPoint<U extends string> = {
  x: LengthQuantity
  left_value: number
  right_value: number
  unit: U
}

export type ShearSeries = Array<SeriesPoint<"N"> | DiscontinuityPoint<"N">>
export type MomentSeries = Array<SeriesPoint<"N.m">>
export type DeflectionSeries = Array<SeriesPoint<"m">>

export type Extremum<U extends string> = {
  value: number
  position: LengthQuantity
  unit: U
}

export type Reaction = {
  support_id: string
  position: LengthQuantity
  component: "vertical_force" | "moment"
  value: number
  unit: "N" | "N.m"
}

export type ValidationCheck = {
  name: string
  passed: boolean
  relative_error?: number
  absolute_error?: number
  tolerance?: number
  message?: string
}

export type SimulationResultOk = {
  schema_version: "1.0"
  simulation_id: string
  status: "ok"
  model: { type: "beam_2d_euler_bernoulli"; assumptions: string[] }
  units: {
    length: "m"
    force: "N"
    moment: "N.m"
    distributed_load: "N/m"
    stress: "Pa"
    deflection: "m"
    rotation: "rad"
  }
  reactions: Reaction[]
  diagrams: {
    shear_force: ShearSeries
    bending_moment: MomentSeries
    deflection: DeflectionSeries
  }
  extrema: {
    max_abs_shear: Extremum<"N">
    max_abs_moment: Extremum<"N.m">
    max_abs_deflection: Extremum<"m">
  }
  validation: { state: "valid" | "numerical_warning"; checks: ValidationCheck[] }
  warnings: string[]
  solver: { method: string; version: string }
}

export type SimulationErrorCode =
  | "UNSTABLE"
  | "INSUFFICIENT_SUPPORTS"
  | "INVALID_GEOMETRY"
  | "SINGULAR"
  | "INVALID_LOAD"
  | "MISSING_MATERIAL"
  | "INVALID_REQUEST"
  | "UNSUPPORTED_MODEL"

export type SimulationResultError = {
  schema_version: "1.0"
  simulation_id: string
  status: "error"
  error: {
    code: SimulationErrorCode
    message: string
    details?: Record<string, unknown>
  }
}

export type SimulationResult = SimulationResultOk | SimulationResultError

/**
 * Context the visualizations need but that SimulationResult does not carry
 * (beam length, support configuration). It must come from the SimulationRequest
 * that produced the result, never be guessed.
 */
export type BeamContext = {
  length: number
  supportConfiguration: "simply_supported" | "cantilever"
}
