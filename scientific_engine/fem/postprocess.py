"""Scientific post-processing for Euler-Bernoulli FEM solutions.

Recovers element end forces from K_e u_e - f_eq_e, evaluates continuous and
discontinuous internal force diagrams (V, M, v, theta), and extracts extrema.
"""

from __future__ import annotations

from typing import Any, Dict, List, Tuple

import numpy as np

from .element import (
    element_stiffness_matrix,
    evaluate_element_exact_local,
    evaluate_element_hermite,
)
from .types import (
    BeamMesh,
    COORD_REL_TOL,
    ElementEndForces,
    FEMSolution,
    FORCE_ABS_TOL,
)


def compute_element_end_forces(
    mesh: BeamMesh,
    U: np.ndarray,
    element_eq_loads: Tuple[np.ndarray, ...],
    element_udl_values: Tuple[float, ...],
) -> Tuple[ElementEndForces, ...]:
    """Recover exact nodal internal forces for each element via f_int_e = K_e u_e - f_eq_e.

    Under StructuraLab sign conventions (v positive downward, theta positive clockwise,
    M positive sagging, V positive downward on the right face of a left segment):
        shear_left   = V(x_i+) = -f_int_e[0]
        moment_left  = M(x_i+) = +f_int_e[1]
        shear_right  = V(x_j-) = +f_int_e[2]
        moment_right = M(x_j-) = -f_int_e[3]
    """
    end_forces: List[ElementEndForces] = []
    for elem in mesh.elements:
        dofs = [2 * elem.node_i, 2 * elem.node_i + 1, 2 * elem.node_j, 2 * elem.node_j + 1]
        u_e = U[dofs]
        K_e = element_stiffness_matrix(elem.young_modulus, elem.inertia, elem.length)
        f_eq = element_eq_loads[elem.index]
        f_int = K_e @ u_e - f_eq

        end_forces.append(
            ElementEndForces(
                element_index=elem.index,
                x_left=elem.x_i,
                x_right=elem.x_j,
                length=elem.length,
                udl=element_udl_values[elem.index],
                shear_left=float(-f_int[0]),
                shear_right=float(f_int[2]),
                moment_left=float(f_int[1]),
                moment_right=float(-f_int[3]),
                nodal_forces=f_int,
            )
        )
    return tuple(end_forces)


def evaluate_at(
    solution: FEMSolution,
    x: float,
    side: str = "right",
    use_exact_bubble: bool = True,
) -> Dict[str, float]:
    """Evaluate v(x), theta(x), M(x), V(x), and curvature at any x in [0, L].

    Parameters:
        side: "left" or "right" to select the element when x coincides with an internal node.
        use_exact_bubble: if True (default), includes the exact fixed-end particular bubble
            for uniform loads w_e; if False, returns raw cubic Hermite differentiation.
    """
    mesh = solution.mesh
    L = mesh.nodes[-1].x
    coord_tol = COORD_REL_TOL * max(L, 1.0)
    if x < -coord_tol or x > L + coord_tol:
        raise ValueError(f"Position x={x} is outside beam domain [0, {L}].")

    x_clamped = float(np.clip(x, 0.0, L))
    # Select element respecting left/right side at shared nodes
    target_elem = None
    for elem in mesh.elements:
        if side == "left":
            if elem.x_i + coord_tol < x_clamped <= elem.x_j + coord_tol:
                target_elem = elem
                break
        else:
            if elem.x_i - coord_tol <= x_clamped < elem.x_j - coord_tol:
                target_elem = elem
                break
    if target_elem is None:
        target_elem = mesh.elements[0] if x_clamped <= coord_tol else mesh.elements[-1]

    xi = float(np.clip((x_clamped - target_elem.x_i) / target_elem.length, 0.0, 1.0))
    dofs = [
        2 * target_elem.node_i,
        2 * target_elem.node_i + 1,
        2 * target_elem.node_j,
        2 * target_elem.node_j + 1,
    ]
    u_e = solution.displacement_global[dofs]
    w_e = solution.element_udl_values[target_elem.index]

    if use_exact_bubble:
        return evaluate_element_exact_local(
            u_e, target_elem.young_modulus, target_elem.inertia, target_elem.length, xi, w_e
        )
    return evaluate_element_hermite(
        u_e, target_elem.young_modulus, target_elem.inertia, target_elem.length, xi
    )


def _merge_sample_positions(mesh: BeamMesh, sample_count: int) -> List[float]:
    """Merge uniform sample points with all mesh nodes so critical points are never missed."""
    L = mesh.nodes[-1].x
    coord_tol = COORD_REL_TOL * max(L, 1.0)
    uniform = [float(L * i / (sample_count - 1)) for i in range(sample_count)]
    node_xs = [n.x for n in mesh.nodes]
    combined = sorted(uniform + node_xs)
    unique: List[float] = [combined[0]]
    for val in combined[1:]:
        if val - unique[-1] > coord_tol:
            unique.append(val)
    unique[0] = 0.0
    unique[-1] = float(L)
    return unique


