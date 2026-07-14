from enum import Enum
from pydantic import BaseModel
from typing import Optional, List

class ThreatStatus(str, Enum):
    ACTIVE = "ACTIVE"
    PREDICTED = "PREDICTED"
    WATCH = "WATCH"
    WARNING = "WARNING"

class ThreatItem(BaseModel):
    id: str
    type: str
    title: str
    description: str
    severity: str
    status: str
    latitude: float
    longitude: float
    distance_km: float
    source_url: str
    confidence: float
    estimated_impact_radius_km: float
    timestamp: str
    state: Optional[str] = None

class UserLocation(BaseModel):
    city: str
    lat: float
    lng: float
    country: str

class PredictionResult(BaseModel):
    user_location: UserLocation
    local_threats: List[ThreatItem]
    global_threats: List[ThreatItem]
    india_watch: List[ThreatItem]
    summary: str
    last_updated: str
    search_sources: List[str]
