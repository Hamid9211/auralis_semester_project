"""Shared FastAPI dependencies (Dependency Inversion: routers receive what they need)."""

from collections.abc import Iterator

from fastapi import Request
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.core.patient import DEFAULT_PATIENT_ID


def get_settings(request: Request) -> Settings:
    """Settings the app was created with."""
    return request.app.state.settings


def get_db(request: Request) -> Iterator[Session]:
    """Open one Session per request and always close it."""
    session = request.app.state.session_factory()
    try:
        yield session
    finally:
        session.close()


def current_patient_id() -> int:
    """The patient the request acts for (RF-4).

    There is no login (D-12), so this is always the demo patient. Routers depend
    on this function, so tests can override it to act as another patient.
    """
    return DEFAULT_PATIENT_ID
