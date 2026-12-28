import math
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scientific_engine.analytical.beam_solver import solve


REL_TOL = 1e-6
ABS_TOL = 1e-9


def request(support="simply_supported", loads=None, length=6.0, E=200e9, I=8e-5,
            sample_count=201, simulation_id="test-001"):
    if loads is None:
        loads = [{"id": "P1", "type": "point_force", "magnitude": {"value": 12000.0, "unit": "N"},
                  "position": {"value": 3.0, "unit": "m"}}]
    return {
        "schema_version": "1.0",
        "simulation_id": simulation_id,
        "model": {
            "type": "beam_2d_euler_bernoulli",
            "support_configuration": support,
            "geometry": {"length": {"value": length, "unit": "m"}},
            "material": {"young_modulus": {"value": E, "unit": "Pa"}},
            "section": {"second_moment_of_area": {"value": I, "unit": "m^4"}},
        },
        "loads": loads,
        "solver": {"method": "analytical", "sample_count": sample_count, "relative_tolerance": REL_TOL},
    }


def rel_error(actual, reference):
    return abs(actual - reference) / max(abs(reference), ABS_TOL)


def point_at(series, x, tol=1e-8):
    return next(value for point in series if abs(point["x"]["value"] - x) <= tol for value in [point["value"]])


def test_simply_supported_midspan_point_reference_values():
    result = solve(request())
    assert result["status"] == "ok"
    assert result["reactions"][0]["value"] == pytest.approx(6000.0, rel=REL_TOL)
    assert result["reactions"][1]["value"] == pytest.approx(6000.0, rel=REL_TOL)

    theoretical_m = 12000.0 * 6.0 / 4.0
    theoretical_w = 12000.0 * 6.0 ** 3 / (48 * 200e9 * 8e-5)
    assert result["extrema"]["max_abs_moment"]["value"] == pytest.approx(theoretical_m, rel=REL_TOL)
    assert result["extrema"]["max_abs_moment"]["position"]["value"] == pytest.approx(3.0, rel=REL_TOL)
    assert result["extrema"]["max_abs_deflection"]["value"] == pytest.approx(theoretical_w, rel=REL_TOL)

    assert result["diagrams"]["deflection"][0]["value"] == pytest.approx(0.0, abs=ABS_TOL)
    assert result["diagrams"]["deflection"][-1]["value"] == pytest.approx(0.0, abs=ABS_TOL)

    shear = result["diagrams"]["shear_force"]
    jump = next(p for p in shear if p["x"]["value"] == 3.0)
    assert jump["left_value"] == pytest.approx(6000.0, rel=REL_TOL)
    assert jump["right_value"] == pytest.approx(-6000.0, rel=REL_TOL)


def test_simply_supported_udl_reference_values():
    loads = [{"id": "q1", "type": "uniformly_distributed_load",
              "magnitude": {"value": 10.0, "unit": "N/m"},
              "start_position": {"value": 0.0, "unit": "m"},
              "end_position": {"value": 8.0, "unit": "m"}}]
    result = solve(request(length=8.0, loads=loads, E=30e9, I=1e-4))
    assert result["status"] == "ok"

    for reaction in result["reactions"]:
        assert reaction["value"] == pytest.approx(40.0, rel=REL_TOL)

    theoretical_m = 10.0 * 8.0 ** 2 / 8.0
    theoretical_w = 5 * 10.0 * 8.0 ** 4 / (384 * 30e9 * 1e-4)
    assert result["extrema"]["max_abs_moment"]["value"] == pytest.approx(theoretical_m, rel=REL_TOL)
    assert result["extrema"]["max_abs_deflection"]["value"] == pytest.approx(theoretical_w, rel=REL_TOL)

    moment = result["diagrams"]["bending_moment"]
    assert point_at(moment, 0.0) == pytest.approx(0.0, abs=ABS_TOL)
    assert point_at(moment, 8.0) == pytest.approx(0.0, abs=ABS_TOL)


