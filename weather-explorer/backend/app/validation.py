"""Request validation helpers for the weather explorer API."""
from datetime import date, datetime
from fastapi import HTTPException

MAX_RANGE_DAYS = 31


def validate_coordinates(latitude: float, longitude: float) -> None:
    if not (-90 <= latitude <= 90):
        raise HTTPException(status_code=400, detail="latitude must be between -90 and 90")
    if not (-180 <= longitude <= 180):
        raise HTTPException(status_code=400, detail="longitude must be between -180 and 180")


def parse_date(value: str, field_name: str) -> date:
    try:
        return datetime.strptime(value, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail=f"{field_name} must be a valid date in YYYY-MM-DD format",
        )


def validate_date_range(start_date: str, end_date: str) -> tuple[date, date]:
    start = parse_date(start_date, "start_date")
    end = parse_date(end_date, "end_date")

    if start > end:
        raise HTTPException(status_code=400, detail="start_date must be on or before end_date")

    if (end - start).days + 1 > MAX_RANGE_DAYS:
        raise HTTPException(
            status_code=400,
            detail=f"date range cannot exceed {MAX_RANGE_DAYS} days",
        )

    if end > date.today():
        raise HTTPException(status_code=400, detail="end_date cannot be in the future")

    return start, end
