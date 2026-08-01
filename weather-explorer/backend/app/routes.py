from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from . import storage
from .validation import validate_coordinates, validate_date_range
from .weather_client import fetch_historical_weather

router = APIRouter()


class StoreWeatherRequest(BaseModel):
    latitude: float
    longitude: float
    start_date: str
    end_date: str


@router.post("/store-weather-data")
async def store_weather_data(payload: StoreWeatherRequest):
    validate_coordinates(payload.latitude, payload.longitude)
    start, end = validate_date_range(payload.start_date, payload.end_date)

    weather_json = await fetch_historical_weather(
        payload.latitude, payload.longitude, start, end
    )

    file_name = storage.build_file_name(
        payload.latitude, payload.longitude, start.isoformat(), end.isoformat()
    )
    storage.upload_json(file_name, weather_json)

    return {"status": "ok", "file": file_name}


@router.get("/list-weather-files")
def list_weather_files():
    return {"files": storage.list_files()}


@router.get("/weather-file-content/{file_name}")
def weather_file_content(file_name: str):
    try:
        return storage.get_file_content(file_name)
    except HTTPException as exc:
        if exc.status_code == 404:
            raise HTTPException(status_code=404, detail="not found")
        raise
