"""1D Euler-Bernoulli beam mesh generation with exact critical-node insertion."""

from __future__ import annotations

from typing import List, Optional, Sequence, Tuple

import numpy as np

from .types import BeamMesh, COORD_REL_TOL, Element, FEMError, Node


def _deduplicate_sorted(coords: Sequence[float], tol: float) -> List[float]:
    sorted_vals = sorted(float(c) for c in coords)
    if not sorted_vals:
        return []
    unique: List[float] = [sorted_vals[0]]
    for val in sorted_vals[1:]:
        if val - unique[-1] > tol:
            unique.append(val)
    return unique


def generate_mesh(
    length: float,
    young_modulus: float,
    inertia: float,
    n_elements: int = 20,
    required_positions: Sequence[float] = (),
    custom_nodes: Optional[Sequence[float]] = None,
) -> BeamMesh:
    """Create an ordered 1D beam mesh over [0, L].

    When ``custom_nodes`` is omitted, a uniform grid of ``n_elements`` intervals is merged
    with all ``required_positions`` (supports, point loads, distributed-load endpoints) so
    that discontinuities and load boundaries fall exactly on mesh nodes.
    """
    if not (np.isfinite(length) and length > 0.0):
        raise FEMError(
            "INVALID_GEOMETRY",
            "Beam length must be finite and strictly positive.",
            {"field": "model.geometry.length.value", "constraint": "> 0"},
        )
    if not (np.isfinite(young_modulus) and young_modulus > 0.0):
        raise FEMError(
            "INVALID_GEOMETRY",
            "Young modulus must be finite and strictly positive.",
            {"field": "model.material.young_modulus.value", "constraint": "> 0"},
        )
    if not (np.isfinite(inertia) and inertia > 0.0):
        raise FEMError(
            "INVALID_GEOMETRY",
            "Second moment of area must be finite and strictly positive.",
            {"field": "model.section.second_moment_of_area.value", "constraint": "> 0"},
        )
    if isinstance(n_elements, bool) or not isinstance(n_elements, int) or n_elements < 1:
        raise FEMError(
            "INVALID_LOAD",
            "n_elements must be an integer >= 1.",
            {"field": "n_elements", "constraint": ">= 1"},
        )

    coord_tol = COORD_REL_TOL * max(length, 1.0)

    if custom_nodes is not None:
        if len(custom_nodes) < 2:
            raise FEMError("INVALID_GEOMETRY", "A custom mesh requires at least 2 nodes.")
        xs = [float(x) for x in custom_nodes]
        if not all(np.isfinite(x) for x in xs):
            raise FEMError("INVALID_GEOMETRY", "Custom node coordinates must be finite.")
        if min(xs) < -coord_tol or max(xs) > length + coord_tol:
            raise FEMError("INVALID_GEOMETRY", "Custom node coordinates must lie within [0, L].")
        xs_sorted = sorted(xs)
        for i in range(1, len(xs_sorted)):
            if xs_sorted[i] - xs_sorted[i - 1] <= coord_tol:
                raise FEMError(
                    "INVALID_GEOMETRY",
                    "Duplicate or coincident nodes detected in custom mesh.",
                    {"index": i, "x": xs_sorted[i]},
                )
        if abs(xs_sorted[0]) > coord_tol or abs(xs_sorted[-1] - length) > coord_tol:
            raise FEMError(
                "INVALID_GEOMETRY",
                "Custom mesh must span the full beam length [0, L].",
            )
        xs_sorted[0] = 0.0
        xs_sorted[-1] = float(length)
        node_coords = xs_sorted
        inserted_critical: Tuple[float, ...] = ()
    else:
        base_grid = [float(length * i / n_elements) for i in range(n_elements + 1)]
        validated_req: List[float] = []
        for pos in required_positions:
            p = float(pos)
            if not np.isfinite(p) or p < -coord_tol or p > length + coord_tol:
                raise FEMError(
                    "INVALID_GEOMETRY",
                    "Required mesh position lies outside [0, L].",
                    {"position": pos, "constraint": "0 <= x <= L"},
                )
            p = 0.0 if abs(p) <= coord_tol else (float(length) if abs(p - length) <= coord_tol else p)
            validated_req.append(p)

        inserted = [
            p for p in _deduplicate_sorted(validated_req, coord_tol)
            if all(abs(p - b) > coord_tol for b in base_grid)
        ]
        inserted_critical = tuple(inserted)
        node_coords = _deduplicate_sorted(base_grid + validated_req, coord_tol)
        node_coords[0] = 0.0
        node_coords[-1] = float(length)

    nodes = tuple(Node(index=i, x=x) for i, x in enumerate(node_coords))
    elements = tuple(
        Element(
            index=i,
            node_i=i,
            node_j=i + 1,
            x_i=nodes[i].x,
            x_j=nodes[i + 1].x,
            length=nodes[i + 1].x - nodes[i].x,
            young_modulus=float(young_modulus),
            inertia=float(inertia),
        )
        for i in range(len(nodes) - 1)
    )
    return BeamMesh(
        nodes=nodes,
        elements=elements,
        requested_elements=n_elements,
        inserted_critical_nodes=inserted_critical,
    )
