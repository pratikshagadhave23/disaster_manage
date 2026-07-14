from enum import Enum
from pydantic import BaseModel
from typing import Optional

class DisasterType(str, Enum):
    EARTHQUAKE = "EARTHQUAKE"
    FLOOD = "FLOOD"
    CYCLONE = "CYCLONE"
    WILDFIRE = "WILDFIRE"
    TSUNAMI = "TSUNAMI"
    DROUGHT = "DROUGHT"
    LANDSLIDE = "LANDSLIDE"
    OTHER = "OTHER"

class Severity(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class DisasterEvent(BaseModel):
    id: str
    type: DisasterType
    title: str
    description: str
    severity: Severity
    latitude: float
    longitude: float
    country: str
    affected_radius_km: float
    start_time: str
    source: str
    source_url: str
    active: bool = True
