"""Simulation contract orchestration connecting Pydantic v1.0 DTOs and the analytical solver."""

from __future__ import annotations

import json
import uuid
from typing import Any, Mapping

from pydantic import ValidationError

from backend.app.models.simulation import SimulationFailure, SimulationRequest
from scientific_engine.analytical.beam_solver import solve


class MalformedJsonError(Exception):
    """Raised when request body cannot be decoded as valid JSON."""


def resolve_simulation_id(raw: Any) -> str:
    if isinstance(raw, Mapping):
        sim_id = raw.get("simulation_id")
        if isinstance(sim_id, str) and 1 <= len(sim_id) <= 128:
            return sim_id
    return str(uuid.uuid4())


def failure_response(
    simulation_id: str,
    code: str,
    message: str,
    field: str | None = None,
    constraint: str | None = None,
) -> dict[str, Any]:
    details: dict[str, str] = {}
    if field:
        details["field"] = field
    if constraint:
        details["constraint"] = constraint
    error_payload: dict[str, Any] = {"code": code, "message": message}
    if details:
        error_payload["details"] = details
    failure = SimulationFailure.model_validate(
        {
            "schema_version": "1.0",
            "simulation_id": simulation_id,
            "status": "error",
            "error": error_payload,
        }
    )
    return failure.model_dump(mode="json", exclude_none=True)


def parse_json_object(raw_bytes: bytes) -> Any:
    try:
        return json.loads(
            raw_bytes.decode("utf-8"),
            parse_constant=lambda bad: (_ for _ in ()).throw(
                ValueError(f"Non-finite JSON constant {bad!r} is forbidden.")
            ),
        )
    except (UnicodeDecodeError, json.JSONDecodeError, ValueError) as exc:
        raise MalformedJsonError(str(exc)) from exc


def run_simulation_request(raw_body: Any) -> tuple[int, dict[str, Any]]:
    sim_id = resolve_simulation_id(raw_body)
    if not isinstance(raw_body, Mapping):
        return 422, failure_response(sim_id, "INVALID_REQUEST", "SimulationRequest must be a JSON object.")

    try:
        validated = SimulationRequest.model_validate(raw_body)
    except ValidationError as exc:
        first_err = exc.errors()[0] if exc.errors() else {}
        loc_parts = [str(part) for part in first_err.get("loc", ())]
        field = ".".join(loc_parts) if loc_parts else None
        msg = first_err.get("msg", "Invalid simulation request structure.")
        return 422, failure_response(sim_id, "INVALID_REQUEST", msg, field=field)

    payload = validated.model_dump(mode="json", exclude_none=True)
    payload.setdefault("simulation_id", sim_id)
    result = solve(payload)
    return 200, result