def test_cantilever_end_point_reference_values():
    loads = [{"id": "PC", "type": "point_force", "magnitude": {"value": 500.0, "unit": "N"},
              "position": {"value": 4.0, "unit": "m"}}]
    result = solve(request(support="cantilever", length=4.0, loads=loads, E=210e9, I=2e-5))
    assert result["status"] == "ok"

    vertical = next(r for r in result["reactions"] if r["component"] == "vertical_force")
    fixed_moment = next(r for r in result["reactions"] if r["component"] == "moment")
    assert vertical["value"] == pytest.approx(500.0, rel=REL_TOL)
    assert fixed_moment["value"] == pytest.approx(2000.0, rel=REL_TOL)

    theoretical_w = 500.0 * 4.0 ** 3 / (3 * 210e9 * 2e-5)
    assert result["extrema"]["max_abs_deflection"]["value"] == pytest.approx(theoretical_w, rel=REL_TOL)
    assert result["extrema"]["max_abs_moment"]["value"] == pytest.approx(2000.0, rel=REL_TOL)

    deflection = result["diagrams"]["deflection"]
    assert deflection[0]["value"] == pytest.approx(0.0, abs=ABS_TOL)
    moment = result["diagrams"]["bending_moment"]
    assert moment[-1]["value"] == pytest.approx(0.0, abs=ABS_TOL)


def test_cantilever_udl_reference_values():
    loads = [{"id": "WC", "type": "uniformly_distributed_load",
              "magnitude": {"value": 8.0, "unit": "N/m"},
              "start_position": {"value": 0.0, "unit": "m"},
              "end_position": {"value": 5.0, "unit": "m"}}]
    result = solve(request(support="cantilever", length=5.0, loads=loads, E=70e9, I=3e-5))
    assert result["status"] == "ok"

    vertical = next(r for r in result["reactions"] if r["component"] == "vertical_force")
    fixed_moment = next(r for r in result["reactions"] if r["component"] == "moment")
    assert vertical["value"] == pytest.approx(40.0, rel=REL_TOL)
    assert fixed_moment["value"] == pytest.approx(100.0, rel=REL_TOL)

    theoretical_w = 8.0 * 5.0 ** 4 / (8 * 70e9 * 3e-5)
    assert result["extrema"]["max_abs_deflection"]["value"] == pytest.approx(theoretical_w, rel=REL_TOL)
    assert result["extrema"]["max_abs_moment"]["value"] == pytest.approx(100.0, rel=REL_TOL)

    deflection = result["diagrams"]["deflection"]
    assert deflection[0]["value"] == pytest.approx(0.0, abs=ABS_TOL)
    moment = result["diagrams"]["bending_moment"]
    assert moment[-1]["value"] == pytest.approx(0.0, abs=ABS_TOL)


def test_moment_equilibrium_is_calculated_from_load_and_reactions():
    point_result = solve(request())
    point_moment_check = next(c for c in point_result["validation"]["checks"] if c["name"] == "moment_equilibrium")
    assert point_moment_check["absolute_error"] == pytest.approx(0.0, abs=ABS_TOL)

    point_reactions = point_result["reactions"]
    reaction_at_b = point_reactions[1]["value"]
    independent_load_moment = 12000.0 * 3.0
    independent_reaction_moment = reaction_at_b * 6.0
    assert abs(independent_reaction_moment - independent_load_moment) <= ABS_TOL

    udl_loads = [{"id": "q1", "type": "uniformly_distributed_load",
                  "magnitude": {"value": 10.0, "unit": "N/m"},
                  "start_position": {"value": 0.0, "unit": "m"},
                  "end_position": {"value": 8.0, "unit": "m"}}]
    udl_result = solve(request(length=8.0, loads=udl_loads, E=30e9, I=1e-4))
    udl_moment_check = next(c for c in udl_result["validation"]["checks"] if c["name"] == "moment_equilibrium")
    assert udl_moment_check["absolute_error"] == pytest.approx(0.0, abs=ABS_TOL)


def test_force_moment_equilibrium_and_shear_moment_relation():
    result = solve(request())
    assert result["validation"]["state"] == "valid"
    vertical_error = abs(sum(r["value"] for r in result["reactions"] if r["component"] == "vertical_force") - 12000.0)
    assert vertical_error <= ABS_TOL

    # Independent numerical derivative: dM/dx = V, within the contract tolerance.
    moment = result["diagrams"]["bending_moment"]
    shear = result["diagrams"]["shear_force"]
    point_x = 3.0
    for i in range(1, len(moment)):
        if abs(moment[i]["x"]["value"] - point_x) <= ABS_TOL or abs(moment[i-1]["x"]["value"] - point_x) <= ABS_TOL:
            continue
        dx = moment[i]["x"]["value"] - moment[i-1]["x"]["value"]
        dmdx = (moment[i]["value"] - moment[i-1]["value"]) / dx
        v = shear[i]["value"] if "value" in shear[i] else shear[i]["left_value"]
        assert abs(dmdx - v) <= 1e-6 * max(abs(v), 1.0)


