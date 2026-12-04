"""HTTP endpoint of module M2 (health trend analysis)."""

from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request

from app.api.dependencies import current_patient_id
from app.api.glucose_schemas import TrendReportOut
from app.services.trend_service import TrendService

router = APIRouter(tags=["trends"])


def get_trend_service(request: Request) -> TrendService:
    """The TrendService created with the application."""
    return request.app.state.trend_service


@router.get("/trends")
def get_trends(
    service: Annotated[TrendService, Depends(get_trend_service)],
    patient_id: Annotated[int, Depends(current_patient_id)],
    days: Annotated[int, Query()] = 7,
) -> TrendReportOut:
    """Time in range, counts, findings and chart points for 7, 14 or 30 days (FR-TA)."""
    return TrendReportOut.from_domain(service.analyze(patient_id, days))
