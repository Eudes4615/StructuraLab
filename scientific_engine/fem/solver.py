"""Euler-Bernoulli beam FEM solver, singularity diagnostics, and contract wrapper."""

from __future__ import annotations

import math
import uuid
from typing import Any, Dict, Iterable, List, Mapping, Optional, Sequence, Tuple

import numpy as np

from .assembly import assemble_global_stiffness
from .boundary_conditions import BoundaryConditionMap, map_supports_to_dofs, partition_system
from .loads import assemble_load_vector
from .mesh import generate_mesh
from .postprocess import compute_element_end_forces, sample_diagrams
from .types import (
    BeamModelSpec,
    DistributedLoadSpec,
    EIGEN_REL_TOL,
    FEMError,
    FEMSolution,
    PointLoadSpec,
    ReactionValue,
    SCHEMA_VERSION,
    SOLVER_VERSION,
    SolverDiagnostics,
    SupportSpec,
)
from .validation import run_validation_checks


def solve_reduced_system(
    K_ff: np.ndarray,
    F_f: np.ndarray,
    free_dofs: Optional[Sequence[int]] = None,
    eigen_rel_tol: float = EIGEN_REL_TOL,
) -> Tuple[np.ndarray, Dict[str, Any]]:
    """Solve K_ff U_f = F_f with explicit singularity and conditioning diagnostics.

    Never applies artificial stabilization or drops DOFs silently. Uses symmetric
    diagonal Jacobi scaling D^{-1/2} K_ff D^{-1/2} to detect true rank deficiency
    without false positives from mixing translational (EI/L^3) and rotational (EI/L) scales.
    """
    K = np.asarray(K_ff, dtype=np.float64)
    F = np.asarray(F_f, dtype=np.float64)

    if K.ndim != 2 or K.shape[0] != K.shape[1]:
        raise FEMError("SINGULAR", "Reduced stiffness matrix K_ff must be square.")
    n = K.shape[0]
    if F.shape != (n,):
        raise FEMError("SINGULAR", "Reduced force vector F_f dimension does not match K_ff.")
    if n == 0:
        raise FEMError("SINGULAR", "Reduced system has no free degrees of freedom.")

    dofs = tuple(int(d) for d in (free_dofs if free_dofs is not None else range(n)))
    if len(dofs) != n:
        raise FEMError("SINGULAR", "Length of free_dofs does not match K_ff dimension.")

    if not (np.all(np.isfinite(K)) and np.all(np.isfinite(F))):
        raise FEMError("SINGULAR", "Reduced system contains non-finite values.")

    # Check symmetry
    k_norm = float(np.max(np.abs(K))) if n > 0 else 0.0
    sym_err = float(np.max(np.abs(K - K.T))) / max(k_norm, 1.0)
    if sym_err > 1e-8:
        raise FEMError(
            "SINGULAR",
            "Reduced stiffness matrix is not symmetric.",
            {"symmetry_relative_error": sym_err, "affected_dofs": list(dofs)},
        )

    # Check diagonal positivity first to pinpoint disconnected / zero-stiffness DOFs
    diag = np.diag(K)
    bad_diag_indices = [i for i, val in enumerate(diag) if val <= 0.0]
    if bad_diag_indices:
        raise FEMError(
            "SINGULAR",
            "Stiffness matrix has non-positive diagonal entries (mechanism or unattached DOF).",
            {
                "affected_dofs": [dofs[i] for i in bad_diag_indices],
                "diagonal_values": [float(diag[i]) for i in bad_diag_indices],
            },
        )

    # Symmetric diagonal scaling eliminates spurious unit mismatch between v and theta
    inv_sqrt_diag = 1.0 / np.sqrt(diag)
    K_scaled = (inv_sqrt_diag[:, None] * K) * inv_sqrt_diag[None, :]
    K_scaled = 0.5 * (K_scaled + K_scaled.T)

    eigvals, eigvecs = np.linalg.eigh(K_scaled)
    min_eig = float(eigvals[0])
    max_eig = float(eigvals[-1])

    if not np.isfinite(min_eig) or not np.isfinite(max_eig) or max_eig <= 0.0:
        raise FEMError(
            "SINGULAR",
            "Failed to compute valid spectrum for reduced stiffness matrix.",
            {"affected_dofs": list(dofs)},
        )

    scaled_cond = max_eig / min_eig if min_eig > 0.0 else math.inf
    if min_eig <= eigen_rel_tol * max_eig:
        null_vec = eigvecs[:, 0]
        threshold = 0.1 * float(np.max(np.abs(null_vec)))
        affected = [dofs[i] for i, comp in enumerate(null_vec) if abs(comp) >= threshold]
        raise FEMError(
            "SINGULAR",
            "Reduced stiffness matrix is singular or nearly singular (mechanism detected).",
            {
                "affected_dofs": affected,
                "min_scaled_eigenvalue": min_eig,
                "max_scaled_eigenvalue": max_eig,
                "scaled_condition_number": float(scaled_cond) if math.isfinite(scaled_cond) else None,
            },
        )

    try:
        # Solve equilibrated symmetric system D^{-1/2} K D^{-1/2} y = D^{-1/2} F
        F_scaled = inv_sqrt_diag * F
        y = np.linalg.solve(K_scaled, F_scaled)
        U_f = inv_sqrt_diag * y
    except np.linalg.LinAlgError as exc:
        raise FEMError(
            "SINGULAR",
            f"Linear solver failed on reduced stiffness system: {exc}",
            {"affected_dofs": list(dofs)},
        )

    if not np.all(np.isfinite(U_f)):
        raise FEMError(
            "SINGULAR",
            "Linear solver produced non-finite displacements.",
            {"affected_dofs": list(dofs)},
        )

    residual_norm = float(np.linalg.norm(K @ U_f - F))
    rhs_norm = float(np.linalg.norm(F))
    normalized_residual = residual_norm / max(rhs_norm, 1.0)
    unscaled_cond = float(np.linalg.cond(K))

    return U_f, {
        "min_scaled_eigenvalue": min_eig,
        "max_scaled_eigenvalue": max_eig,
        "scaled_condition_number": float(scaled_cond),
        "unscaled_condition_number": unscaled_cond,
        "normalized_residual": normalized_residual,
    }