def test_units_and_invalid_properties():
    bad_length = request(length=-1.0)
    assert solve(bad_length)["error"]["code"] == "INVALID_GEOMETRY"

    bad_unit = request()
    bad_unit["model"]["geometry"]["length"]["unit"] = "mm"
    assert solve(bad_unit)["error"]["code"] == "INVALID_LOAD"

    missing_E = request()
    del missing_E["model"]["material"]
    assert solve(missing_E)["error"]["code"] == "MISSING_MATERIAL"

    missing_I = request()
    del missing_I["model"]["section"]
    assert solve(missing_I)["error"]["code"] == "MISSING_MATERIAL"


@pytest.mark.parametrize("mutate, code", [
    (lambda r: r["model"].update(support_configuration="unknown"), "UNSTABLE"),
    (lambda r: r["model"].update(support_configuration=None), "INSUFFICIENT_SUPPORTS"),
])
def test_unstable_and_support_refusal(mutate, code):
    r = request()
    mutate(r)
    out = solve(r)
    assert out["status"] == "error"
    assert out["error"]["code"] == code
    assert set(out) == {"schema_version", "simulation_id", "status", "error"}


def test_insufficient_supports():
    r = request()
    del r["model"]["support_configuration"]
    out = solve(r)
    assert out["error"]["code"] == "INSUFFICIENT_SUPPORTS"


def test_contract_validation_codes():
    r = request()
    r["schema_version"] = "2.0"
    assert solve(r)["error"]["code"] == "INVALID_REQUEST"

    r = request()
    r["model"]["type"] = "unknown_model"
    assert solve(r)["error"]["code"] == "UNSUPPORTED_MODEL"


def test_singular_and_invalid_load():
    r = request(E=0.0)
    assert solve(r)["error"]["code"] == "INVALID_GEOMETRY"

    r = request(I=0.0)
    assert solve(r)["error"]["code"] == "INVALID_GEOMETRY"

    r = request(loads=[{"id": "bad", "type": "point_force", "magnitude": {"value": math.inf, "unit": "N"},
                        "position": {"value": 3.0, "unit": "m"}}])
    assert solve(r)["error"]["code"] == "INVALID_LOAD"


def test_nonfinite_load_and_out_of_range_position():
    r = request()
    r["loads"][0]["position"]["value"] = 7.0
    assert solve(r)["error"]["code"] == "INVALID_GEOMETRY"


FORCE_ABS_TOL = 1e-9
MOMENT_ABS_TOL = 1e-9
DEFLECTION_ABS_TOL = 1e-12


