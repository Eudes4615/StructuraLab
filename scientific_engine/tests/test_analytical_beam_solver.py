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


def test_contract_result_error_has_no_partial_results():
    r = request(length=0.0)
    out = solve(r)
    forbidden = {"model", "units", "reactions", "diagrams", "extrema", "validation", "warnings", "solver"}
    assert out["status"] == "error"
    assert forbidden.isdisjoint(out)
