"""DF-SYS-01: daily totals group meals by the patient's local calendar day.

Found in system testing: in Pakistan (UTC+5) a meal eaten on Fri 4 Dec at 01:31 local
time (20:31 UTC on Thu 3 Dec) was counted under 3 Dec, and Friday had no bar until 05:00.
The offset is given in minutes east of UTC, as tz_offset_minutes.
"""

from datetime import date, datetime, timezone

import pytest
from glucose_fakes import InMemoryReadingRepository
from meal_fakes import InMemoryFoodRepository, InMemoryMealRepository

from app.api.meals import get_meal_service
from app.domain.meals import MealType
from app.services.glucose_service import GlucoseService
from app.services.meal_service import MealService

PID = 1
PAKISTAN = 300       # UTC+5
UTC_MINUS_5 = -300

# 21:35 UTC on Thu 3 Dec is 02:35 on Fri 4 Dec in Pakistan.
CLOCK = datetime(2026, 12, 3, 21, 35, tzinfo=timezone.utc)
# 20:31 UTC on Thu 3 Dec is 01:31 on Fri 4 Dec in Pakistan.
LATE_MEAL = datetime(2026, 12, 3, 20, 31, tzinfo=timezone.utc)


def _service(clock: datetime) -> MealService:
    glucose = GlucoseService(InMemoryReadingRepository(), clock=lambda: clock)
    return MealService(InMemoryMealRepository(), InMemoryFoodRepository(), glucose)


@pytest.fixture(name="meals")
def fixture_meals() -> MealService:
    return _service(CLOCK)


def _day_of_meals(totals) -> list[date]:
    return [t.day for t in totals if t.meal_count]


# --- service --------------------------------------------------------------------------------

def test_today_is_the_local_date_for_a_positive_offset(meals):
    totals = meals.daily_totals(PID, 7, tz_offset_minutes=PAKISTAN)
    assert totals[-1].day == date(2026, 12, 4)
    assert totals[0].day == date(2026, 11, 28)


def test_meal_after_local_midnight_counts_on_the_local_day(meals):
    meals.log_meal(PID, MealType.SNACK, LATE_MEAL, [(1, 1.0)])
    totals = meals.daily_totals(PID, 7, tz_offset_minutes=PAKISTAN)
    assert _day_of_meals(totals) == [date(2026, 12, 4)]
    assert (totals[-1].carbs_g, totals[-1].meal_count) == (45.0, 1)


def test_meal_just_after_local_midnight_of_the_first_day_is_counted(meals):
    # 19:30 UTC on 27 Nov is 00:30 on 28 Nov in Pakistan, the first day of the period.
    meals.log_meal(PID, MealType.SNACK, datetime(2026, 11, 27, 19, 30, tzinfo=timezone.utc),
                   [(1, 1.0)])
    totals = meals.daily_totals(PID, 7, tz_offset_minutes=PAKISTAN)
    assert totals[0].day == date(2026, 11, 28)
    assert totals[0].meal_count == 1


def test_meal_before_local_midnight_of_the_first_day_is_not_counted(meals):
    # 18:30 UTC on 27 Nov is 23:30 on 27 Nov in Pakistan, one day before the period.
    meals.log_meal(PID, MealType.SNACK, datetime(2026, 11, 27, 18, 30, tzinfo=timezone.utc),
                   [(1, 1.0)])
    totals = meals.daily_totals(PID, 7, tz_offset_minutes=PAKISTAN)
    assert sum(t.meal_count for t in totals) == 0


def test_offset_zero_keeps_utc_days(meals):
    meals.log_meal(PID, MealType.SNACK, LATE_MEAL, [(1, 1.0)])
    totals = meals.daily_totals(PID, 7, tz_offset_minutes=0)
    assert totals[-1].day == date(2026, 12, 3)
    assert _day_of_meals(totals) == [date(2026, 12, 3)]


def test_negative_offset_shifts_the_other_way():
    # 02:00 UTC on Thu 3 Dec is 21:00 on Wed 2 Dec at UTC-5.
    meals = _service(datetime(2026, 12, 3, 2, 0, tzinfo=timezone.utc))
    # 01:00 UTC on 3 Dec is 20:00 on 2 Dec at UTC-5.
    meals.log_meal(PID, MealType.DINNER, datetime(2026, 12, 3, 1, 0, tzinfo=timezone.utc),
                   [(1, 1.0)])
    totals = meals.daily_totals(PID, 7, tz_offset_minutes=UTC_MINUS_5)
    assert totals[-1].day == date(2026, 12, 2)
    assert _day_of_meals(totals) == [date(2026, 12, 2)]


# --- API ------------------------------------------------------------------------------------

class RecordingMealService:
    """Records the arguments of daily_totals and returns no days."""

    def __init__(self) -> None:
        self.calls: list[tuple] = []

    def daily_totals(self, patient_id, days=7, tz_offset_minutes=0):
        self.calls.append((patient_id, days, tz_offset_minutes))
        return []


@pytest.fixture(name="recorder")
def fixture_recorder(app) -> RecordingMealService:
    recorder = RecordingMealService()
    app.dependency_overrides[get_meal_service] = lambda: recorder
    yield recorder
    app.dependency_overrides.clear()


def test_api_passes_the_offset_to_the_service(client, recorder):
    response = client.get("/api/meals/daily-totals",
                          params={"days": 7, "tz_offset_minutes": PAKISTAN})
    assert response.status_code == 200
    assert recorder.calls == [(PID, 7, PAKISTAN)]


def test_api_offset_defaults_to_zero(client, recorder):
    assert client.get("/api/meals/daily-totals").status_code == 200
    assert recorder.calls == [(PID, 7, 0)]


@pytest.mark.parametrize("offset", [-720, 840])
def test_api_accepts_the_offset_limits(client, recorder, offset):
    response = client.get("/api/meals/daily-totals", params={"tz_offset_minutes": offset})
    assert response.status_code == 200
    assert recorder.calls == [(PID, 7, offset)]


@pytest.mark.parametrize("offset", [-721, 841])
def test_api_rejects_an_offset_outside_the_limits_on_that_field(client, offset):
    response = client.get("/api/meals/daily-totals", params={"tz_offset_minutes": offset})
    assert response.status_code == 422
    fields = response.json()["error"]["fields"]
    assert [f["field"] for f in fields] == ["query.tz_offset_minutes"]
