from typing import Any, List
import asyncio
import json
from app.utils.cache import TTLCache
from app.config import settings
from app.services.geocoding_service import geocoding_service
from app.agents.disaster_agent import disaster_agent
from app.models.prediction import PredictionResult


class PredictionService:
    def __init__(self):
        self.cache = TTLCache(ttl_seconds=settings.PREDICTION_CACHE_TTL)
        self.active_websockets: List[Any] = []

    async def broadcast_step(self, step: str, message: str, data: Any = None):
        payload: dict = {"step": step, "message": message}
        if data is not None:
            if hasattr(data, "model_dump"):
                payload["data"] = data.model_dump()
            else:
                payload["data"] = data

        dead = []
        for ws in self.active_websockets:
            try:
                await ws.send_text(json.dumps(payload, default=str))
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.active_websockets.remove(ws)

    async def run_prediction(self, lat: float, lng: float) -> PredictionResult:
        cache_key = f"{lat:.2f},{lng:.2f}"
        cached = self.cache.get(cache_key)
        if cached:
            return cached

        try:
            await self.broadcast_step("geocoding", "Resolving your precise coordinates and nearby cities...")
            city = await geocoding_service.reverse_geocode(lat, lng)
            
            # Fetch nearby cities
            nearby_cities = await geocoding_service.get_nearby_cities(lat, lng, limit=5)
            cities_to_analyze = [city]
            for nc in nearby_cities:
                if nc and nc.split(',')[0].strip() not in city:
                    cities_to_analyze.append(nc)
            
            # Deduplicate and limit to 5
            cities_to_analyze = list(dict.fromkeys(cities_to_analyze))[:5]
            
            print(f"[Prediction] City resolved: {city} ({lat}, {lng}). Nearby: {cities_to_analyze[1:]}")
            await self.broadcast_step("geocoding", f"Analyzing {city} and nearby cities: {', '.join(cities_to_analyze[1:]) if len(cities_to_analyze) > 1 else 'None'}")

            # We pass a callback to disaster_agent so it can stream progress
            async def progress_callback(step: str, msg: str):
                await self.broadcast_step(step, msg)

            result = await disaster_agent.run_prediction(cities_to_analyze, lat, lng, on_progress=progress_callback)
            print(f"[Prediction] Complete — {len(result.local_threats)} local, {len(result.global_threats)} global, {len(result.india_watch)} india")

            self.cache.set(cache_key, result)
            await self.broadcast_step("done", "Analysis complete", result)
            return result

        except Exception as e:
            print(f"[Prediction] ERROR: {e}")
            import traceback
            traceback.print_exc()
            raise


prediction_service = PredictionService()
