"""Independent scientific verification suite for the Euler-Bernoulli FEM engine.

Covers:
    A. Convergence against analytical reference cases (SS-01, SS-02, C-01, and bonus C-02)
       for mesh refinements n = 1 (when admissible), 2, 5, 10, 20.
    B. Independent eccentric point load benchmark (L = a + b, R_A = Pb/L, R_B = Pa/L,
       M_max = Pab/L, exact deflection curve, shear jump, moment continuity).
    C. Stability, invalid geometry, invalid load, and explicit singularity detection.
    D. Numerical coherence (stiffness symmetry, shape-function identities, differential
       equations dV/dx=-w, dM/dx=V, EI*v''=-M, equilibrium, continuity, jumps, units,
       cross-check against scientific_engine.analytical.beam_solver, and raw Hermite
       vs. exact-bubble convergence).
"""

from __future__ import annotations

import math
import sys
from pathlib import Path

import numpy as np
import pytest

ROOT = Path(__file__).resolve().parents[3]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scientific_engine.analytical.beam_solver import solve as analytical_solve
from scientific_engine.fem import (
    BeamModelSpec,
    DistributedLoadSpec,
    FEMError,
    PointLoadSpec,
    SupportSpec,
    assemble_global_stiffness,
    element_stiffness_matrix,
    equivalent_point_load_vector,
    equivalent_udl_vector,
    evaluate_at,
    generate_mesh,
    hermite_shape_first_derivatives,
    hermite_shape_functions,
    hermite_shape_second_derivatives,
    hermite_shape_third_derivatives,
    sample_diagrams,
    solve as fem_solve,
    solve_beam_model,
    solve_reduced_system,
)


# Common reference properties from scientific_engine/validation/test_cases.md
E_REF = 200e9       # Pa
I_REF = 8e-5        # m^4
EI_REF = E_REF * I_REF  # 16,000,000 N.m^2

REL_TOL_STRICT = 1e-6
REL_TOL_FEM_20 = 1e-4
FORCE_ABS_TOL = 1e-9
MOMENT_ABS_TOL = 1e-9
DISP_ABS_TOL = 1e-12
ROT_ABS_TOL = 1e-12


def _rel_error(actual: float, reference: float) -> float:
    return abs(actual - reference) / abs(reference)


def _reaction_value(solution, support_id: str, component: str) -> float:
    return next(
        r.value
        for r in solution.reactions
        if r.support_id == support_id and r.component == component
    )


def _make_request(support: str, loads: list, length: float, E: float = E_REF, I: float = I_REF,
                  method: str = "fem", sample_count: int = 201, sim_id: str = "fem-test-001") -> dict:
    return {
        "schema_version": "1.0",
        "simulation_id": sim_id,
        "model": {
            "type": "beam_2d_euler_bernoulli",
            "support_configuration": support,
            "geometry": {"length": {"value": length, "unit": "m"}},
            "material": {"young_modulus": {"value": E, "unit": "Pa"}},
            "section": {"second_moment_of_area": {"value": I, "unit": "m^4"}},
        },
        "loads": loads,
        "solver": {"method": method, "sample_count": sample_count, "relative_tolerance": 1e-6},
    }


def _ss_point_deflection(x: float, L: float, P: float, a: float, EI: float) -> float:
    """Exact Euler-Bernoulli deflection (positive downward) for point load P at x=a."""
    b = L - a
    if x <= a:
        return P * b * x * (L * L - b * b - x * x) / (6.0 * L * EI)
    xp = L - x
    return P * a * xp * (L * L - a * a - xp * xp) / (6.0 * L * EI)


# ==============================================================================
# A. Convergence toward analytical reference cases (SS-01, SS-02, C-01, C-02)
# ==============================================================================

