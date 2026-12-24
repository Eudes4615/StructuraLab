"""Independent scientific self-validation checks for FEM beam solutions."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

import numpy as np

from .postprocess import evaluate_at
from .types import (
    COORD_REL_TOL,
    DISP_ABS_TOL,
    FEMSolution,
    FORCE_ABS_TOL,
    MOMENT_ABS_TOL,
    RESIDUAL_REL_TOL,
    ROT_ABS_TOL,
    SYMMETRY_REL_TOL,
)


def _check(
    name: str,
    passed: bool,
    tolerance: float,
    absolute_error: Optional[float] = None,
    relative_error: Optional[float] = None,
    message: str = "",
) -> Dict[str, Any]:
    item: Dict[str, Any] = {"name": name, "passed": bool(passed), "tolerance": float(tolerance)}
    if absolute_error is not None:
        item["absolute_error"] = float(absolute_error)
    if relative_error is not None:
        item["relative_error"] = float(relative_error)
    if message:
        item["message"] = message
    return item


def run_validation_checks(
    solution: FEMSolution,
    relative_tolerance: float = 1e-6,
) -> List[Dict[str, Any]]:
    """Verify matrix symmetry, equilibrium, BCs, continuity, jumps, and solver residual."""
    model = solution.model
    mesh = solution.mesh
    L = model.length
    coord_tol = COORD_REL_TOL * max(L, 1.0)
    checks: List[Dict[str, Any]] = []

    # 1. Global stiffness matrix symmetry
    sym_err = solution.diagnostics.symmetry_relative_error
    checks.append(
        _check(
            "stiffness_symmetry",
            sym_err <= SYMMETRY_REL_TOL,
            SYMMETRY_REL_TOL,
            relative_error=sym_err,
        )
    )

    # 2. Vertical force equilibrium: sum(R_v upward) == sum(P downward) + sum(w*(end-start))
    total_downward = sum(p.magnitude for p in model.point_loads) + sum(
        d.magnitude * (d.end - d.start) for d in model.distributed_loads
    )
    total_upward = sum(r.value for r in solution.reactions if r.component == "vertical_force")
    force_err = abs(total_upward - total_downward)
    force_tol = max(FORCE_ABS_TOL, relative_tolerance * max(abs(total_downward), 1.0))
    checks.append(
        _check("vertical_force_equilibrium", force_err <= force_tol, force_tol, absolute_error=force_err)
    )

    # 3. Moment equilibrium about x = 0:
    #    sum(R_v * x_s) + sum(R_M_ccw) == sum(P * x_p) + sum(w * (end^2 - start^2) / 2)
    load_moment = sum(p.magnitude * p.position for p in model.point_loads) + sum(
        d.magnitude * (d.end * d.end - d.start * d.start) / 2.0 for d in model.distributed_loads
    )
    reaction_moment = sum(
        r.value * r.position if r.component == "vertical_force" else r.value
        for r in solution.reactions
    )
    moment_err = abs(reaction_moment - load_moment)
    moment_tol = max(MOMENT_ABS_TOL, relative_tolerance * max(abs(load_moment), 1.0))
    checks.append(
        _check("moment_equilibrium", moment_err <= moment_tol, moment_tol, absolute_error=moment_err)
    )

    # 4. Support boundary conditions
    max_bc_disp = 0.0
    max_bc_rot = 0.0
    for sup in model.supports:
        node = next(n for n in mesh.nodes if abs(n.x - sup.position) <= coord_tol)
        if sup.fix_vertical:
            max_bc_disp = max(max_bc_disp, abs(float(solution.displacement_global[2 * node.index])))
        if sup.fix_rotation:
            max_bc_rot = max(max_bc_rot, abs(float(solution.displacement_global[2 * node.index + 1])))
    bc_passed = (max_bc_disp <= DISP_ABS_TOL) and (max_bc_rot <= ROT_ABS_TOL)
    checks.append(
        _check(
            "support_boundary_conditions",
            bc_passed,
            DISP_ABS_TOL,
            absolute_error=max(max_bc_disp, max_bc_rot),
        )
    )

    # 5. Inter-element displacement and rotation continuity
    max_cont_err = 0.0
    for node in mesh.nodes[1:-1]:
        left_s = evaluate_at(solution, node.x, side="left", use_exact_bubble=True)
        right_s = evaluate_at(solution, node.x, side="right", use_exact_bubble=True)
        max_cont_err = max(
            max_cont_err,
            abs(right_s["deflection"] - left_s["deflection"]),
            abs(right_s["rotation"] - left_s["rotation"]),
        )
    checks.append(
        _check(
            "nodal_continuity",
            max_cont_err <= max(DISP_ABS_TOL, ROT_ABS_TOL),
            DISP_ABS_TOL,
            absolute_error=max_cont_err,
        )
    )

    # 6. Shear jump check at interior point loads (V(a+) - V(a-) = -P, accounting for any support reaction)
    interior_point_positions: Dict[float, float] = {}
    for p in model.point_loads:
        if coord_tol < p.position < L - coord_tol:
            matched_key = next(
                (k for k in interior_point_positions if abs(k - p.position) <= coord_tol),
                None,
            )
            if matched_key is None:
                interior_point_positions[p.position] = p.magnitude
            else:
                interior_point_positions[matched_key] += p.magnitude

    if interior_point_positions:
        max_jump_err = 0.0
        max_ref_load = 1.0
        for pos, p_sum in interior_point_positions.items():
            # Include any upward vertical support reaction at the same x
            r_at_pos = sum(
                r.value
                for r in solution.reactions
                if r.component == "vertical_force" and abs(r.position - pos) <= coord_tol
            )
            left_v = evaluate_at(solution, pos, side="left", use_exact_bubble=True)["shear"]
            right_v = evaluate_at(solution, pos, side="right", use_exact_bubble=True)["shear"]
            expected_jump = r_at_pos - p_sum
            max_jump_err = max(max_jump_err, abs((right_v - left_v) - expected_jump))
            max_ref_load = max(max_ref_load, abs(p_sum), abs(r_at_pos))
        jump_tol = max(FORCE_ABS_TOL, relative_tolerance * max_ref_load)
        checks.append(
            _check("point_load_shear_jump", max_jump_err <= jump_tol, jump_tol, absolute_error=max_jump_err)
        )

    # 7. Bending moment continuity at interior nodes without reaction moments
    max_moment_jump = 0.0
    max_moment_scale = 1.0
    moment_support_positions = [
        r.position for r in solution.reactions if r.component == "moment"
    ]
    for node in mesh.nodes[1:-1]:
        if any(abs(node.x - mp) <= coord_tol for mp in moment_support_positions):
            continue
        m_left = evaluate_at(solution, node.x, side="left", use_exact_bubble=True)["moment"]
        m_right = evaluate_at(solution, node.x, side="right", use_exact_bubble=True)["moment"]
        max_moment_jump = max(max_moment_jump, abs(m_right - m_left))
        max_moment_scale = max(max_moment_scale, abs(m_left), abs(m_right))
    m_cont_tol = max(MOMENT_ABS_TOL, relative_tolerance * max_moment_scale)
    checks.append(
        _check("moment_continuity", max_moment_jump <= m_cont_tol, m_cont_tol, absolute_error=max_moment_jump)
    )

    # 8. Linear system residual check
    res = solution.diagnostics.normalized_residual
    checks.append(
        _check("linear_system_residual", res <= RESIDUAL_REL_TOL, RESIDUAL_REL_TOL, relative_error=res)
    )

    return checks
