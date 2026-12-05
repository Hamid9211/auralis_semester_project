"""HTTP endpoints of module M1 (glucose readings)."""

from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query, Request, Response, status

from app.api.dependencies import current_patient_id
from app.api.glucose_schemas import ReadingIn, ReadingOut
from app.services.glucose_service import GlucoseService

router = APIRouter(tags=["glucose"])


def get_glucose_service(request: Request) -> GlucoseService:
    """The GlucoseService created with the application."""
    return request.app.state.glucose_service


@router.post("/glucose", status_code=status.HTTP_201_CREATED)
def log_reading(
    body: ReadingIn,
    service: Annotated[GlucoseService, Depends(get_glucose_service)],
    patient_id: Annotated[int, Depends(current_patient_id)],
) -> ReadingOut:
    """Record a reading (FR-GL-01, FR-GL-02)."""
    reading = service.log_reading(patient_id, body.value_mg_dl, body.measured_at,
                                  body.context)
    return ReadingOut.from_domain(reading)


@router.get("/glucose")
def list_readings(
    service: Annotated[GlucoseService, Depends(get_glucose_service)],
    patient_id: Annotated[int, Depends(current_patient_id)],
    start: Annotated[datetime | None, Query()] = None,
    end: Annotated[datetime | None, Query()] = None,
) -> list[ReadingOut]:
    """Readings newest first, optionally between start and end (FR-GL-03)."""
    readings = service.list_readings(patient_id, start, end)
    return [ReadingOut.from_domain(r) for r in readings]


@router.delete("/glucose/{reading_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_reading(
    reading_id: Annotated[int, Path(gt=0)],
    service: Annotated[GlucoseService, Depends(get_glucose_service)],
) -> Response:
    """Delete a reading (FR-GL-04)."""
    service.delete_reading(reading_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