@pytest.mark.parametrize("n_requested,expected_actual_elements", [
    (1, 2),   # Midspan point load requires a node at x = 3.0 m
    (2, 2),
    (5, 6),   # Uniform 5-interval grid inserts node at x = 3.0 m
    (10, 10),
    (20, 20),
])
def test_ss01_convergence(n_requested: int, expected_actual_elements: int) -> None:
    """SS-01: Simply supported beam (L=6 m) with midspan P=12000 N."""
    L, P = 6.0, 12000.0
    model = BeamModelSpec(
        length=L,
        young_modulus=E_REF,
        inertia=I_REF,
        supports=(SupportSpec("A", 0.0, True, False), SupportSpec("B", L, True, False)),
        point_loads=(PointLoadSpec("P1", P, 3.0),),
    )
    sol = solve_beam_model(model, n_elements=n_requested)
    assert sol.mesh.n_elements == expected_actual_elements
    assert all(c["passed"] for c in sol.validation_checks)

    # Reactions
    assert _rel_error(_reaction_value(sol, "A", "vertical_force"), 6000.0) < REL_TOL_FEM_20
    assert _rel_error(_reaction_value(sol, "B", "vertical_force"), 6000.0) < REL_TOL_FEM_20

    # Key internal forces and deflections
    mid_left = evaluate_at(sol, 3.0, side="left")
    mid_right = evaluate_at(sol, 3.0, side="right")
    ctrl = evaluate_at(sol, 1.5, side="right")

    assert _rel_error(mid_left["shear"], 6000.0) < REL_TOL_FEM_20
    assert _rel_error(mid_right["shear"], -6000.0) < REL_TOL_FEM_20
    assert _rel_error(mid_left["moment"], 18000.0) < REL_TOL_FEM_20
    assert _rel_error(mid_right["moment"], 18000.0) < REL_TOL_FEM_20
    assert _rel_error(mid_left["deflection"], 0.003375) < REL_TOL_FEM_20
    assert _rel_error(ctrl["moment"], 9000.0) < REL_TOL_FEM_20
    assert _rel_error(ctrl["deflection"], 0.0023203125) < REL_TOL_FEM_20

    # Zero references
    assert abs(evaluate_at(sol, 0.0, side="right")["deflection"]) <= DISP_ABS_TOL
    assert abs(evaluate_at(sol, L, side="left")["deflection"]) <= DISP_ABS_TOL
    assert abs(evaluate_at(sol, 0.0, side="right")["moment"]) <= MOMENT_ABS_TOL
    assert abs(evaluate_at(sol, L, side="left")["moment"]) <= MOMENT_ABS_TOL


@pytest.mark.parametrize("n_elements", [1, 2, 5, 10, 20])
def test_ss02_convergence(n_elements: int) -> None:
    """SS-02: Simply supported beam (L=6 m) with uniform load w=4000 N/m."""
    L, w = 6.0, 4000.0
    model = BeamModelSpec(
        length=L,
        young_modulus=E_REF,
        inertia=I_REF,
        supports=(SupportSpec("A", 0.0, True, False), SupportSpec("B", L, True, False)),
        distributed_loads=(DistributedLoadSpec("W1", w, 0.0, L),),
    )
    sol = solve_beam_model(model, n_elements=n_elements)
    assert sol.mesh.n_elements == n_elements
    assert all(c["passed"] for c in sol.validation_checks)

    assert _rel_error(_reaction_value(sol, "A", "vertical_force"), 12000.0) < REL_TOL_FEM_20
    assert _rel_error(_reaction_value(sol, "B", "vertical_force"), 12000.0) < REL_TOL_FEM_20

    mid = evaluate_at(sol, 3.0, side="right")
    ctrl = evaluate_at(sol, 1.5, side="right")

    assert _rel_error(mid["moment"], 18000.0) < REL_TOL_FEM_20
    assert _rel_error(mid["deflection"], 0.00421875) < REL_TOL_FEM_20
    assert _rel_error(ctrl["shear"], 6000.0) < REL_TOL_FEM_20
    assert _rel_error(ctrl["moment"], 13500.0) < REL_TOL_FEM_20
    assert _rel_error(ctrl["deflection"], 0.003005859375) < REL_TOL_FEM_20

    # Zero references
    assert abs(mid["shear"]) <= FORCE_ABS_TOL
    assert abs(evaluate_at(sol, 0.0, side="right")["deflection"]) <= DISP_ABS_TOL
    assert abs(evaluate_at(sol, L, side="left")["deflection"]) <= DISP_ABS_TOL
    assert abs(evaluate_at(sol, 0.0, side="right")["moment"]) <= MOMENT_ABS_TOL
    assert abs(evaluate_at(sol, L, side="left")["moment"]) <= MOMENT_ABS_TOL


