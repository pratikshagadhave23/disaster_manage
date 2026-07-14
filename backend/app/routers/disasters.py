from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List
import asyncio
from app.models.disaster import DisasterEvent
from app.services.disaster_service import disaster_service
from app.config import settings

router = APIRouter(prefix="/api/disasters", tags=["Disasters"])
ws_router = APIRouter(tags=["WebSockets"])

@router.get("", response_model=List[DisasterEvent])
async def get_disasters():
    return await disaster_service.fetch_all_disasters()

@router.get("/{disaster_id}", response_model=DisasterEvent)
async def get_disaster(disaster_id: str):
    return disaster_service.get_disaster_by_id(disaster_id)

@ws_router.websocket("/ws/disasters")
async def websocket_disasters(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            disasters = await disaster_service.fetch_all_disasters()
            await websocket.send_json([d.model_dump() for d in disasters])
            await asyncio.sleep(settings.DISASTER_POLL_INTERVAL)
    except WebSocketDisconnect:
        pass
