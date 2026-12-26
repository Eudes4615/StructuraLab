"""Boundary condition mapping, stability analysis, and system partitioning."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, List, Sequence, Tuple

import numpy as np

from .types import BeamMesh, COORD_REL_TOL, FEMError, SupportSpec


@dataclass(frozen=True)
class BoundaryConditionMap:
    """Validated mapping from mechanical supports to global DOF indices."""

    constrained_dofs: Tuple[int, ...]
    free_dofs: Tuple[int, ...]
    support_dofs: Tuple[Tuple[SupportSpec, int, Tuple[Tuple[str, int, str], ...]], ...]


def map_supports_to_dofs(
    mesh: BeamMesh,
    supports: Sequence[SupportSpec],
) -> BoundaryConditionMap:
    """Map supports onto mesh DOFs and detect insufficient, duplicate, or unstable setups.

    Checks are ordered consistently with contracts/api.md priority:
    1. Coordinates validated as INVALID_GEOMETRY.
    2. Missing / fewer than 2 kinematic restraints -> INSUFFICIENT_SUPPORTS.
    3. Coincident supports restraining the same DOF -> SINGULAR.
    4. Insufficient rank for rigid-body motion [v(x) = a + b*x] -> UNSTABLE.
    """
    beam_length = mesh.nodes[-1].x - mesh.nodes[0].x
    coord_tol = COORD_REL_TOL * max(beam_length, 1.0)

    if not supports:
        raise FEMError(
            "INSUFFICIENT_SUPPORTS",
            "At least one support is required to restrain rigid-body motions.",
            {"field": "supports", "constraint": "minItems 1"},
        )

    # First verify support coordinates and unique identifiers
    seen_ids = set()
    for sup in supports:
        if not sup.id or sup.id in seen_ids:
            raise FEMError(
                "INVALID_REQUEST",
                f"Support identifier '{sup.id}' must be non-empty and unique.",
                {"field": "supports[].id"},
            )
        seen_ids.add(sup.id)
        if not np.isfinite(sup.position):
            raise FEMError(
                "INVALID_GEOMETRY",
                f"Support '{sup.id}' position must be finite.",
                {"field": "supports[].position"},
            )
        if sup.position < mesh.nodes[0].x - coord_tol or sup.position > mesh.nodes[-1].x + coord_tol:
            raise FEMError(
                "INVALID_GEOMETRY",
                f"Support '{sup.id}' position {sup.position} is outside [0, L].",
                {"field": "supports[].position", "constraint": "0 <= position <= L"},
            )

    # Map each support to its exact mesh node and detect coincident duplicate constraints
    constrained_map: Dict[int, str] = {}
    support_dofs: List[Tuple[SupportSpec, int, Tuple[Tuple[str, int, str], ...]]] = []
    rigid_rows: List[List[float]] = []

    for sup in supports:
        matched_node = None
        for node in mesh.nodes:
            if abs(node.x - sup.position) <= coord_tol:
                matched_node = node
                break
        if matched_node is None:
            raise FEMError(
                "INVALID_GEOMETRY",
                f"Support '{sup.id}' at x={sup.position} does not coincide with any mesh node.",
                {"field": "supports[].position", "support_id": sup.id},
            )

        entries: List[Tuple[str, int, str]] = []
        if sup.fix_vertical:
            dof = 2 * matched_node.index
            if dof in constrained_map:
                raise FEMError(
                    "SINGULAR",
                    f"Coincident vertical supports '{constrained_map[dof]}' and '{sup.id}' at x={matched_node.x}.",
                    {
                        "affected_dofs": [dof],
                        "position": matched_node.x,
                        "support_ids": [constrained_map[dof], sup.id],
                    },
                )
            constrained_map[dof] = sup.id
            entries.append(("vertical_force", dof, "N"))
            rigid_rows.append([1.0, matched_node.x / max(beam_length, 1.0)])

        if sup.fix_rotation:
            dof = 2 * matched_node.index + 1
            if dof in constrained_map:
                raise FEMError(
                    "SINGULAR",
                    f"Coincident rotational supports '{constrained_map[dof]}' and '{sup.id}' at x={matched_node.x}.",
                    {
                        "affected_dofs": [dof],
                        "position": matched_node.x,
                        "support_ids": [constrained_map[dof], sup.id],
                    },
                )
            constrained_map[dof] = sup.id
            entries.append(("moment", dof, "N.m"))
            rigid_rows.append([0.0, 1.0])

        support_dofs.append((sup, matched_node.index, tuple(entries)))

    n_constraints = len(constrained_map)
    if n_constraints < 2:
        free_preview = [d for d in range(mesh.n_dofs) if d not in constrained_map]
        raise FEMError(
            "INSUFFICIENT_SUPPORTS",
            f"Beam requires at least 2 independent kinematic constraints, got {n_constraints}.",
            {
                "n_constraints": n_constraints,
                "constrained_dofs": sorted(constrained_map.keys()),
                "unconstrained_dofs_count": len(free_preview),
            },
        )

    # Rigid-body motion rank check for 2D beam: v(x) = a + b*(x/L), theta(x) = b/L
    C = np.asarray(rigid_rows, dtype=np.float64)
    singular_vals = np.linalg.svd(C, compute_uv=False)
    rank = int(np.sum(singular_vals > 1e-12 * max(singular_vals[0], 1.0)))
    if rank < 2:
        has_vertical = any(sup.fix_vertical for sup in supports)
        mechanism = "rigid_body_translation" if not has_vertical else "rigid_body_rotation"
        raise FEMError(
            "UNSTABLE",
            f"Support configuration is statically unstable ({mechanism} mechanism).",
            {
                "mechanism": mechanism,
                "constraint_rank": rank,
                "constrained_dofs": sorted(constrained_map.keys()),
            },
        )

    constrained_dofs = tuple(sorted(constrained_map.keys()))
    constrained_set = set(constrained_dofs)
    free_dofs = tuple(d for d in range(mesh.n_dofs) if d not in constrained_set)
    return BoundaryConditionMap(
        constrained_dofs=constrained_dofs,
        free_dofs=free_dofs,
        support_dofs=tuple(support_dofs),
    )


def partition_system(
    K: np.ndarray,
    F: np.ndarray,
    free_dofs: Sequence[int],
) -> Tuple[np.ndarray, np.ndarray]:
    """Extract the reduced stiffness matrix K_ff and force vector F_f for free DOFs."""
    idx = np.asarray(free_dofs, dtype=np.intp)
    if idx.size == 0:
        return np.empty((0, 0), dtype=np.float64), np.empty((0,), dtype=np.float64)
    return K[np.ix_(idx, idx)].copy(), F[idx].copy()