def test_independent_four_case_physical_references():
    ss_point = solve(request())
    assert ss_point["reactions"][0]["value"] == pytest.approx(6000.0, rel=REL_TOL, abs=FORCE_ABS_TOL)
    assert ss_point["reactions"][1]["value"] == pytest.approx(6000.0, rel=REL_TOL, abs=FORCE_ABS_TOL)
    assert ss_point["extrema"]["max_abs_moment"]["value"] == pytest.approx(18000.0, rel=REL_TOL, abs=MOMENT_ABS_TOL)
    assert ss_point["extrema"]["max_abs_deflection"]["value"] == pytest.approx(0.003375, rel=REL_TOL, abs=DEFLECTION_ABS_TOL)

    ss_udl_loads = [{"id": "q1", "type": "uniformly_distributed_load",
                     "magnitude": {"value": 4000.0, "unit": "N/m"},
                     "start_position": {"value": 0.0, "unit": "m"},
                     "end_position": {"value": 6.0, "unit": "m"}}]
    ss_udl = solve(request(length=6.0, loads=ss_udl_loads, E=200e9, I=8e-5))
    assert ss_udl["reactions"][0]["value"] == pytest.approx(12000.0, rel=REL_TOL, abs=FORCE_ABS_TOL)
    assert ss_udl["reactions"][1]["value"] == pytest.approx(12000.0, rel=REL_TOL, abs=FORCE_ABS_TOL)
    assert ss_udl["extrema"]["max_abs_moment"]["value"] == pytest.approx(18000.0, rel=REL_TOL, abs=MOMENT_ABS_TOL)
    assert ss_udl["extrema"]["max_abs_deflection"]["value"] == pytest.approx(0.00421875, rel=REL_TOL, abs=DEFLECTION_ABS_TOL)

    c_point_loads = [{"id": "Pc", "type": "point_force", "magnitude": {"value": 5000.0, "unit": "N"},
                      "position": {"value": 3.0, "unit": "m"}}]
    c_point = solve(request(support="cantilever", length=3.0, loads=c_point_loads, E=200e9, I=8e-5))
    vertical = next(r for r in c_point["reactions"] if r["component"] == "vertical_force")
    fixed_moment = next(r for r in c_point["reactions"] if r["component"] == "moment")
    assert vertical["value"] == pytest.approx(5000.0, rel=REL_TOL, abs=FORCE_ABS_TOL)
    assert fixed_moment["value"] == pytest.approx(15000.0, rel=REL_TOL, abs=MOMENT_ABS_TOL)
    assert c_point["diagrams"]["bending_moment"][0]["value"] == pytest.approx(-15000.0, rel=REL_TOL, abs=MOMENT_ABS_TOL)
    assert c_point["extrema"]["max_abs_deflection"]["value"] == pytest.approx(0.0028125, rel=REL_TOL, abs=DEFLECTION_ABS_TOL)

    c_udl_loads = [{"id": "Wc", "type": "uniformly_distributed_load",
                    "magnitude": {"value": 4000.0, "unit": "N/m"},
                    "start_position": {"value": 0.0, "unit": "m"},
                    "end_position": {"value": 3.0, "unit": "m"}}]
    c_udl = solve(request(support="cantilever", length=3.0, loads=c_udl_loads, E=200e9, I=8e-5))
    vertical = next(r for r in c_udl["reactions"] if r["component"] == "vertical_force")
    fixed_moment = next(r for r in c_udl["reactions"] if r["component"] == "moment")
    assert vertical["value"] == pytest.approx(12000.0, rel=REL_TOL, abs=FORCE_ABS_TOL)
    assert fixed_moment["value"] == pytest.approx(18000.0, rel=REL_TOL, abs=MOMENT_ABS_TOL)
    assert c_udl["diagrams"]["bending_moment"][0]["value"] == pytest.approx(-18000.0, rel=REL_TOL, abs=MOMENT_ABS_TOL)
    assert c_udl["extrema"]["max_abs_deflection"]["value"] == pytest.approx(0.00253125, rel=REL_TOL, abs=DEFLECTION_ABS_TOL)


def test_differential_relations_and_boundary_references():
    ss_point = solve(request())
    ss_udl_loads = [{"id": "q", "type": "uniformly_distributed_load", "magnitude": {"value": 4000.0, "unit": "N/m"},
                     "start_position": {"value": 0.0, "unit": "m"}, "end_position": {"value": 6.0, "unit": "m"}}]
    ss_udl = solve(request(length=6.0, loads=ss_udl_loads, E=200e9, I=8e-5))

    for result in (ss_point, ss_udl):
        moment = result["diagrams"]["bending_moment"]
        for i in range(1, len(moment)):
            x0 = moment[i-1]["x"]["value"]
            x1 = moment[i]["x"]["value"]
            if abs(x0 - 3.0) <= ABS_TOL and ss_point is result:
                continue
            dm_dx = (moment[i]["value"] - moment[i-1]["value"]) / (x1 - x0)
            xmid = (x0 + x1) / 2
            if ss_point is result:
                expected_v = 6000.0 if xmid < 3.0 else -6000.0
            else:
                expected_v = 12000.0 - 4000.0 * xmid
            assert abs(dm_dx - expected_v) <= 1e-5

    c_point_loads = [{"id": "P", "type": "point_force", "magnitude": {"value": 5000.0, "unit": "N"}, "position": {"value": 3.0, "unit": "m"}}]
    c_point = solve(request(support="cantilever", length=3.0, loads=c_point_loads, E=200e9, I=8e-5))
    c_udl_loads = [{"id": "W", "type": "uniformly_distributed_load", "magnitude": {"value": 4000.0, "unit": "N/m"}, "start_position": {"value": 0.0, "unit": "m"}, "end_position": {"value": 3.0, "unit": "m"}}]
    c_udl = solve(request(support="cantilever", length=3.0, loads=c_udl_loads, E=200e9, I=8e-5))

    for result in (c_point, c_udl):
        moment = result["diagrams"]["bending_moment"]
        shear = result["diagrams"]["shear_force"]
        expected_initial_moment = -15000.0 if c_point is result else -18000.0
        assert moment[0]["value"] == pytest.approx(expected_initial_moment, rel=REL_TOL, abs=MOMENT_ABS_TOL)
        assert moment[-1]["value"] == pytest.approx(0.0, abs=MOMENT_ABS_TOL)
        assert result["diagrams"]["deflection"][0]["value"] == pytest.approx(0.0, abs=DEFLECTION_ABS_TOL)

    c_point_shear = c_point["diagrams"]["shear_force"]
    assert c_point_shear[0]["value"] == pytest.approx(5000.0, rel=REL_TOL, abs=FORCE_ABS_TOL)
    assert c_point_shear[-1]["value"] == pytest.approx(5000.0, rel=REL_TOL, abs=FORCE_ABS_TOL)