def _extremum_scalar(points: List[Tuple[float, float]], unit: str) -> Dict[str, Any]:
    """Return max |value| breaking ties by the smallest x (test_cases.md §6)."""
    best_x, best_abs = points[0][0], abs(points[0][1])
    for x, val in points[1:]:
        aval = abs(val)
        if aval > best_abs:
            best_x = x
            best_abs = aval
    return {"value": float(best_abs), "position": {"value": float(best_x), "unit": "m"}, "unit": unit}


def sample_diagrams(
    solution: FEMSolution,
    sample_count: int = 201,
    use_exact_bubble: bool = True,
) -> Tuple[Dict[str, List[Dict[str, Any]]], Dict[str, Dict[str, Any]], List[Dict[str, Any]]]:
    """Sample shear V(x), moment M(x), deflection v(x), and rotation theta(x) diagrams.

    Shear discontinuities (e.g. at point loads or internal supports) are represented
    explicitly with ``left_value`` and ``right_value`` so jumps are never masked.
    """
    mesh = solution.mesh
    L = mesh.nodes[-1].x
    coord_tol = COORD_REL_TOL * max(L, 1.0)
    xs = _merge_sample_positions(mesh, sample_count)

    # Track point loads at x = L to faithfully report the terminal shear jump to 0
    end_point_load = sum(
        p.magnitude for p in solution.model.point_loads if abs(p.position - L) <= coord_tol
    )

    shear_series: List[Dict[str, Any]] = []
    moment_series: List[Dict[str, Any]] = []
    deflection_series: List[Dict[str, Any]] = []
    rotation_series: List[Dict[str, Any]] = []

    shear_ext_candidates: List[Tuple[float, float]] = []
    moment_ext_candidates: List[Tuple[float, float]] = []
    deflection_ext_candidates: List[Tuple[float, float]] = []

    for x in xs:
        is_left_end = abs(x) <= coord_tol
        is_right_end = abs(x - L) <= coord_tol

        if not is_left_end and not is_right_end:
            left_state = evaluate_at(solution, x, side="left", use_exact_bubble=use_exact_bubble)
            right_state = evaluate_at(solution, x, side="right", use_exact_bubble=use_exact_bubble)
            v_left = left_state["shear"]
            v_right = right_state["shear"]
            shear_tol = max(FORCE_ABS_TOL, 1e-9 * max(abs(v_left), abs(v_right), 1.0))

            if abs(v_right - v_left) > shear_tol:
                shear_series.append(
                    {
                        "x": {"value": float(x), "unit": "m"},
                        "left_value": float(v_left),
                        "right_value": float(v_right),
                        "unit": "N",
                    }
                )
                shear_ext_candidates.append((float(x), max(abs(v_left), abs(v_right))))
            else:
                v_avg = 0.5 * (v_left + v_right)
                shear_series.append({"x": {"value": float(x), "unit": "m"}, "value": float(v_avg), "unit": "N"})
                shear_ext_candidates.append((float(x), v_avg))

            state = right_state
        elif is_left_end:
            state = evaluate_at(solution, 0.0, side="right", use_exact_bubble=use_exact_bubble)
            shear_series.append({"x": {"value": 0.0, "unit": "m"}, "value": float(state["shear"]), "unit": "N"})
            shear_ext_candidates.append((0.0, state["shear"]))
        else:
            state = evaluate_at(solution, L, side="left", use_exact_bubble=use_exact_bubble)
            v_left = state["shear"]
            if abs(end_point_load) > FORCE_ABS_TOL:
                v_right = v_left - end_point_load
                shear_series.append(
                    {
                        "x": {"value": float(L), "unit": "m"},
                        "left_value": float(v_left),
                        "right_value": float(v_right),
                        "unit": "N",
                    }
                )
                shear_ext_candidates.append((float(L), max(abs(v_left), abs(v_right))))
            else:
                shear_series.append({"x": {"value": float(L), "unit": "m"}, "value": float(v_left), "unit": "N"})
                shear_ext_candidates.append((float(L), v_left))

        moment_series.append({"x": {"value": float(x), "unit": "m"}, "value": float(state["moment"]), "unit": "N.m"})
        deflection_series.append({"x": {"value": float(x), "unit": "m"}, "value": float(state["deflection"]), "unit": "m"})
        rotation_series.append({"x": {"value": float(x), "unit": "m"}, "value": float(state["rotation"]), "unit": "rad"})

        moment_ext_candidates.append((float(x), state["moment"]))
        deflection_ext_candidates.append((float(x), state["deflection"]))

    diagrams = {
        "shear_force": shear_series,
        "bending_moment": moment_series,
        "deflection": deflection_series,
    }
    extrema = {
        "max_abs_shear": _extremum_scalar(shear_ext_candidates, "N"),
        "max_abs_moment": _extremum_scalar(moment_ext_candidates, "N.m"),
        "max_abs_deflection": _extremum_scalar(deflection_ext_candidates, "m"),
    }
    return diagrams, extrema, rotation_series
