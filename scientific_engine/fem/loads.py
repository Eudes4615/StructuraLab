"""Consistent nodal load vectors and global load assembly for Euler-Bernoulli beams."""

from __future__ import annotations

from typing import List, Sequence, Tuple

import numpy as np

from .element import hermite_shape_functions
from .types import BeamMesh, COORD_REL_TOL, DistributedLoadSpec, FEMError, PointLoadSpec


def equivalent_udl_vector(w: float, L_e: float) -> np.ndarray:
    """Consistent nodal load vector for a uniform downward load w [N/m] over [0, L_e].

    Derived from f_e = integral_0^{L_e} w * N(x)^T dx:
        f_e = w * L_e * [1/2, L_e/12, 1/2, -L_e/12]^T

    With DOFs [v1, theta1, v2, theta2], positive downward force and positive clockwise moment.
    """
    return np.array(
        [
            0.5 * w * L_e,
            w * L_e * L_e / 12.0,
            0.5 * w * L_e,
            -w * L_e * L_e / 12.0,
        ],
        dtype=np.float64,
    )


def equivalent_point_load_vector(P: float, a: float, L_e: float) -> np.ndarray:
    """Consistent nodal load vector for a downward point force P [N] at local x = a in [0, L_e].

    Derived from f_e = P * N(a / L_e)^T using cubic Hermite shape functions.
    Note: for maximum physical fidelity of shear discontinuities, the default mesh builder
    inserts a node directly at each point load coordinate so point forces act as exact nodal loads.
    """
    if L_e <= 0.0:
        raise FEMError("INVALID_GEOMETRY", "Element length must be strictly positive.")
    xi = a / L_e
    if xi < -COORD_REL_TOL or xi > 1.0 + COORD_REL_TOL:
        raise FEMError(
            "INVALID_GEOMETRY",
            "Point load local position is outside [0, L_e].",
            {"field": "loads[].position", "constraint": "0 <= a <= L_e"},
        )
    xi = float(np.clip(xi, 0.0, 1.0))
    return float(P) * hermite_shape_functions(xi, L_e)


def _equivalent_partial_udl_vector(w: float, a: float, b: float, L_e: float) -> np.ndarray:
    """Exact integral of w * N(x)^T dx over sub-interval [a, b] subset of [0, L_e]."""
    xi_a = float(np.clip(a / L_e, 0.0, 1.0))
    xi_b = float(np.clip(b / L_e, 0.0, 1.0))

    def antiderivative(xi: float) -> np.ndarray:
        xi2 = xi * xi
        xi3 = xi2 * xi
        xi4 = xi3 * xi
        return np.array(
            [
                xi - xi3 + 0.5 * xi4,
                L_e * (0.5 * xi2 - (2.0 / 3.0) * xi3 + 0.25 * xi4),
                xi3 - 0.5 * xi4,
                L_e * (-(1.0 / 3.0) * xi3 + 0.25 * xi4),
            ],
            dtype=np.float64,
        )

    return w * L_e * (antiderivative(xi_b) - antiderivative(xi_a))