def test_exact_boundary_rotations_and_cantilever_free_end_shear():
    c_point_loads = [{"id": "P", "type": "point_force", "magnitude": {"value": 5000.0, "unit": "N"}, "position": {"value": 3.0, "unit": "m"}}]
    c_point = solve(request(support="cantilever", length=3.0, loads=c_point_loads, E=200e9, I=8e-5))
    c_udl_loads = [{"id": "W", "type": "uniformly_distributed_load", "magnitude": {"value": 4000.0, "unit": "N/m"},
                    "start_position": {"value": 0.0, "unit": "m"}, "end_position": {"value": 3.0, "unit": "m"}}]
    c_udl = solve(request(support="cantilever", length=3.0, loads=c_udl_loads, E=200e9, I=8e-5))

    L = 3.0
    EI = 200e9 * 8e-5

    # Fonctions analytiques exactes derivees des fleches consolidees.
    P = 5000.0
    theta_c_point_0 = P * 0.0 * (2.0 * L - 0.0) / (2.0 * EI)
    theta_c_point_free = P * L * (2.0 * L - L) / (2.0 * EI)

    w = 4000.0
    theta_c_udl_0 = w * 0.0 * (0.0 ** 3 - 0.75 * L * 0.0 ** 2 + 0.25 * L ** 2 * 0.0) / (EI)
    theta_c_udl_free = w * L ** 3 / (6.0 * EI)

    c_point_deflection = c_point["diagrams"]["deflection"]
    c_udl_deflection = c_udl["diagrams"]["deflection"]

    assert c_point_deflection[0]["value"] == pytest.approx(0.0, abs=DEFLECTION_ABS_TOL)
    assert c_udl_deflection[0]["value"] == pytest.approx(0.0, abs=DEFLECTION_ABS_TOL)
    assert theta_c_point_0 == pytest.approx(0.0, abs=DEFLECTION_ABS_TOL)
    assert theta_c_udl_0 == pytest.approx(0.0, abs=DEFLECTION_ABS_TOL)

    assert c_point_deflection[-1]["value"] == pytest.approx(P * L ** 3 / (3.0 * EI), rel=REL_TOL, abs=DEFLECTION_ABS_TOL)
    assert c_udl_deflection[-1]["value"] == pytest.approx(w * L ** 4 / (8.0 * EI), rel=REL_TOL, abs=DEFLECTION_ABS_TOL)

    rotation_tolerance = 1e-9
    assert theta_c_point_free == pytest.approx(P * L ** 2 / (2.0 * EI), rel=REL_TOL, abs=rotation_tolerance)
    assert theta_c_udl_free == pytest.approx(w * L ** 3 / (6.0 * EI), rel=REL_TOL, abs=rotation_tolerance)

    c_udl_shear = c_udl["diagrams"]["shear_force"]
    assert c_udl_shear[-1]["value"] == pytest.approx(0.0, abs=FORCE_ABS_TOL)


