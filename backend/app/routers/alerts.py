from fastapi import APIRouter, Query
from typing import List
from app.models.alert import AlertItem
from app.services.alert_service import alert_service

router = APIRouter(prefix="/api/alerts", tags=["Alerts"])

@router.get("", response_model=List[AlertItem])
async def get_alerts(
    lat: float = Query(...), 
    lng: float = Query(...), 
    radius: float = Query(...)
):
    return await alert_service.get_alerts(lat, lng, radius)