def compute_reactions(
    K: np.ndarray,
    U: np.ndarray,
    F: np.ndarray,
    bc_map: BoundaryConditionMap,
) -> Tuple[ReactionValue, ...]:
    """Recover support reactions from R_nodal = K U - F in StructuraLab sign conventions.

    - Vertical reaction [N]: positive upward => -R_nodal[2*node]
    - Moment reaction [N.m]: positive counterclockwise => -R_nodal[2*node + 1]
    """
    R_nodal = K @ U - F
    reactions: List[ReactionValue] = []
    for sup, _node_idx, entries in bc_map.support_dofs:
        for component, dof, unit in entries:
            reactions.append(
                ReactionValue(
                    support_id=sup.id,
                    position=float(sup.position),
                    component=component,
                    value=float(-R_nodal[dof]),
                    unit=unit,
                )
            )
    return tuple(reactions)


def solve_beam_model(
    model: BeamModelSpec,
    n_elements: int = 20,
    relative_tolerance: float = 1e-6,
    custom_nodes: Optional[Sequence[float]] = None,
    insert_critical_nodes: bool = True,
) -> FEMSolution:
    """Solve a general Euler-Bernoulli BeamModelSpec using the 2-node Hermite FEM engine."""
    if not (np.isfinite(model.length) and model.length > 0.0):
        raise FEMError(
            "INVALID_GEOMETRY",
            "Beam length must be finite and strictly positive.",
            {"field": "model.geometry.length.value", "constraint": "> 0"},
        )
    if not (np.isfinite(model.young_modulus) and model.young_modulus > 0.0):
        raise FEMError(
            "INVALID_GEOMETRY",
            "Young modulus must be finite and strictly positive.",
            {"field": "model.material.young_modulus.value", "constraint": "> 0"},
        )
    if not (np.isfinite(model.inertia) and model.inertia > 0.0):
        raise FEMError(
            "INVALID_GEOMETRY",
            "Second moment of area must be finite and strictly positive.",
            {"field": "model.section.second_moment_of_area.value", "constraint": "> 0"},
        )

    # Validate load definitions and collect critical coordinates for exact meshing
    required_positions: List[float] = [sup.position for sup in model.supports]
    seen_load_ids = set()
    for pload in model.point_loads:
        if not pload.id or pload.id in seen_load_ids:
            raise FEMError("INVALID_LOAD", f"Load identifier '{pload.id}' must be unique and non-empty.")
        seen_load_ids.add(pload.id)
        if not (np.isfinite(pload.magnitude) and np.isfinite(pload.position)):
            raise FEMError("INVALID_LOAD", f"Point load '{pload.id}' contains non-finite values.")
        if pload.position < 0.0 or pload.position > model.length:
            raise FEMError(
                "INVALID_GEOMETRY",
                f"Point load '{pload.id}' position {pload.position} is outside [0, L].",
                {"field": "loads[].position.value", "constraint": "0 <= position <= L"},
            )
        if insert_critical_nodes:
            required_positions.append(pload.position)

    for dload in model.distributed_loads:
        if not dload.id or dload.id in seen_load_ids:
            raise FEMError("INVALID_LOAD", f"Load identifier '{dload.id}' must be unique and non-empty.")
        seen_load_ids.add(dload.id)
        if not (np.isfinite(dload.magnitude) and np.isfinite(dload.start) and np.isfinite(dload.end)):
            raise FEMError("INVALID_LOAD", f"Distributed load '{dload.id}' contains non-finite values.")
        if dload.start < 0.0 or dload.end > model.length or dload.start >= dload.end:
            raise FEMError(
                "INVALID_GEOMETRY",
                f"Distributed load '{dload.id}' interval [{dload.start}, {dload.end}] is invalid for [0, L].",
                {"field": "loads[]", "constraint": "0 <= start < end <= L"},
            )
        if insert_critical_nodes:
            required_positions.extend([dload.start, dload.end])

    mesh = generate_mesh(
        length=model.length,
        young_modulus=model.young_modulus,
        inertia=model.inertia,
        n_elements=n_elements,
        required_positions=required_positions,
        custom_nodes=custom_nodes,
    )

    bc_map = map_supports_to_dofs(mesh, model.supports)
    K = assemble_global_stiffness(mesh)
    k_max = float(np.max(np.abs(K))) if K.size else 0.0
    sym_err = float(np.max(np.abs(K - K.T))) / max(k_max, 1.0)

    F, elem_eq, elem_udl, warnings = assemble_load_vector(
        mesh, model.point_loads, model.distributed_loads
    )

    K_ff, F_f = partition_system(K, F, bc_map.free_dofs)
    U_f, solver_diag = solve_reduced_system(K_ff, F_f, bc_map.free_dofs)

    U = np.zeros(mesh.n_dofs, dtype=np.float64)
    U[list(bc_map.free_dofs)] = U_f

    reactions = compute_reactions(K, U, F, bc_map)
    elem_end_forces = compute_element_end_forces(mesh, U, elem_eq, elem_udl)

    diagnostics = SolverDiagnostics(
        free_dofs=bc_map.free_dofs,
        constrained_dofs=bc_map.constrained_dofs,
        min_scaled_eigenvalue=solver_diag["min_scaled_eigenvalue"],
        max_scaled_eigenvalue=solver_diag["max_scaled_eigenvalue"],
        scaled_condition_number=solver_diag["scaled_condition_number"],
        unscaled_condition_number=solver_diag["unscaled_condition_number"],
        normalized_residual=solver_diag["normalized_residual"],
        symmetry_relative_error=sym_err,
    )

    solution = FEMSolution(
        model=model,
        mesh=mesh,
        stiffness_global=K,
        load_global=F,
        displacement_global=U,
        element_equivalent_loads=elem_eq,
        element_udl_values=elem_udl,
        element_end_forces=elem_end_forces,
        reactions=reactions,
        diagnostics=diagnostics,
        warnings=list(warnings),
    )
    solution.validation_checks = run_validation_checks(solution, relative_tolerance=relative_tolerance)
    return solution


