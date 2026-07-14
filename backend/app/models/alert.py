from pydantic import BaseModel
from .disaster import DisasterEvent

class AlertItem(DisasterEvent):
    distance_km: float
