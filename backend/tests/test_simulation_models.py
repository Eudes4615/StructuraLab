from __future__ import annotations

from copy import deepcopy

import pytest
from pydantic import TypeAdapter, ValidationError

from backend.app.models.simulation import (
    SimulationFailure,
    SimulationRequest,
    SimulationResult,
    SimulationSuccess,
)
from scientific_engine.analytical.beam_solver import solve


@pytest.fixture
def valid_request() -> dict:
    return {
        "schema_version": "1.0",
        "simulation_id": "model-test-001",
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
        "solver": {"method": "analytical", "sample_count": 11, "relative_tolerance": 1e-6},
    }


def test_simulation_request_parses_v1_shape(valid_request: dict) -> None:
    request = SimulationRequest.model_validate(valid_request)

    assert request.schema_version == "1.0"
    assert request.model.support_configuration == "simply_supported"
    assert request.loads[0].type == "point_force"


def test_request_allows_omission_of_optional_nonnullable_fields(valid_request: dict) -> None:
    valid_request.pop("simulation_id")
    valid_request["model"]["material"].pop("young_modulus")
    request = SimulationRequest.model_validate(valid_request)

    assert request.simulation_id is None
    assert request.model.material.young_modulus is None
    assert request.metadata is None


def test_simulation_request_rejects_unknown_fields(valid_request: dict) -> None:
    valid_request["unexpected"] = True

    with pytest.raises(ValidationError):
        SimulationRequest.model_validate(valid_request)


def test_simulation_request_rejects_noncanonical_support(valid_request: dict) -> None:
    valid_request["model"]["support_configuration"] = "pin"

    with pytest.raises(ValidationError):
        SimulationRequest.model_validate(valid_request)


def test_simulation_request_rejects_wrong_unit(valid_request: dict) -> None:
    valid_request["model"]["geometry"]["length"]["unit"] = "mm"

    with pytest.raises(ValidationError):
        SimulationRequest.model_validate(valid_request)


def test_load_union_rejects_fields_from_other_load_kind(valid_request: dict) -> None:
    valid_request["loads"][0]["start_position"] = {"value": 0.0, "unit": "m"}

    with pytest.raises(ValidationError):
        SimulationRequest.model_validate(valid_request)


@pytest.mark.parametrize(
    "path",
    [
        ("simulation_id",),
        ("model", "material", "young_modulus"),
        ("metadata",),
        ("metadata", "source"),
        ("metadata", "client_version"),
    ],
)
def test_request_rejects_explicit_null_for_optional_nonnullable_fields(valid_request: dict, path: tuple[str, ...]) -> None:
    payload = deepcopy(valid_request)
    parent = payload
    for key in path[:-1]:
        parent = parent.setdefault(key, {})
    parent[path[-1]] = None

    with pytest.raises(ValidationError):
        SimulationRequest.model_validate(payload)


@pytest.mark.parametrize("field", ["relative_error", "absolute_error", "tolerance", "message"])
def test_validation_check_rejects_explicit_null_for_optional_nonnullable_fields(valid_request: dict, field: str) -> None:
    request = SimulationRequest.model_validate(valid_request)
    result = solve(request.model_dump(mode="json", exclude_none=True))
    result["validation"]["checks"][0][field] = None

    with pytest.raises(ValidationError):
        TypeAdapter(SimulationResult).validate_python(result)


@pytest.mark.parametrize("field", ["field", "constraint"])
def test_error_details_rejects_explicit_null_for_optional_nonnullable_fields(field: str) -> None:
    result = {
        "schema_version": "1.0",
        "simulation_id": "bad-model-001",
        "status": "error",
        "error": {"code": "UNSUPPORTED_MODEL", "message": "Unsupported model.", "details": {field: None}},
    }

    with pytest.raises(ValidationError):
        TypeAdapter(SimulationResult).validate_python(result)


def test_error_result_rejects_explicit_null_details() -> None:
    result = {
        "schema_version": "1.0",
        "simulation_id": "bad-model-001",
        "status": "error",
        "error": {"code": "UNSUPPORTED_MODEL", "message": "Unsupported model.", "details": None},
    }

    with pytest.raises(ValidationError):
        TypeAdapter(SimulationResult).validate_python(result)


def test_actual_solver_success_result_matches_pydantic_result(valid_request: dict) -> None:
    request = SimulationRequest.model_validate(valid_request)
    result = solve(request.model_dump(mode="json", exclude_none=True))
    parsed = TypeAdapter(SimulationResult).validate_python(result)

    assert isinstance(parsed, SimulationSuccess)
    assert parsed.status == "ok"
    assert parsed.diagrams.shear_force


def test_error_result_matches_pydantic_result() -> None:
    result = {
        "schema_version": "1.0",
        "simulation_id": "bad-model-001",
        "status": "error",
        "error": {
            "code": "UNSUPPORTED_MODEL",
            "message": "Model type is not supported.",
            "details": {"field": "model.type", "constraint": "supported model required"},
        },
    }
    parsed = TypeAdapter(SimulationResult).validate_python(result)

    assert isinstance(parsed, SimulationFailure)
    assert parsed.error.code == "UNSUPPORTED_MODEL"


def test_error_result_allows_omission_of_optional_details() -> None:
    result = {
        "schema_version": "1.0",
        "simulation_id": "bad-model-001",
        "status": "error",
        "error": {"code": "UNSUPPORTED_MODEL", "message": "Model type is not supported."},
    }
    parsed = TypeAdapter(SimulationResult).validate_python(result)

    assert isinstance(parsed, SimulationFailure)
    assert parsed.error.details is None