# --- Contract-compatible request/response wrapper (SimulationRequest / SimulationResult) ---

def _extract_quantity(container: Mapping[str, Any], path: Iterable[str], unit: str) -> float:
    current: Any = container
    for key in path:
        if not isinstance(current, Mapping) or key not in current:
            raise KeyError(".".join(path))
        current = current[key]
    if not isinstance(current, Mapping):
        raise FEMError("INVALID_LOAD", "A quantity must be an object.", {"field": ".".join(path)})
    value = current.get("value")
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(float(value)):
        raise FEMError("INVALID_LOAD", "A quantity value must be a finite number.", {"field": ".".join(path)})
    if current.get("unit") != unit:
        raise FEMError(
            "INVALID_LOAD",
            f"Expected unit {unit}.",
            {"field": ".".join(path), "constraint": f"unit == {unit}"},
        )
    return float(value)


def _supports_from_configuration(support_configuration: str, length: float) -> Tuple[SupportSpec, ...]:
    if support_configuration == "simply_supported":
        return (
            SupportSpec(id="A", position=0.0, fix_vertical=True, fix_rotation=False),
            SupportSpec(id="B", position=length, fix_vertical=True, fix_rotation=False),
        )
    if support_configuration == "cantilever":
        return (
            SupportSpec(id="A", position=0.0, fix_vertical=True, fix_rotation=True),
        )
    raise FEMError(
        "UNSTABLE",
        "The support configuration is unknown or unstable.",
        {"field": "model.support_configuration"},
    )


