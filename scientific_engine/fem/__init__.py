"""Euler-Bernoulli 2-node beam finite element engine for StructuraLab."""

from .assembly import assemble_global_stiffness, element_dof_indices
from .boundary_conditions import BoundaryConditionMap, map_supports_to_dofs, partition_system
from .element import (
    element_stiffness_matrix,
    evaluate_element_exact_local,
    evaluate_element_hermite,
    hermite_shape_first_derivatives,
    hermite_shape_functions,
    hermite_shape_second_derivatives,
    hermite_shape_third_derivatives,
)
from .loads import (
    assemble_load_vector,
    equivalent_point_load_vector,
    equivalent_udl_vector,
)
from .mesh import generate_mesh
from .postprocess import compute_element_end_forces, evaluate_at, sample_diagrams
from .solver import compute_reactions, solve, solve_beam_model, solve_reduced_system, validate_request
from .types import (
    BeamMesh,
    BeamModelSpec,
    DistributedLoadSpec,
    Element,
    ElementEndForces,
    FEMError,
    FEMSolution,
    Node,
    PointLoadSpec,
    ReactionValue,
    SCHEMA_VERSION,
    SOLVER_VERSION,
    SolverDiagnostics,
    SupportSpec,
)
from .validation import run_validation_checks

__all__ = [
    "BeamMesh",
    "BeamModelSpec",
    "BoundaryConditionMap",
    "DistributedLoadSpec",
    "Element",
    "ElementEndForces",
    "FEMError",
    "FEMSolution",
    "Node",
    "PointLoadSpec",
    "ReactionValue",
    "SCHEMA_VERSION",
    "SOLVER_VERSION",
    "SolverDiagnostics",
    "SupportSpec",
    "assemble_global_stiffness",
    "assemble_load_vector",
    "compute_element_end_forces",
    "compute_reactions",
    "element_dof_indices",
    "element_stiffness_matrix",
    "equivalent_point_load_vector",
    "equivalent_udl_vector",
    "evaluate_at",
    "evaluate_element_exact_local",
    "evaluate_element_hermite",
    "generate_mesh",
    "hermite_shape_first_derivatives",
    "hermite_shape_functions",
    "hermite_shape_second_derivatives",
    "hermite_shape_third_derivatives",
    "map_supports_to_dofs",
    "partition_system",
    "run_validation_checks",
    "sample_diagrams",
    "solve",
    "solve_beam_model",
    "solve_reduced_system",
    "validate_request",
]