def test_ss02_raw_hermite_convergence_rate() -> None:
    """Verify raw cubic Hermite fields (without bubble) strictly converge with mesh refinement."""
    L, w = 6.0, 4000.0
    model = BeamModelSpec(
        length=L,
        young_modulus=E_REF,
        inertia=I_REF,
        supports=(SupportSpec("A", 0.0, True, False), SupportSpec("B", L, True, False)),
        distributed_loads=(DistributedLoadSpec("W1", w, 0.0, L),),
    )

    moment_errors = []
    deflection_mid_elem_errors = []
    for n in (2, 5, 10, 20):
        sol = solve_beam_model(model, n_elements=n)
        # Raw Hermite moment at midspan x = 3.0 m
        m_raw = evaluate_at(sol, 3.0, side="right", use_exact_bubble=False)["moment"]
        moment_errors.append(_rel_error(m_raw, 18000.0))

        # Raw Hermite deflection at the center of the first element x = h/2
        x_mid = L / (2.0 * n)
        v_exact = w * x_mid * (L ** 3 - 2.0 * L * x_mid ** 2 + x_mid ** 3) / (24.0 * EI_REF)
        v_raw = evaluate_at(sol, x_mid, side="right", use_exact_bubble=False)["deflection"]
        deflection_mid_elem_errors.append(abs(v_raw - v_exact) / 0.00421875)

    # Errors must decrease monotonically with refinement
    assert all(moment_errors[i + 1] < moment_errors[i] for i in range(len(moment_errors) - 1))
    assert all(
        deflection_mid_elem_errors[i + 1] < deflection_mid_elem_errors[i]
        for i in range(len(deflection_mid_elem_errors) - 1)
    )
    # Raw Hermite deflection bubble error at n=20 is < 1e-4 (theoretically 1.25e-6)
    assert deflection_mid_elem_errors[-1] < REL_TOL_FEM_20
    # Raw Hermite moment error shrinks as O(h^2): ratio from n=10 to n=20 is ~4.0
    assert 3.8 < moment_errors[2] / moment_errors[3] < 4.2


@pytest.mark.parametrize("n_elements", [1, 2, 5, 10, 20])
def test_c01_convergence(n_elements: int) -> None:
    """C-01: Cantilever (L=3 m) fixed at x=0 with tip point load P=5000 N at x=3 m."""
    L, P = 3.0, 5000.0
    model = BeamModelSpec(
        length=L,
        young_modulus=E_REF,
        inertia=I_REF,
        supports=(SupportSpec("A", 0.0, True, True),),
        point_loads=(PointLoadSpec("P1", P, L),),
    )
    sol = solve_beam_model(model, n_elements=n_elements)
    assert sol.mesh.n_elements == n_elements
    assert all(c["passed"] for c in sol.validation_checks)

    assert _rel_error(_reaction_value(sol, "A", "vertical_force"), 5000.0) < REL_TOL_FEM_20
    # Counterclockwise positive reaction moment
    assert _rel_error(_reaction_value(sol, "A", "moment"), 15000.0) < REL_TOL_FEM_20

    root = evaluate_at(sol, 0.0, side="right")
    ctrl = evaluate_at(sol, 1.5, side="right")
    tip = evaluate_at(sol, L, side="left")

    assert _rel_error(root["moment"], -15000.0) < REL_TOL_FEM_20
    assert _rel_error(root["shear"], 5000.0) < REL_TOL_FEM_20
    assert _rel_error(ctrl["moment"], -7500.0) < REL_TOL_FEM_20
    assert _rel_error(ctrl["deflection"], 0.00087890625) < REL_TOL_FEM_20
    assert _rel_error(tip["deflection"], 0.0028125) < REL_TOL_FEM_20
    assert _rel_error(tip["shear"], 5000.0) < REL_TOL_FEM_20

    # Zero references
    assert abs(root["deflection"]) <= DISP_ABS_TOL
    assert abs(root["rotation"]) <= ROT_ABS_TOL
    assert abs(tip["moment"]) <= MOMENT_ABS_TOL


