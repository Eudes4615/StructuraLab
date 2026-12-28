from __future__ import annotations

from copy import deepcopy

import pytest
from fastapi.testclient import TestClient

from backend.app.main import app

client = TestClient(app)


def _valid_request() -> dict:
    return {
        "schema_version": "1.0",
        "simulation_id": "http-test-001",
        "model": {
            "type": "beam_2d_euler_bernoulli",
            "support_configuration": "simply_supported",
            "geometry": {"length": {"value": 6.0, "unit": "m"}},
            "material": {"young_modulus": {"value": 200e9, "unit": "Pa"}},
            "section": {"second_moment_of_area": {"value": 8e-5, "unit": "m^4"}},
        },
        "loads": [
            {
                "id": "P1",
                "type": "point_force",
                "magnitude": {"value": 12000.0, "unit": "N"},
                "position": {"value": 3.0, "unit": "m"},
            }
        ],
        "solver": {"method": "analytical", "sample_count": 5, "relative_tolerance": 1e-6},
    }


def test_health_endpoints() -> None:
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}

    api_resp = client.get("/api/health")
    assert api_resp.status_code == 200
    assert api_resp.json()["status"] == "ok"


def test_simulate_success_ss01() -> None:
    resp = client.post("/simulate", json=_valid_request())
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["simulation_id"] == "http-test-001"
    assert data["reactions"][0]["value"] == pytest.approx(6000.0)
    assert data["extrema"]["max_abs_moment"]["value"] == pytest.approx(18000.0)
    assert data["extrema"]["max_abs_deflection"]["value"] == pytest.approx(0.003375)


def test_simulate_malformed_json_returns_400() -> None:
    resp = client.post("/simulate", content="{bad json", headers={"Content-Type": "application/json"})
    assert resp.status_code == 400
    data = resp.json()
    assert data["status"] == "error"
    assert data["error"]["code"] == "INVALID_REQUEST"


def test_simulate_structural_error_returns_422_contract_envelope() -> None:
    bad = _valid_request()
    bad["unexpected"] = True
    resp = client.post("/simulate", json=bad)
    assert resp.status_code == 422
    data = resp.json()
    assert data["status"] == "error"
    assert data["simulation_id"] == "http-test-001"
    assert data["error"]["code"] == "INVALID_REQUEST"


def test_simulate_business_errors_return_200_without_partial_results() -> None:
    bad_geo = _valid_request()
    bad_geo["model"]["geometry"]["length"]["value"] = -2.0
    resp_geo = client.post("/simulate", json=bad_geo)
    assert resp_geo.status_code == 200
    assert resp_geo.json()["status"] == "error"
    assert resp_geo.json()["error"]["code"] == "INVALID_GEOMETRY"

    missing_e = deepcopy(_valid_request())
    del missing_e["model"]["material"]["young_modulus"]
    resp_mat = client.post("/simulate", json=missing_e)
    assert resp_mat.status_code == 200
    assert resp_mat.json()["error"]["code"] == "MISSING_MATERIAL"

    unsupported = _valid_request()
    unsupported["model"]["type"] = "truss_2d"
    resp_unsup = client.post("/simulate", json=unsupported)
    assert resp_unsup.status_code == 200
    assert resp_unsup.json()["error"]["code"] == "UNSUPPORTED_MODEL"


def test_tutor_ask_validation_and_unavailable_503(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    sim_ok = client.post("/simulate", json=_valid_request()).json()

    too_long = client.post("/tutor/ask", json={"question": "x" * 2001, "result": sim_ok})
    assert too_long.status_code == 422
    assert too_long.json()["error"]["code"] == "INVALID_REQUEST"

    unconfigured = client.post("/tutor/ask", json={"question": "Explique Mmax", "result": sim_ok})
    assert unconfigured.status_code == 503

    lab1_empty = client.post("/api/tutor", json={"question": "   "})
    assert lab1_empty.status_code == 400

    lab1_unconfigured = client.post("/api/tutor", json={"question": "Check yield stress"})
    assert lab1_unconfigured.status_code == 503
