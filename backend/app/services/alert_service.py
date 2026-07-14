from typing import List
from app.models.alert import AlertItem
from app.models.disaster import Severity
from app.services.disaster_service import disaster_service
from app.utils.geo_utils import haversine_distance

class AlertService:
    async def get_alerts(self, lat: float, lng: float, radius_km: float) -> List[AlertItem]:
        all_disasters = await disaster_service.fetch_all_disasters()
        alerts = []
        
        severity_rank = {
            Severity.LOW: 1,
            Severity.MEDIUM: 2,
            Severity.HIGH: 3,
            Severity.CRITICAL: 4
        }
        
        for disaster in all_disasters:
            dist = haversine_distance(lat, lng, disaster.latitude, disaster.longitude)
            if dist <= radius_km and severity_rank[disaster.severity] >= 2:
                alert_dict = disaster.model_dump()
                alert_dict['distance_km'] = dist
                alerts.append(AlertItem(**alert_dict))
                
        alerts.sort(key=lambda x: x.distance_km)
        return alerts

alert_service = AlertService()