@pytest.mark.parametrize("n_elements", [1, 2, 5, 10, 20])
def test_c02_convergence(n_elements: int) -> None:
    """C-02 (bonus check): Cantilever (L=3 m) with uniform load w=4000 N/m."""
    L, w = 3.0, 4000.0
    model = BeamModelSpec(
        length=L,
        young_modulus=E_REF,
        inertia=I_REF,
        supports=(SupportSpec("A", 0.0, True, True),),
        distributed_loads=(DistributedLoadSpec("W1", w, 0.0, L),),
    )
    sol = solve_beam_model(model, n_elements=n_elements)
    assert all(c["passed"] for c in sol.validation_checks)

    assert _rel_error(_reaction_value(sol, "A", "vertical_force"), 12000.0) < REL_TOL_FEM_20
    assert _rel_error(_reaction_value(sol, "A", "moment"), 18000.0) < REL_TOL_FEM_20
    assert _rel_error(evaluate_at(sol, 0.0, side="right")["moment"], -18000.0) < REL_TOL_FEM_20
    assert _rel_error(evaluate_at(sol, 1.5, side="right")["shear"], 6000.0) < REL_TOL_FEM_20
    assert _rel_error(evaluate_at(sol, 1.5, side="right")["moment"], -4500.0) < REL_TOL_FEM_20
    assert _rel_error(evaluate_at(sol, 1.5, side="right")["deflection"], 0.000896484375) < REL_TOL_FEM_20
    assert _rel_error(evaluate_at(sol, L, side="left")["deflection"], 0.00253125) < REL_TOL_FEM_20
    assert abs(evaluate_at(sol, L, side="left")["shear"]) <= FORCE_ABS_TOL
    assert abs(evaluate_at(sol, L, side="left")["moment"]) <= MOMENT_ABS_TOL


def test_cross_check_against_analytical_solver() -> None:
    """Compare FEM contract output directly with scientific_engine.analytical.beam_solver."""
    cases = [
        ("simply_supported", 6.0, [{"id": "P1", "type": "point_force", "magnitude": {"value": 12000.0, "unit": "N"}, "position": {"value": 3.0, "unit": "m"}}]),
        ("simply_supported", 6.0, [{"id": "W1", "type": "uniformly_distributed_load", "magnitude": {"value": 4000.0, "unit": "N/m"}, "start_position": {"value": 0.0, "unit": "m"}, "end_position": {"value": 6.0, "unit": "m"}}]),
        ("cantilever", 3.0, [{"id": "P1", "type": "point_force", "magnitude": {"value": 5000.0, "unit": "N"}, "position": {"value": 3.0, "unit": "m"}}]),
    ]
    for support, length, loads in cases:
        req_ana = _make_request(support, loads, length, method="analytical")
        req_fem = _make_request(support, loads, length, method="fem")
        res_ana = analytical_solve(req_ana)
        res_fem = fem_solve(req_fem, n_elements=20)

        assert res_ana["status"] == "ok"
        assert res_fem["status"] == "ok"
        assert res_fem["solver"]["method"] == "fem"
        assert res_fem["validation"]["state"] == "valid"

        for r_a, r_f in zip(res_ana["reactions"], res_fem["reactions"]):
            assert r_a["component"] == r_f["component"]
            assert _rel_error(r_f["value"], r_a["value"]) < REL_TOL_STRICT

        for key in ("max_abs_shear", "max_abs_moment", "max_abs_deflection"):
            assert _rel_error(res_fem["extrema"][key]["value"], res_ana["extrema"][key]["value"]) < REL_TOL_STRICT


# ==============================================================================
# B. Eccentric point load benchmark
# ==============================================================================

