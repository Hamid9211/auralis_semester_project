"""HTTP endpoints of module M3 (Meal and Nutrition Logging)."""

from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request, status

from app.api.dependencies import current_patient_id
from app.api.meal_schemas import DailyTotalOut, FoodOut, MealImpactOut, MealIn, MealOut
from app.services.meal_service import MealService

router = APIRouter(tags=["meals"])

# Real time zones run from UTC-12:00 to UTC+14:00.
MIN_TZ_OFFSET_MINUTES = -720
MAX_TZ_OFFSET_MINUTES = 840


def get_meal_service(request: Request) -> MealService:
    """The MealService created with the application."""
    return request.app.state.meal_service


@router.get("/foods")
def search_foods(
    service: Annotated[MealService, Depends(get_meal_service)],
    q: Annotated[str, Query(description="Part of the food name")] = "",
) -> list[FoodOut]:
    """Autocomplete suggestions from the nutrition table (FR-ML-01)."""
    return [FoodOut.from_domain(f) for f in service.search_foods(q)]


@router.post("/meals", status_code=status.HTTP_201_CREATED)
def log_meal(
    body: MealIn,
    service: Annotated[MealService, Depends(get_meal_service)],
    patient_id: Annotated[int, Depends(current_patient_id)],
) -> MealOut:
    """Record a meal with its foods and portions (FR-ML-02, FR-ML-03)."""
    meal = service.log_meal(patient_id, body.meal_type, body.eaten_at,
                            [(item.food_id, item.portion) for item in body.items])
    return MealOut.from_domain(meal)


@router.get("/meals")
def list_meals(
    service: Annotated[MealService, Depends(get_meal_service)],
    patient_id: Annotated[int, Depends(current_patient_id)],
    start: Annotated[datetime | None, Query()] = None,
    end: Annotated[datetime | None, Query()] = None,
) -> list[MealOut]:
    """Meals newest first, optionally between start and end."""
    return [MealOut.from_domain(m) for m in service.list_meals(patient_id, start, end)]


@router.get("/meals/daily-totals")
def daily_totals(
    service: Annotated[MealService, Depends(get_meal_service)],
    patient_id: Annotated[int, Depends(current_patient_id)],
    days: Annotated[int, Query()] = 7,
    tz_offset_minutes: Annotated[int, Query(
        ge=MIN_TZ_OFFSET_MINUTES, le=MAX_TZ_OFFSET_MINUTES,
        description="The patient's time-zone offset in minutes east of UTC (300 for UTC+5)",
    )] = 0,
) -> list[DailyTotalOut]:
    """Carbs and calories per local day, oldest first (FR-ML-04, DF-SYS-01)."""
    totals = service.daily_totals(patient_id, days, tz_offset_minutes)
    return [DailyTotalOut.from_domain(t) for t in totals]


@router.get("/meals/impact")
def meal_impact(
    service: Annotated[MealService, Depends(get_meal_service)],
    patient_id: Annotated[int, Depends(current_patient_id)],
    days: Annotated[int, Query()] = 7,
) -> list[MealImpactOut]:
    """Meals with their after-meal reading and a High flag (FR-ML-05)."""
    return [MealImpactOut.from_domain(i) for i in service.meal_impact(patient_id, days)]