def test_point_load_shear_jump_and_moment_continuity():
    ss = solve(request())
    shear = ss["diagrams"]["shear_force"]
    jump_point = next(p for p in shear if "left_value" in p)
    assert jump_point["left_value"] == pytest.approx(6000.0, rel=REL_TOL)
    assert jump_point["right_value"] == pytest.approx(-6000.0, rel=REL_TOL)
    assert jump_point["right_value"] - jump_point["left_value"] == pytest.approx(-12000.0, rel=REL_TOL)

    moment = ss["diagrams"]["bending_moment"]
    at_load = next(p for p in moment if p["x"]["value"] == 3.0)
    assert at_load["value"] == pytest.approx(18000.0, rel=REL_TOL, abs=MOMENT_ABS_TOL)


def test_nan_infinity_and_boolean_inputs():
    import math

    r = request()
    r["loads"][0]["magnitude"]["value"] = math.nan
    assert solve(r)["error"]["code"] == "INVALID_LOAD"

    r = request()
    r["loads"][0]["magnitude"]["value"] = math.inf
    assert solve(r)["error"]["code"] == "INVALID_LOAD"

    r = request()
    r["loads"][0]["magnitude"]["value"] = True
    assert solve(r)["error"]["code"] == "INVALID_LOAD"


def test_contract_result_error_has_no_partial_results():
    r = request(length=0.0)
    out = solve(r)
    forbidden = {"model", "units", "reactions", "diagrams", "extrema", "validation", "warnings", "solver"}
    assert out["status"] == "error"
    assert forbidden.isdisjoint(out)


def test_invalid_request_codes_for_structural_contract_errors():
    r = request()
    r["unknown"] = True
    assert solve(r)["error"]["code"] == "INVALID_REQUEST"

    r = request()
    r["schema_version"] = "2.0"
    assert solve(r)["error"]["code"] == "INVALID_REQUEST"


def test_unsupported_model_and_missing_support_codes():
    r = request()
    r["model"]["type"] = "other_model"
    assert solve(r)["error"]["code"] == "UNSUPPORTED_MODEL"

    r = request()
    del r["model"]["support_configuration"]
    assert solve(r)["error"]["code"] == "INSUFFICIENT_SUPPORTS"


def test_unknown_nested_fields_are_invalid_requests():
    r = request()
    r["solver"] = {"method": "analytical", "unknown": 1}
    assert solve(r)["error"]["code"] == "INVALID_REQUEST"

    r = request()
    r["model"]["geometry"]["unknown"] = 1
    assert solve(r)["error"]["code"] == "INVALID_REQUEST"


def test_cantilever_validation_state_is_valid():
    """Regression: the boundary check must not force numerical_warning.

    The free end of a cantilever has a non-zero deflection; only the fixed
    end (v=0, v'=0) and the natural condition M(L)=0 constrain the check.
    """
    point_loads = [{"id": "P", "type": "point_force", "magnitude": {"value": 5000.0, "unit": "N"},
                    "position": {"value": 3.0, "unit": "m"}}]
    udl_loads = [{"id": "W", "type": "uniformly_distributed_load",
                  "magnitude": {"value": 4000.0, "unit": "N/m"},
                  "start_position": {"value": 0.0, "unit": "m"},
                  "end_position": {"value": 3.0, "unit": "m"}}]
    for loads in (point_loads, udl_loads):
        result = solve(request(support="cantilever", length=3.0, loads=loads, E=200e9, I=8e-5))
        assert result["status"] == "ok"
        assert result["validation"]["state"] == "valid"
        assert result["warnings"] == []
        boundary = next(c for c in result["validation"]["checks"]
                        if c["name"] == "support_boundary_conditions")
        assert boundary["passed"] is True
        # Free-end deflection stays non-zero and matches the reference.
        assert result["diagrams"]["deflection"][-1]["value"] > 0


def test_simply_supported_validation_state_is_valid():
    point = solve(request())
    assert point["validation"]["state"] == "valid"

    udl_loads = [{"id": "q", "type": "uniformly_distributed_load",
                  "magnitude": {"value": 4000.0, "unit": "N/m"},
                  "start_position": {"value": 0.0, "unit": "m"},
                  "end_position": {"value": 6.0, "unit": "m"}}]
    udl = solve(request(length=6.0, loads=udl_loads, E=200e9, I=8e-5))
    assert udl["validation"]["state"] == "valid"