@pytest.mark.parametrize("L,a,P", [
    (6.0, 2.0, 12000.0),   # b = 4.0 m (a != b, not on a 5-element grid)
    (10.0, 3.0, 15000.0),  # b = 7.0 m
    (8.0, 6.2, 9000.0),    # b = 1.8 m (non-integer coordinate)
])
def test_eccentric_point_load(L: float, a: float, P: float) -> None:
    """Simply supported beam with eccentric downward point load P at x=a (b = L - a)."""
    b = L - a
    r_a_ref = P * b / L
    r_b_ref = P * a / L
    m_max_ref = P * a * b / L

    model = BeamModelSpec(
        length=L,
        young_modulus=E_REF,
        inertia=I_REF,
        supports=(SupportSpec("A", 0.0, True, False), SupportSpec("B", L, True, False)),
        point_loads=(PointLoadSpec("Pecc", P, a),),
    )
    sol = solve_beam_model(model, n_elements=20)
    assert all(c["passed"] for c in sol.validation_checks)

    # Verify exact node exists at x = a
    assert any(abs(n.x - a) <= 1e-12 * L for n in sol.mesh.nodes)

    # Reactions
    r_a = _reaction_value(sol, "A", "vertical_force")
    r_b = _reaction_value(sol, "B", "vertical_force")
    assert _rel_error(r_a, r_a_ref) < REL_TOL_STRICT
    assert _rel_error(r_b, r_b_ref) < REL_TOL_STRICT

    # Shear jump and moment continuity at x = a
    left = evaluate_at(sol, a, side="left")
    right = evaluate_at(sol, a, side="right")
    assert _rel_error(left["shear"], r_a_ref) < REL_TOL_STRICT
    assert _rel_error(right["shear"], -r_b_ref) < REL_TOL_STRICT
    assert abs((right["shear"] - left["shear"]) + P) <= max(FORCE_ABS_TOL, 1e-9 * P)
    assert _rel_error(left["moment"], m_max_ref) < REL_TOL_STRICT
    assert _rel_error(right["moment"], m_max_ref) < REL_TOL_STRICT
    assert abs(right["moment"] - left["moment"]) <= max(MOMENT_ABS_TOL, 1e-9 * m_max_ref)

    # Verify full deflection curve against analytical solution
    for x in np.linspace(0.0, L, 25):
        side = "left" if x > a else "right"
        val = evaluate_at(sol, float(x), side=side)["deflection"]
        expected = _ss_point_deflection(float(x), L, P, a, EI_REF)
        if abs(expected) <= DISP_ABS_TOL:
            assert abs(val) <= DISP_ABS_TOL
        else:
            assert _rel_error(val, expected) < REL_TOL_STRICT

    # Verify contract diagram exposes explicit left/right discontinuity at x = a
    diagrams, extrema, _ = sample_diagrams(sol, sample_count=51)
    jump_pt = next(p for p in diagrams["shear_force"] if abs(p["x"]["value"] - a) <= 1e-9)
    assert "left_value" in jump_pt and "right_value" in jump_pt
    assert _rel_error(jump_pt["left_value"], r_a_ref) < REL_TOL_STRICT
    assert _rel_error(jump_pt["right_value"], -r_b_ref) < REL_TOL_STRICT
    assert _rel_error(extrema["max_abs_moment"]["value"], m_max_ref) < REL_TOL_STRICT


def test_eccentric_point_load_interior_equivalent_vector_equivalence() -> None:
    """Confirm Hermite equivalent point-load vector yields exact nodal displacements even without splitting."""
    L, a, P = 6.0, 2.0, 12000.0
    model = BeamModelSpec(
        length=L,
        young_modulus=E_REF,
        inertia=I_REF,
        supports=(SupportSpec("A", 0.0, True, False), SupportSpec("B", L, True, False)),
        point_loads=(PointLoadSpec("Pecc", P, a),),
    )
    # 1-element mesh: load at x=2.0 lies strictly inside element [0, 6.0]
    sol = solve_beam_model(model, n_elements=1, insert_critical_nodes=False)
    assert sol.mesh.n_elements == 1
    assert any("Hermite equivalent nodal forces" in w for w in sol.warnings)
    assert _rel_error(_reaction_value(sol, "A", "vertical_force"), P * 4.0 / 6.0) < REL_TOL_STRICT
    assert _rel_error(_reaction_value(sol, "B", "vertical_force"), P * 2.0 / 6.0) < REL_TOL_STRICT
    # Nodal rotations at x=0 and x=L are exact by virtual work consistency
    theta_0_exact = P * 4.0 * (36.0 - 16.0) / (6.0 * L * EI_REF)
    assert _rel_error(float(sol.displacement_global[1]), theta_0_exact) < REL_TOL_STRICT


# ==============================================================================
# C. Stability, invalid configurations, and singularity detection
# ==============================================================================

def test_stability_properly_supported_beams() -> None:
    """Properly supported simply-supported, cantilever, and continuous beams solve cleanly."""
    # Continuous 2-span statically indeterminate beam (3 vertical supports)
    model = BeamModelSpec(
        length=8.0,
        young_modulus=E_REF,
        inertia=I_REF,
        supports=(
            SupportSpec("A", 0.0, True, False),
            SupportSpec("B", 4.0, True, False),
            SupportSpec("C", 8.0, True, False),
        ),
        distributed_loads=(DistributedLoadSpec("W", 10000.0, 0.0, 8.0),),
    )
    sol = solve_beam_model(model, n_elements=20)
    assert all(c["passed"] for c in sol.validation_checks)
    # Classic 2-span equal-span UDL result: R_A = R_C = 3/8 wL_span, R_B = 10/8 wL_span
    assert _rel_error(_reaction_value(sol, "A", "vertical_force"), 0.375 * 10000.0 * 4.0) < REL_TOL_STRICT
    assert _rel_error(_reaction_value(sol, "B", "vertical_force"), 1.25 * 10000.0 * 4.0) < REL_TOL_STRICT
    assert _rel_error(_reaction_value(sol, "C", "vertical_force"), 0.375 * 10000.0 * 4.0) < REL_TOL_STRICT


