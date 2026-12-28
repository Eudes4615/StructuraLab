"""P4-A2 optional exercise: every documented expected value must match the solver.

The exercise document is docs/pedagogy/p4-a2-optional-exercise.md. If a
documented value drifts from the analytical engine output, this test fails.
"""

import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scientific_engine.analytical.beam_solver import solve  # noqa: E402

REL_TOL = 1e-6
E = 200e9
I = 8e-5


def _request(support, load, length):
    return {
        "schema_version": "1.0",
        "simulation_id": "p4-a2",
        "model": {
            "type": "beam_2d_euler_bernoulli",
            "support_configuration": support,
            "geometry": {"length": {"value": length, "unit": "m"}},
            "material": {"young_modulus": {"value": E, "unit": "Pa"}},
            "section": {"second_moment_of_area": {"value": I, "unit": "m^4"}},
        },
        "loads": [load],
        "solver": {"method": "analytical", "sample_count": 201, "relative_tolerance": REL_TOL},
    }


def _point(magnitude, position):
    return {"id": "P", "type": "point_force",
            "magnitude": {"value": magnitude, "unit": "N"},
            "position": {"value": position, "unit": "m"}}


def _udl(magnitude, length):
    return {"id": "W", "type": "uniformly_distributed_load",
            "magnitude": {"value": magnitude, "unit": "N/m"},
            "start_position": {"value": 0.0, "unit": "m"},
            "end_position": {"value": length, "unit": "m"}}


def _reactions(result):
    vertical = [r["value"] for r in result["reactions"] if r["component"] == "vertical_force"]
    moments = [r["value"] for r in result["reactions"] if r["component"] == "moment"]
    return vertical, moments


def test_p4_a2_ss01_expected_values():
    result = solve(_request("simply_supported", _point(12000.0, 3.0), 6.0))
    assert result["validation"]["state"] == "valid"
    vertical, _ = _reactions(result)
    assert vertical == pytest.approx([6000.0, 6000.0], rel=REL_TOL)
    assert result["extrema"]["max_abs_moment"]["value"] == pytest.approx(18000.0, rel=REL_TOL)
    assert result["extrema"]["max_abs_moment"]["position"]["value"] == pytest.approx(3.0, rel=REL_TOL)
    assert result["extrema"]["max_abs_deflection"]["value"] == pytest.approx(0.003375, rel=REL_TOL)
    assert result["extrema"]["max_abs_deflection"]["position"]["value"] == pytest.approx(3.0, rel=REL_TOL)
    deflection = result["diagrams"]["deflection"]
    assert deflection[0]["value"] == pytest.approx(0.0, abs=1e-12)
    assert deflection[-1]["value"] == pytest.approx(0.0, abs=1e-12)


def test_p4_a2_ss02_expected_values():
    result = solve(_request("simply_supported", _udl(4000.0, 6.0), 6.0))
    assert result["validation"]["state"] == "valid"
    vertical, _ = _reactions(result)
    assert vertical == pytest.approx([12000.0, 12000.0], rel=REL_TOL)
    assert result["extrema"]["max_abs_moment"]["value"] == pytest.approx(18000.0, rel=REL_TOL)
    assert result["extrema"]["max_abs_deflection"]["value"] == pytest.approx(0.00421875, rel=REL_TOL)
    moment = result["diagrams"]["bending_moment"]
    assert moment[0]["value"] == pytest.approx(0.0, abs=1e-9)
    assert moment[-1]["value"] == pytest.approx(0.0, abs=1e-9)


def test_p4_a2_c01_expected_values():
    result = solve(_request("cantilever", _point(5000.0, 3.0), 3.0))
    assert result["validation"]["state"] == "valid"
    vertical, moments = _reactions(result)
    assert vertical == pytest.approx([5000.0], rel=REL_TOL)
    assert moments == pytest.approx([15000.0], rel=REL_TOL)
    assert result["extrema"]["max_abs_moment"]["value"] == pytest.approx(15000.0, rel=REL_TOL)
    assert result["extrema"]["max_abs_moment"]["position"]["value"] == pytest.approx(0.0, abs=1e-12)
    assert result["extrema"]["max_abs_deflection"]["value"] == pytest.approx(0.0028125, rel=REL_TOL)
    assert result["extrema"]["max_abs_deflection"]["position"]["value"] == pytest.approx(3.0, rel=REL_TOL)
    # Key teaching point: the free-end deflection is maximal, not zero.
    assert result["diagrams"]["deflection"][-1]["value"] > 0
    assert result["diagrams"]["shear_force"][-1]["value"] == pytest.approx(5000.0, rel=REL_TOL)


def test_p4_a2_c02_expected_values():
    result = solve(_request("cantilever", _udl(4000.0, 3.0), 3.0))
    assert result["validation"]["state"] == "valid"
    vertical, moments = _reactions(result)
    assert vertical == pytest.approx([12000.0], rel=REL_TOL)
    assert moments == pytest.approx([18000.0], rel=REL_TOL)
    assert result["extrema"]["max_abs_moment"]["value"] == pytest.approx(18000.0, rel=REL_TOL)
    assert result["extrema"]["max_abs_deflection"]["value"] == pytest.approx(0.00253125, rel=REL_TOL)
    assert result["diagrams"]["shear_force"][-1]["value"] == pytest.approx(0.0, abs=1e-9)
    assert result["diagrams"]["bending_moment"][-1]["value"] == pytest.approx(0.0, abs=1e-9)