def validate_request(request: Mapping[str, Any]) -> Dict[str, Any]:
    """Validate a SimulationRequest dictionary and convert it to a BeamModelSpec."""
    if not isinstance(request, Mapping):
        raise FEMError("INVALID_REQUEST", "SimulationRequest must be an object.")
    allowed_keys = {"schema_version", "simulation_id", "model", "loads", "solver", "metadata"}
    unknown = set(request) - allowed_keys
    if unknown:
        field_name = sorted(unknown)[0]
        raise FEMError(
            "INVALID_REQUEST",
            "Unknown field in SimulationRequest.",
            {"field": field_name, "constraint": "additionalProperties: false"},
        )
    if request.get("schema_version") != SCHEMA_VERSION:
        raise FEMError(
            "INVALID_REQUEST",
            "schema_version must be exactly 1.0.",
            {"field": "schema_version", "constraint": "1.0"},
        )

    model = request.get("model")
    if not isinstance(model, Mapping):
        raise FEMError("INSUFFICIENT_SUPPORTS", "The beam model is missing.", {"field": "model"})
    model_type = model.get("type")
    if not isinstance(model_type, str) or not model_type:
        raise FEMError("INVALID_REQUEST", "model.type must be a non-empty string.", {"field": "model.type"})
    if model_type != "beam_2d_euler_bernoulli":
        raise FEMError(
            "UNSUPPORTED_MODEL",
            "The requested beam model is not implemented.",
            {"field": "model.type", "constraint": "beam_2d_euler_bernoulli"},
        )

    support_cfg = model.get("support_configuration")
    if support_cfg is None:
        raise FEMError(
            "INSUFFICIENT_SUPPORTS",
            "A support configuration is missing.",
            {"field": "model.support_configuration", "constraint": "required"},
        )
    if support_cfg not in ("simply_supported", "cantilever"):
        raise FEMError(
            "UNSTABLE",
            "The support configuration is unknown or unstable.",
            {"field": "model.support_configuration"},
        )

    try:
        length = _extract_quantity(request, ("model", "geometry", "length"), "m")
    except KeyError:
        raise FEMError("INVALID_GEOMETRY", "Beam length is missing.", {"field": "model.geometry.length"})
    if length <= 0.0:
        raise FEMError(
            "INVALID_GEOMETRY",
            "Beam length must be strictly positive.",
            {"field": "model.geometry.length.value", "constraint": "> 0"},
        )

    try:
        young_modulus = _extract_quantity(request, ("model", "material", "young_modulus"), "Pa")
    except KeyError:
        raise FEMError(
            "MISSING_MATERIAL",
            "The Young modulus is required.",
            {"field": "model.material.young_modulus", "constraint": "required"},
        )
    if young_modulus <= 0.0:
        raise FEMError(
            "INVALID_GEOMETRY",
            "Young modulus must be strictly positive.",
            {"field": "model.material.young_modulus.value", "constraint": "> 0"},
        )

    try:
        inertia = _extract_quantity(request, ("model", "section", "second_moment_of_area"), "m^4")
    except KeyError:
        raise FEMError(
            "MISSING_MATERIAL",
            "The second moment of area is required.",
            {"field": "model.section.second_moment_of_area", "constraint": "required"},
        )
    if inertia <= 0.0:
        raise FEMError(
            "INVALID_GEOMETRY",
            "Second moment of area must be strictly positive.",
            {"field": "model.section.second_moment_of_area.value", "constraint": "> 0"},
        )

    loads = request.get("loads")
    if not isinstance(loads, list) or not loads:
        raise FEMError("INVALID_LOAD", "At least one load is required.", {"field": "loads", "constraint": "minItems 1"})

    point_loads: List[PointLoadSpec] = []
    distributed_loads: List[DistributedLoadSpec] = []
    seen_ids = set()
    for load in loads:
        if not isinstance(load, Mapping):
            raise FEMError("INVALID_LOAD", "Each load must be an object.")
        load_id = load.get("id")
        if not isinstance(load_id, str) or not load_id or load_id in seen_ids:
            raise FEMError("INVALID_LOAD", "Load identifiers must be unique non-empty strings.", {"field": "loads[].id"})
        seen_ids.add(load_id)
        load_type = load.get("type")
        if load_type == "point_force":
            if "position" not in load or "start_position" in load or "end_position" in load:
                raise FEMError("INVALID_LOAD", "A point force requires only position and magnitude.", {"field": "loads[]"})
            try:
                magnitude = _extract_quantity(load, ("magnitude",), "N")
                position = _extract_quantity(load, ("position",), "m")
            except KeyError:
                raise FEMError("INVALID_LOAD", "Point-force magnitude or position is missing.", {"field": "loads[]"})
            if position < 0.0 or position > length:
                raise FEMError(
                    "INVALID_GEOMETRY",
                    "Point-force position is outside [0,L].",
                    {"field": "loads[].position.value", "constraint": "0 <= position <= L"},
                )
            point_loads.append(PointLoadSpec(id=load_id, magnitude=magnitude, position=position))
        elif load_type == "uniformly_distributed_load":
            if "start_position" not in load or "end_position" not in load or "position" in load:
                raise FEMError(
                    "INVALID_LOAD",
                    "A distributed load requires start_position and end_position.",
                    {"field": "loads[]"},
                )
            try:
                magnitude = _extract_quantity(load, ("magnitude",), "N/m")
                start = _extract_quantity(load, ("start_position",), "m")
                end = _extract_quantity(load, ("end_position",), "m")
            except KeyError:
                raise FEMError("INVALID_LOAD", "Distributed-load fields are missing.", {"field": "loads[]"})
            if start < 0.0 or end > length or start >= end:
                raise FEMError(
                    "INVALID_GEOMETRY",
                    "Distributed-load interval is invalid for [0,L].",
                    {"field": "loads[]", "constraint": "0 <= start < end <= L"},
                )
            distributed_loads.append(DistributedLoadSpec(id=load_id, magnitude=magnitude, start=start, end=end))
        else:
            raise FEMError("INVALID_LOAD", "Unknown load type.", {"field": "loads[].type"})

    solver_cfg = request.get("solver") or {}
    if not isinstance(solver_cfg, Mapping):
        raise FEMError("INVALID_LOAD", "Solver settings must be an object.", {"field": "solver"})
    method = solver_cfg.get("method", "fem")
    if method != "fem":
        raise FEMError("INVALID_LOAD", "Only solver.method='fem' is supported by the FEM engine.", {"field": "solver.method"})
    sample_count = solver_cfg.get("sample_count", 201)
    relative_tolerance = solver_cfg.get("relative_tolerance", 1e-6)
    if isinstance(sample_count, bool) or not isinstance(sample_count, int) or not (2 <= sample_count <= 10001):
        raise FEMError("INVALID_LOAD", "sample_count must be an integer in [2,10001].", {"field": "solver.sample_count"})
    if (
        isinstance(relative_tolerance, bool)
        or not isinstance(relative_tolerance, (int, float))
        or not math.isfinite(float(relative_tolerance))
        or float(relative_tolerance) <= 0.0
    ):
        raise FEMError(
            "INVALID_LOAD",
            "relative_tolerance must be strictly positive and finite.",
            {"field": "solver.relative_tolerance"},
        )

    model_spec = BeamModelSpec(
        length=length,
        young_modulus=young_modulus,
        inertia=inertia,
        supports=_supports_from_configuration(support_cfg, length),
        point_loads=tuple(point_loads),
        distributed_loads=tuple(distributed_loads),
        support_configuration=support_cfg,
    )
    return {
        "model_spec": model_spec,
        "sample_count": sample_count,
        "relative_tolerance": float(relative_tolerance),
    }


