"""Pydantic models for the StructuraLab simulation contract v1.0.

These DTOs validate the JSON shape, field types, and units. Physical/domain
validation and HTTP error mapping belong to the coordinated endpoint/service
implementation; in particular, do not let FastAPI's default 422 handling
silently replace the contract's HTTP 200 business-error behavior.
"""

from __future__ import annotations

from typing import Annotated, Literal, TypeAlias, Union

from pydantic import BaseModel, ConfigDict, Field, FiniteFloat


class ContractModel(BaseModel):
    """Reject undeclared fields and non-finite numbers; optional fields remain non-nullable."""

    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)


class Quantity(ContractModel):
    value: FiniteFloat
    unit: str


class LengthQuantity(Quantity):
    unit: Literal["m"]


class ForceQuantity(Quantity):
    unit: Literal["N"]


class DistributedLoadQuantity(Quantity):
    unit: Literal["N/m"]


class YoungModulusQuantity(Quantity):
    unit: Literal["Pa"]


class SecondMomentOfAreaQuantity(Quantity):
    unit: Literal["m^4"]


class BeamGeometry(ContractModel):
    # Numeric physical constraints are intentionally left to business
    # validation so endpoints can preserve the documented HTTP semantics.
    length: LengthQuantity


class BeamMaterial(ContractModel):
    # Optional in the structural schema; absence is a MISSING_MATERIAL domain error.
    young_modulus: YoungModulusQuantity = Field(default=None)


class BeamSection(ContractModel):
    second_moment_of_area: SecondMomentOfAreaQuantity


class BeamModel(ContractModel):
    # Unknown, well-formed model identifiers are retained for UNSUPPORTED_MODEL.
    type: str = Field(min_length=1, max_length=128)
    support_configuration: Literal["simply_supported", "cantilever"]
    geometry: BeamGeometry
    material: BeamMaterial
    section: BeamSection


class PointForceLoad(ContractModel):
    id: str = Field(min_length=1, max_length=64)
    type: Literal["point_force"]
    magnitude: ForceQuantity
    position: LengthQuantity


class UniformlyDistributedLoad(ContractModel):
    id: str = Field(min_length=1, max_length=64)
    type: Literal["uniformly_distributed_load"]
    magnitude: DistributedLoadQuantity
    start_position: LengthQuantity
    end_position: LengthQuantity


SimulationLoad: TypeAlias = Annotated[
    Union[PointForceLoad, UniformlyDistributedLoad],
    Field(discriminator="type"),
]


class SolverOptions(ContractModel):
    method: Literal["analytical"] = "analytical"
    sample_count: int = Field(default=201, ge=2, le=10001)
    relative_tolerance: Annotated[FiniteFloat, Field(default=1e-6, gt=0)] = 1e-6


class RequestMetadata(ContractModel):
    source: str = Field(default=None, max_length=128)
    client_version: str = Field(default=None, max_length=64)


class SimulationRequest(ContractModel):
    schema_version: Literal["1.0"]
    simulation_id: str = Field(default=None, min_length=1, max_length=128)
    model: BeamModel
    loads: list[SimulationLoad] = Field(min_length=1)
    solver: SolverOptions = Field(default_factory=SolverOptions)
    metadata: RequestMetadata = Field(default=None)


# --- SimulationResult success model ---


class ResultModelSummary(ContractModel):
    type: Literal["beam_2d_euler_bernoulli"]
    assumptions: list[str]


class ResultUnits(ContractModel):
    length: Literal["m"]
    force: Literal["N"]
    moment: Literal["N.m"]
    distributed_load: Literal["N/m"]
    stress: Literal["Pa"]
    deflection: Literal["m"]
    rotation: Literal["rad"]


class Reaction(ContractModel):
    support_id: str
    position: LengthQuantity
    component: Literal["vertical_force", "moment"]
    value: FiniteFloat
    unit: Literal["N", "N.m"]


class ShearForcePoint(ContractModel):
    x: LengthQuantity
    value: FiniteFloat
    unit: Literal["N"]


class ShearForceJump(ContractModel):
    x: LengthQuantity
    left_value: FiniteFloat
    right_value: FiniteFloat
    unit: Literal["N"]


ShearForceEntry: TypeAlias = Annotated[
    Union[ShearForcePoint, ShearForceJump],
    Field(union_mode="left_to_right"),
]


class MomentPoint(ContractModel):
    x: LengthQuantity
    value: FiniteFloat
    unit: Literal["N.m"]


class DeflectionPoint(ContractModel):
    x: LengthQuantity
    value: FiniteFloat
    unit: Literal["m"]


class Diagrams(ContractModel):
    shear_force: list[ShearForceEntry] = Field(min_length=2)
    bending_moment: list[MomentPoint] = Field(min_length=2)
    deflection: list[DeflectionPoint] = Field(min_length=2)


class ExtremumForce(ContractModel):
    value: Annotated[FiniteFloat, Field(ge=0)]
    position: LengthQuantity
    unit: Literal["N"]


class ExtremumMoment(ContractModel):
    value: Annotated[FiniteFloat, Field(ge=0)]
    position: LengthQuantity
    unit: Literal["N.m"]


class ExtremumDeflection(ContractModel):
    value: Annotated[FiniteFloat, Field(ge=0)]
    position: LengthQuantity
    unit: Literal["m"]


class Extrema(ContractModel):
    max_abs_shear: ExtremumForce
    max_abs_moment: ExtremumMoment
    max_abs_deflection: ExtremumDeflection


class ValidationCheck(ContractModel):
    name: str
    passed: bool
    relative_error: Annotated[FiniteFloat, Field(default=None, ge=0)]
    absolute_error: Annotated[FiniteFloat, Field(default=None, ge=0)]
    tolerance: Annotated[FiniteFloat, Field(default=None, gt=0)]
    message: str = Field(default=None)


class ValidationSummary(ContractModel):
    state: Literal["valid", "numerical_warning"]
    checks: list[ValidationCheck]


class SolverInfo(ContractModel):
    method: str
    version: str


class SimulationSuccess(ContractModel):
    schema_version: Literal["1.0"]
    simulation_id: str = Field(min_length=1)
    status: Literal["ok"]
    model: ResultModelSummary
    units: ResultUnits
    reactions: list[Reaction]
    diagrams: Diagrams
    extrema: Extrema
    validation: ValidationSummary
    warnings: list[str]
    solver: SolverInfo


# --- SimulationResult business-error model ---


ErrorCode: TypeAlias = Literal[
    "UNSTABLE",
    "INSUFFICIENT_SUPPORTS",
    "INVALID_GEOMETRY",
    "SINGULAR",
    "INVALID_LOAD",
    "MISSING_MATERIAL",
    "INVALID_REQUEST",
    "UNSUPPORTED_MODEL",
]


class ErrorDetails(BaseModel):
    model_config = ConfigDict(extra="allow", allow_inf_nan=False)

    field: str = Field(default=None)
    constraint: str = Field(default=None)


class SimulationError(ContractModel):
    code: ErrorCode
    message: str = Field(min_length=1)
    details: ErrorDetails = Field(default=None)


class SimulationFailure(ContractModel):
    schema_version: Literal["1.0"]
    simulation_id: str = Field(min_length=1)
    status: Literal["error"]
    error: SimulationError


SimulationResult: TypeAlias = Annotated[
    Union[SimulationSuccess, SimulationFailure],
    Field(discriminator="status"),
]
