"""Data models, constants, and contract-aligned error types for the FEM beam engine."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Dict, List, Mapping, Optional, Tuple

import numpy as np


SOLVER_VERSION = "0.1.0"
SCHEMA_VERSION = "1.0"

# Tolerances aligned with docs/scientific/conventions.md and scientific_engine/validation/test_cases.md
FORCE_ABS_TOL = 1e-9      # N
MOMENT_ABS_TOL = 1e-9     # N·m
DISP_ABS_TOL = 1e-12      # m
ROT_ABS_TOL = 1e-12       # rad
SYMMETRY_REL_TOL = 1e-12
RESIDUAL_REL_TOL = 1e-10
EIGEN_REL_TOL = 1e-12
COORD_REL_TOL = 1e-12


class FEMError(Exception):
    """Contract-level simulation refusal raised by the Euler-Bernoulli FEM engine.

    Error codes follow contracts/api.md and contracts/simulation.schema.md:
    - INVALID_REQUEST
    - UNSUPPORTED_MODEL
    - INVALID_GEOMETRY
    - MISSING_MATERIAL
    - INVALID_LOAD
    - INSUFFICIENT_SUPPORTS
    - UNSTABLE
    - SINGULAR
    """

    def __init__(
        self,
        code: str,
        message: str,
        details: Optional[Mapping[str, Any]] = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.details: Optional[Dict[str, Any]] = dict(details) if details is not None else None


@dataclass(frozen=True)
class SupportSpec:
    """Kinematic boundary condition applied at a beam coordinate x (SI units).

    Degrees of freedom per node:
    - fix_vertical: constrains transverse deflection v (positive downward) = 0
    - fix_rotation: constrains rotation theta = dv/dx (positive clockwise) = 0
    """

    id: str
    position: float
    fix_vertical: bool = True
    fix_rotation: bool = False


@dataclass(frozen=True)
class PointLoadSpec:
    """Concentrated transverse force P [N] applied at x = position [m].

    Sign convention: positive downward.
    """

    id: str
    magnitude: float
    position: float


@dataclass(frozen=True)
class DistributedLoadSpec:
    """Uniformly distributed transverse load w [N/m] on [start, end] [m].

    Sign convention: positive downward.
    """

    id: str
    magnitude: float
    start: float
    end: float


@dataclass(frozen=True)
class BeamModelSpec:
    """Complete mechanical definition of a straight uniform Euler-Bernoulli beam (SI)."""

    length: float
    young_modulus: float
    inertia: float
    supports: Tuple[SupportSpec, ...]
    point_loads: Tuple[PointLoadSpec, ...] = ()
    distributed_loads: Tuple[DistributedLoadSpec, ...] = ()
    support_configuration: Optional[str] = None


@dataclass(frozen=True)
class Node:
    """1D beam mesh node with global coordinate x [m] and two DOFs [v, theta]."""

    index: int
    x: float


@dataclass(frozen=True)
class Element:
    """Two-node Euler-Bernoulli beam element connecting node_i and node_j."""

    index: int
    node_i: int
    node_j: int
    x_i: float
    x_j: float
    length: float
    young_modulus: float
    inertia: float


@dataclass(frozen=True)
class BeamMesh:
    """Ordered 1D mesh of nodes and contiguous Euler-Bernoulli beam elements."""

    nodes: Tuple[Node, ...]
    elements: Tuple[Element, ...]
    requested_elements: int = 0
    inserted_critical_nodes: Tuple[float, ...] = ()

    @property
    def n_nodes(self) -> int:
        return len(self.nodes)

    @property
    def n_elements(self) -> int:
        return len(self.elements)

    @property
    def n_dofs(self) -> int:
        return 2 * len(self.nodes)


@dataclass(frozen=True)
class ReactionValue:
    """Support reaction reported in StructuraLab global sign conventions.

    - vertical_force [N]: positive upward.
    - moment [N.m]: positive counterclockwise.
    """

    support_id: str
    position: float
    component: str
    value: float
    unit: str


@dataclass(frozen=True)
class SolverDiagnostics:
    """Algebraic conditioning and residual diagnostics of the reduced system K_ff U_f = F_f."""

    free_dofs: Tuple[int, ...]
    constrained_dofs: Tuple[int, ...]
    min_scaled_eigenvalue: float
    max_scaled_eigenvalue: float
    scaled_condition_number: float
    unscaled_condition_number: float
    normalized_residual: float
    symmetry_relative_error: float


@dataclass(frozen=True)
class ElementEndForces:
    """Internal forces at both ends of an element recovered from K_e u_e - f_eq_e.

    Expressed in StructuraLab internal sign conventions:
    - shear_left = V(x_i+), shear_right = V(x_j-) [N]
    - moment_left = M(x_i+), moment_right = M(x_j-) [N·m]
    """

    element_index: int
    x_left: float
    x_right: float
    length: float
    udl: float
    shear_left: float
    shear_right: float
    moment_left: float
    moment_right: float
    nodal_forces: np.ndarray


@dataclass
class FEMSolution:
    """Complete numerical solution returned by the Euler-Bernoulli FEM solver."""

    model: BeamModelSpec
    mesh: BeamMesh
    stiffness_global: np.ndarray
    load_global: np.ndarray
    displacement_global: np.ndarray
    element_equivalent_loads: Tuple[np.ndarray, ...]
    element_udl_values: Tuple[float, ...]
    element_end_forces: Tuple[ElementEndForces, ...]
    reactions: Tuple[ReactionValue, ...]
    diagnostics: SolverDiagnostics
    validation_checks: List[Dict[str, Any]] = field(default_factory=list)
    warnings: List[str] = field(default_factory=list)