def test_insufficient_supports_rejected() -> None:
    """R1: A single vertical pin or no supports must raise INSUFFICIENT_SUPPORTS."""
    one_pin = BeamModelSpec(
        length=6.0, young_modulus=E_REF, inertia=I_REF,
        supports=(SupportSpec("A", 0.0, True, False),),
        point_loads=(PointLoadSpec("P1", 1000.0, 3.0),),
    )
    with pytest.raises(FEMError) as exc_info:
        solve_beam_model(one_pin)
    assert exc_info.value.code == "INSUFFICIENT_SUPPORTS"

    no_supports = BeamModelSpec(
        length=6.0, young_modulus=E_REF, inertia=I_REF,
        supports=(),
        point_loads=(PointLoadSpec("P1", 1000.0, 3.0),),
    )
    with pytest.raises(FEMError) as exc_info2:
        solve_beam_model(no_supports)
    assert exc_info2.value.code == "INSUFFICIENT_SUPPORTS"


def test_unstable_rotation_only_supports_rejected() -> None:
    """Two rotational constraints without any vertical support permit rigid translation -> UNSTABLE."""
    model = BeamModelSpec(
        length=6.0, young_modulus=E_REF, inertia=I_REF,
        supports=(
            SupportSpec("A", 0.0, fix_vertical=False, fix_rotation=True),
            SupportSpec("B", 6.0, fix_vertical=False, fix_rotation=True),
        ),
        point_loads=(PointLoadSpec("P1", 1000.0, 3.0),),
    )
    with pytest.raises(FEMError) as exc_info:
        solve_beam_model(model)
    assert exc_info.value.code == "UNSTABLE"


def test_coincident_supports_singular_rejected() -> None:
    """R5: Two supports at the same x restraining the same DOF -> SINGULAR."""
    model = BeamModelSpec(
        length=6.0, young_modulus=E_REF, inertia=I_REF,
        supports=(
            SupportSpec("A1", 0.0, True, False),
            SupportSpec("A2", 0.0, True, False),
        ),
        point_loads=(PointLoadSpec("P1", 1000.0, 3.0),),
    )
    with pytest.raises(FEMError) as exc_info:
        solve_beam_model(model)
    assert exc_info.value.code == "SINGULAR"
    assert exc_info.value.details is not None
    assert "affected_dofs" in exc_info.value.details


def test_direct_singular_stiffness_matrix_detected() -> None:
    """Free-free beam global stiffness matrix K must be diagnosed as SINGULAR with affected DOFs."""
    mesh = generate_mesh(6.0, E_REF, I_REF, n_elements=4)
    K_free = assemble_global_stiffness(mesh)
    F_free = np.zeros(mesh.n_dofs)
    F_free[4] = 1000.0

    with pytest.raises(FEMError) as exc_info:
        solve_reduced_system(K_free, F_free, free_dofs=range(mesh.n_dofs))
    assert exc_info.value.code == "SINGULAR"
    assert exc_info.value.details is not None
    assert len(exc_info.value.details["affected_dofs"]) > 0

    # Zero-diagonal unattached DOF case
    K_zero = np.eye(3)
    K_zero[1, 1] = 0.0
    with pytest.raises(FEMError) as exc_zero:
        solve_reduced_system(K_zero, np.ones(3), free_dofs=[10, 11, 12])
    assert exc_zero.value.code == "SINGULAR"
    assert exc_zero.value.details["affected_dofs"] == [11]


@pytest.mark.parametrize("L,E,I", [
    (0.0, E_REF, I_REF),
    (-2.0, E_REF, I_REF),
    (6.0, 0.0, I_REF),
    (6.0, -E_REF, I_REF),
    (6.0, E_REF, 0.0),
    (6.0, E_REF, -I_REF),
])
def test_invalid_geometry_and_material_rejected(L: float, E: float, I: float) -> None:
    model = BeamModelSpec(
        length=L, young_modulus=E, inertia=I,
        supports=(SupportSpec("A", 0.0, True, False), SupportSpec("B", max(L, 1.0), True, False)),
        point_loads=(PointLoadSpec("P1", 1000.0, 1.0),),
    )
    with pytest.raises(FEMError) as exc_info:
        solve_beam_model(model)
    assert exc_info.value.code == "INVALID_GEOMETRY"


