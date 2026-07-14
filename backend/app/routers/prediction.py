from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException
from pydantic import BaseModel
from app.models.prediction import PredictionResult
from app.services.prediction_service import prediction_service
import traceback

router = APIRouter(prefix="/api/prediction", tags=["Prediction"])
ws_router = APIRouter(tags=["WebSockets"])


class PredictionRequest(BaseModel):
    lat: float
    lng: float


@router.post("/run", response_model=PredictionResult)
async def run_prediction(req: PredictionRequest):
    try:
        return await prediction_service.run_prediction(req.lat, req.lng)
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(e)}"
        )


@ws_router.websocket("/ws/prediction")
async def websocket_prediction(websocket: WebSocket):
    await websocket.accept()
    prediction_service.active_websockets.append(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        if websocket in prediction_service.active_websockets:
            prediction_service.active_websockets.remove(websocket)
