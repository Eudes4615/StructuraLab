"""StructuraLab FastAPI application exposing simulation contract v1.0 and tutor routes."""

from __future__ import annotations

import os
from typing import Any

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.app.services.simulation_service import (
    MalformedJsonError,
    failure_response,
    parse_json_object,
    resolve_simulation_id,
    run_simulation_request,
)
from backend.app.services.tutor_service import (
    handle_contract_tutor_ask,
    handle_lab1_tutor_request,
    is_tutor_configured,
)


def _allowed_origins() -> list[str]:
    raw = os.environ.get(
        "ALLOWED_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173",
    )
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


def create_app() -> FastAPI:
    """Build the StructuraLab FastAPI application with v1.0 and Lab 1 endpoints."""
    app = FastAPI(
        title="StructuraLab API",
        version="1.0.0",
        description="Deterministic Euler-Bernoulli beam simulation API (v1.0) and pedagogical AI Tutor routes.",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=_allowed_origins(),
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "Accept"],
    )

    @app.get("/health")
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/api/health")
    async def api_health() -> dict[str, Any]:
        return {"status": "ok", "tutorConfigured": is_tutor_configured()}

    @app.post("/simulate")
    async def simulate(request: Request) -> JSONResponse:
        raw_bytes = await request.body()
        try:
            body = parse_json_object(raw_bytes)
        except MalformedJsonError:
            return JSONResponse(
                status_code=400,
                content=failure_response(
                    resolve_simulation_id(None),
                    "INVALID_REQUEST",
                    "Corps JSON syntaxiquement invalide.",
                ),
            )
        status_code, payload = run_simulation_request(body)
        return JSONResponse(status_code=status_code, content=payload)

    @app.post("/tutor/ask")
    async def tutor_ask(request: Request) -> JSONResponse:
        raw_bytes = await request.body()
        try:
            body = parse_json_object(raw_bytes)
        except MalformedJsonError:
            return JSONResponse(
                status_code=400,
                content=failure_response(
                    "tutor-request",
                    "INVALID_REQUEST",
                    "Corps JSON syntaxiquement invalide.",
                ),
            )
        status_code, payload = handle_contract_tutor_ask(body)
        return JSONResponse(status_code=status_code, content=payload)

    @app.post("/api/tutor")
    async def lab1_tutor(request: Request) -> JSONResponse:
        raw_bytes = await request.body()
        try:
            body = parse_json_object(raw_bytes)
        except MalformedJsonError:
            return JSONResponse(status_code=400, content={"error": "Malformed JSON payload."})
        status_code, payload = handle_lab1_tutor_request(body)
        return JSONResponse(status_code=status_code, content=payload)

    return app


app = create_app()