def test_duplicate_custom_nodes_rejected() -> None:
    with pytest.raises(FEMError) as exc_info:
        generate_mesh(6.0, E_REF, I_REF, custom_nodes=[0.0, 3.0, 3.0, 6.0])
    assert exc_info.value.code == "INVALID_GEOMETRY"


def test_contract_error_responses_have_no_partial_results() -> None:
    forbidden = {"model", "units", "reactions", "diagrams", "extrema", "validation", "warnings", "solver"}
    cases = [
        (_make_request("simply_supported", [{"id": "P1", "type": "point_force", "magnitude": {"value": 1000.0, "unit": "N"}, "position": {"value": 3.0, "unit": "m"}}], length=0.0), "INVALID_GEOMETRY"),
        (_make_request("simply_supported", [{"id": "P1", "type": "point_force", "magnitude": {"value": 1000.0, "unit": "N"}, "position": {"value": 3.0, "unit": "m"}}], length=6.0, E=0.0), "INVALID_GEOMETRY"),
        (_make_request("simply_supported", [{"id": "P1", "type": "point_force", "magnitude": {"value": math.nan, "unit": "N"}, "position": {"value": 3.0, "unit": "m"}}], length=6.0), "INVALID_LOAD"),
        (_make_request("simply_supported", [{"id": "P1", "type": "point_force", "magnitude": {"value": 1000.0, "unit": "N"}, "position": {"value": 7.0, "unit": "m"}}], length=6.0), "INVALID_GEOMETRY"),
    ]
    for req, expected_code in cases:
        out = fem_solve(req)
        assert out["status"] == "error"
        assert out["error"]["code"] == expected_code
        assert forbidden.isdisjoint(out)


# ==============================================================================
# D. Numerical coherence and foundational identities
# ==============================================================================

def test_element_stiffness_matrix_properties() -> None:
    """Verify exact dimensions, symmetry, PSD property, and 2 rigid-body zero eigenvalues."""
    L_e = 2.5
    K_e = element_stiffness_matrix(E_REF, I_REF, L_e)
    assert K_e.shape == (4, 4)
    assert np.allclose(K_e, K_e.T, rtol=0.0, atol=1e-12 * np.max(np.abs(K_e)))

    # Rigid body translation [1, 0, 1, 0] and rotation [0, 1, L_e, 1] must give zero nodal force
    rb_trans = np.array([1.0, 0.0, 1.0, 0.0])
    rb_rot = np.array([0.0, 1.0, L_e, 1.0])
    assert np.linalg.norm(K_e @ rb_trans) <= 1e-12 * np.max(np.abs(K_e))
    assert np.linalg.norm(K_e @ rb_rot) <= 1e-12 * np.max(np.abs(K_e))

    eigvals = np.linalg.eigvalsh(K_e)
    assert np.sum(eigvals > 1e-6 * eigvals[-1]) == 2
    assert np.sum(abs(eigvals) <= 1e-12 * eigvals[-1]) == 2


def test_hermite_shape_functions_and_derivatives() -> None:
    """Verify Kronecker boundary properties, partition of unity, and finite-difference derivatives."""
    L_e = 3.0
    assert np.allclose(hermite_shape_functions(0.0, L_e), [1.0, 0.0, 0.0, 0.0])
    assert np.allclose(hermite_shape_functions(1.0, L_e), [0.0, 0.0, 1.0, 0.0])
    assert np.allclose(hermite_shape_first_derivatives(0.0, L_e), [0.0, 1.0, 0.0, 0.0])
    assert np.allclose(hermite_shape_first_derivatives(1.0, L_e), [0.0, 0.0, 0.0, 1.0])

    # Verify N_1(xi) + N_3(xi) == 1 (reproduces constant rigid translation)
    for xi in np.linspace(0.0, 1.0, 11):
        n = hermite_shape_functions(float(xi), L_e)
        assert n[0] + n[2] == pytest.approx(1.0, abs=1e-14)
        # Reproduces linear rigid rotation v(x) = x, theta(x) = 1
        assert np.dot(n, [0.0, 1.0, L_e, 1.0]) == pytest.approx(float(xi) * L_e, abs=1e-14)

    # Check derivatives against central finite differences
    h = 1e-5
    xi = 0.37
    d1_fd = (hermite_shape_functions(xi + h, L_e) - hermite_shape_functions(xi - h, L_e)) / (2.0 * h * L_e)
    d2_fd = (hermite_shape_first_derivatives(xi + h, L_e) - hermite_shape_first_derivatives(xi - h, L_e)) / (2.0 * h * L_e)
    d3_fd = (hermite_shape_second_derivatives(xi + h, L_e) - hermite_shape_second_derivatives(xi - h, L_e)) / (2.0 * h * L_e)
    assert np.allclose(hermite_shape_first_derivatives(xi, L_e), d1_fd, atol=1e-7)
    assert np.allclose(hermite_shape_second_derivatives(xi, L_e), d2_fd, atol=1e-7)
    assert np.allclose(hermite_shape_third_derivatives(xi, L_e), d3_fd, atol=1e-6)