def assemble_load_vector(
    mesh: BeamMesh,
    point_loads: Sequence[PointLoadSpec],
    distributed_loads: Sequence[DistributedLoadSpec],
) -> Tuple[np.ndarray, Tuple[np.ndarray, ...], Tuple[float, ...], List[str]]:
    """Assemble global load vector F, per-element equivalent loads, and element UDL values.

    Returns:
        (F_global, element_eq_loads, element_udl_values, warnings)
    """
    n_dofs = mesh.n_dofs
    beam_length = mesh.nodes[-1].x - mesh.nodes[0].x
    coord_tol = COORD_REL_TOL * max(beam_length, 1.0)

    F_global = np.zeros(n_dofs, dtype=np.float64)
    elem_eq: List[np.ndarray] = [np.zeros(4, dtype=np.float64) for _ in mesh.elements]
    elem_udl: List[float] = [0.0 for _ in mesh.elements]
    warnings: List[str] = []

    # 1. Assemble distributed loads onto overlapping elements
    for dload in distributed_loads:
        if not (np.isfinite(dload.magnitude) and np.isfinite(dload.start) and np.isfinite(dload.end)):
            raise FEMError("INVALID_LOAD", f"Distributed load '{dload.id}' has non-finite values.")
        if dload.start < mesh.nodes[0].x - coord_tol or dload.end > mesh.nodes[-1].x + coord_tol:
            raise FEMError(
                "INVALID_GEOMETRY",
                f"Distributed load '{dload.id}' interval is outside [0, L].",
                {"field": "loads[]", "constraint": "0 <= start < end <= L"},
            )
        if dload.start >= dload.end:
            raise FEMError(
                "INVALID_GEOMETRY",
                f"Distributed load '{dload.id}' requires start < end.",
                {"field": "loads[]", "constraint": "start < end"},
            )

        for elem in mesh.elements:
            overlap_start = max(elem.x_i, dload.start)
            overlap_end = min(elem.x_j, dload.end)
            if overlap_end - overlap_start <= coord_tol:
                continue

            dofs = (2 * elem.node_i, 2 * elem.node_i + 1, 2 * elem.node_j, 2 * elem.node_j + 1)
            full_coverage = (
                abs(overlap_start - elem.x_i) <= coord_tol
                and abs(overlap_end - elem.x_j) <= coord_tol
            )
            if full_coverage:
                f_e = equivalent_udl_vector(dload.magnitude, elem.length)
                elem_udl[elem.index] += dload.magnitude
            else:
                f_e = _equivalent_partial_udl_vector(
                    dload.magnitude,
                    overlap_start - elem.x_i,
                    overlap_end - elem.x_i,
                    elem.length,
                )
                warnings.append(
                    f"Distributed load '{dload.id}' partially covers element {elem.index}; "
                    "insert nodes at load endpoints for exact piecewise UDL recovery."
                )

            elem_eq[elem.index] += f_e
            for local_idx, global_dof in enumerate(dofs):
                F_global[global_dof] += f_e[local_idx]

    # 2. Assemble point loads (direct nodal if on a node, consistent Hermite if interior)
    for pload in point_loads:
        if not (np.isfinite(pload.magnitude) and np.isfinite(pload.position)):
            raise FEMError("INVALID_LOAD", f"Point load '{pload.id}' has non-finite values.")
        if pload.position < mesh.nodes[0].x - coord_tol or pload.position > mesh.nodes[-1].x + coord_tol:
            raise FEMError(
                "INVALID_GEOMETRY",
                f"Point load '{pload.id}' position is outside [0, L].",
                {"field": "loads[].position", "constraint": "0 <= position <= L"},
            )

        # Check for an exact node match first
        matched_node = None
        for node in mesh.nodes:
            if abs(node.x - pload.position) <= coord_tol:
                matched_node = node
                break

        if matched_node is not None:
            F_global[2 * matched_node.index] += pload.magnitude
        else:
            # Interior point load fallback using consistent Hermite equivalent load vector
            target_elem = None
            for elem in mesh.elements:
                if elem.x_i - coord_tol <= pload.position <= elem.x_j + coord_tol:
                    target_elem = elem
                    break
            if target_elem is None:
                raise FEMError(
                    "INVALID_GEOMETRY",
                    f"Point load '{pload.id}' could not be mapped to any mesh element.",
                )
            a = pload.position - target_elem.x_i
            f_e = equivalent_point_load_vector(pload.magnitude, a, target_elem.length)
            elem_eq[target_elem.index] += f_e
            dofs = (
                2 * target_elem.node_i,
                2 * target_elem.node_i + 1,
                2 * target_elem.node_j,
                2 * target_elem.node_j + 1,
            )
            for local_idx, global_dof in enumerate(dofs):
                F_global[global_dof] += f_e[local_idx]
            warnings.append(
                f"Point load '{pload.id}' at x={pload.position} lies inside element "
                f"{target_elem.index}; Hermite equivalent nodal forces were used."
            )

    return F_global, tuple(elem_eq), tuple(elem_udl), warnings
