from fastapi import APIRouter, Query, HTTPException
from typing import Dict
from app.services.geocoding_service import geocoding_service

router = APIRouter(prefix="/api/geocode", tags=["Location"])

@router.get("", response_model=Dict[str, float])
async def geocode(q: str = Query(...)):
    res = await geocoding_service.forward_geocode(q)
    if not res:
        raise HTTPException(status_code=404, detail="Location not found")
    return res