def test_differential_relations_udl_and_combined_loads() -> None:
    """Verify dV/dx = -w, dM/dx = V, and EI * v'' = -M for combined point + partial UDL loads."""
    L = 8.0
    w = 5000.0
    model = BeamModelSpec(
        length=L,
        young_modulus=E_REF,
        inertia=I_REF,
        supports=(SupportSpec("A", 0.0, True, False), SupportSpec("B", L, True, False)),
        point_loads=(PointLoadSpec("P1", 10000.0, 2.5),),
        distributed_loads=(DistributedLoadSpec("W1", w, 3.0, 7.0),),
    )
    sol = solve_beam_model(model, n_elements=20)
    assert all(c["passed"] for c in sol.validation_checks)

    dx = 1e-5
    for x, expected_w in [(1.0, 0.0), (5.0, w), (7.5, 0.0)]:
        s_m = evaluate_at(sol, x - dx, side="right")
        s_0 = evaluate_at(sol, x, side="right")
        s_p = evaluate_at(sol, x + dx, side="right")

        dv_dx = (s_p["shear"] - s_m["shear"]) / (2.0 * dx)
        dm_dx = (s_p["moment"] - s_m["moment"]) / (2.0 * dx)
        d2v_dx2 = (s_p["rotation"] - s_m["rotation"]) / (2.0 * dx)

        assert dv_dx == pytest.approx(-expected_w, abs=1e-3)
        assert dm_dx == pytest.approx(s_0["shear"], rel=1e-6, abs=1e-3)
        assert EI_REF * d2v_dx2 == pytest.approx(-s_0["moment"], rel=1e-5, abs=1e-2)


def test_equivalent_load_vectors_total_force_and_moment() -> None:
    """Consistent equivalent nodal load vectors must preserve total vertical force and moment."""
    L_e = 4.0
    w = 3500.0
    f_udl = equivalent_udl_vector(w, L_e)
    assert f_udl[0] + f_udl[2] == pytest.approx(w * L_e, abs=FORCE_ABS_TOL)
    # Moment about node 1 (CW positive)
    assert f_udl[1] + f_udl[3] + f_udl[2] * L_e == pytest.approx(0.5 * w * L_e * L_e, abs=MOMENT_ABS_TOL)

    P, a = 8000.0, 1.3
    f_pt = equivalent_point_load_vector(P, a, L_e)
    assert f_pt[0] + f_pt[2] == pytest.approx(P, abs=FORCE_ABS_TOL)
    assert f_pt[1] + f_pt[3] + f_pt[2] * L_e == pytest.approx(P * a, abs=MOMENT_ABS_TOL)


def test_upward_negative_load_and_unit_metadata() -> None:
    """Negative (upward) loads reverse signs cleanly and preserve contract unit labels."""
    req = _make_request(
        "simply_supported",
        [{"id": "Pup", "type": "point_force", "magnitude": {"value": -12000.0, "unit": "N"}, "position": {"value": 3.0, "unit": "m"}}],
        length=6.0,
    )
    out = fem_solve(req, n_elements=20)
    assert out["status"] == "ok"
    assert out["validation"]["state"] == "valid"
    assert out["units"] == {
        "length": "m",
        "force": "N",
        "moment": "N.m",
        "distributed_load": "N/m",
        "stress": "Pa",
        "deflection": "m",
        "rotation": "rad",
    }
    assert out["reactions"][0]["value"] == pytest.approx(-6000.0, rel=REL_TOL_STRICT)
    assert out["reactions"][1]["value"] == pytest.approx(-6000.0, rel=REL_TOL_STRICT)
    mid_def = next(p["value"] for p in out["diagrams"]["deflection"] if abs(p["x"]["value"] - 3.0) <= 1e-9)
    assert mid_def == pytest.approx(-0.003375, rel=REL_TOL_STRICT)