def _error_response(simulation_id: str, exc: FEMError) -> Dict[str, Any]:
    error: Dict[str, Any] = {"code": exc.code, "message": exc.message}
    if exc.details:
        error["details"] = dict(exc.details)
    return {
        "schema_version": SCHEMA_VERSION,
        "simulation_id": simulation_id,
        "status": "error",
        "error": error,
    }


def solve(
    request: Mapping[str, Any],
    n_elements: int = 20,
) -> Dict[str, Any]:
    """Validate and solve a beam request with the Euler-Bernoulli FEM engine.

    Returns a strict contract-compatible SimulationResult dictionary. On error,
    no partial calculation fields are included.
    """
    simulation_id = request.get("simulation_id") if isinstance(request, Mapping) else None
    if not isinstance(simulation_id, str) or not (1 <= len(simulation_id) <= 128):
        simulation_id = str(uuid.uuid4())

    try:
        normalized = validate_request(request)
        solution = solve_beam_model(
            normalized["model_spec"],
            n_elements=n_elements,
            relative_tolerance=normalized["relative_tolerance"],
        )
    except FEMError as exc:
        return _error_response(simulation_id, exc)

    diagrams, extrema, _rotation = sample_diagrams(solution, sample_count=normalized["sample_count"])

    reactions_out = [
        {
            "support_id": r.support_id,
            "position": {"value": r.position, "unit": "m"},
            "component": r.component,
            "value": r.value,
            "unit": r.unit,
        }
        for r in solution.reactions
    ]

    warnings = list(solution.warnings)
    if all(check["passed"] for check in solution.validation_checks):
        state = "valid"
    else:
        state = "numerical_warning"
        warnings.append("One or more scientific validation checks did not pass.")

    assumptions = [
        "Euler-Bernoulli",
        "linear_elastic",
        "small_displacements",
        "constant_E",
        "constant_I",
        "static",
        "self_weight_excluded",
    ]

    return {
        "schema_version": SCHEMA_VERSION,
        "simulation_id": simulation_id,
        "status": "ok",
        "model": {"type": "beam_2d_euler_bernoulli", "assumptions": assumptions},
        "units": {
            "length": "m",
            "force": "N",
            "moment": "N.m",
            "distributed_load": "N/m",
            "stress": "Pa",
            "deflection": "m",
            "rotation": "rad",
        },
        "reactions": reactions_out,
        "diagrams": diagrams,
        "extrema": extrema,
        "validation": {"state": state, "checks": solution.validation_checks},
        "warnings": warnings,
        "solver": {"method": "fem", "version": SOLVER_VERSION},
    }
