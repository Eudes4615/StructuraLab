"""FastAPI application shell.

Domain routes are deliberately not registered here. Their implementation is
owned by the endpoint lead and must be coordinated before integration.
"""

from fastapi import FastAPI


def create_app() -> FastAPI:
    """Build the API application shell without domain endpoints."""
    return FastAPI(
        title="StructuraLab API",
        version="0.1.0",
        description="Backend scaffold; domain routes are pending coordinated implementation.",
    )


app = create_app()
