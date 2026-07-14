from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import asyncio
from app.config import settings
from app.services.disaster_service import disaster_service

from app.routers import disasters, alerts, prediction, location

@asynccontextmanager
async def lifespan(app: FastAPI):
    asyncio.create_task(disaster_service.fetch_all_disasters())
    yield
    pass

app = FastAPI(title="DisasterWatch API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.CORS_ORIGINS, "http://localhost:5174", "http://127.0.0.1:5173", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(disasters.router)
app.include_router(disasters.ws_router)
app.include_router(alerts.router)
app.include_router(prediction.router)
app.include_router(prediction.ws_router)
app.include_router(location.router)

@app.get("/health")
async def health_check():
    return {"status": "ok"}
