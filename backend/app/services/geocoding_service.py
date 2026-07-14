import asyncio
from concurrent.futures import ThreadPoolExecutor
from geopy.geocoders import Nominatim
from typing import Dict, Optional, List
import requests

class GeocodingService:
    def __init__(self):
        self.geolocator = Nominatim(user_agent="disasterwatch")
        self.executor = ThreadPoolExecutor(max_workers=4)

    async def reverse_geocode(self, lat: float, lng: float) -> str:
        loop = asyncio.get_event_loop()
        try:
            location = await loop.run_in_executor(
                self.executor,
                lambda: self.geolocator.reverse(f"{lat}, {lng}", exactly_one=True)
            )
            if location:
                addr = location.raw.get('address', {})
                city = addr.get('city', addr.get('town', addr.get('village', 'Unknown City')))
                country = addr.get('country', '')
                if country:
                    return f"{city}, {country}"
                return city
            return "Unknown Location"
        except Exception as e:
            print(f"Reverse geocode error: {e}")
            return "Unknown Location"

    async def forward_geocode(self, city_name: str) -> Optional[Dict[str, float]]:
        loop = asyncio.get_event_loop()
        try:
            location = await loop.run_in_executor(
                self.executor,
                lambda: self.geolocator.geocode(city_name)
            )
            if location:
                return {
                    "lat": location.latitude,
                    "lng": location.longitude,
                    "display_name": location.address
                }
            return None
        except Exception as e:
            print(f"Forward geocode error: {e}")
            return None

    async def get_nearby_cities(self, lat: float, lng: float, limit: int = 5) -> List[str]:
        """Fetch nearby cities/towns using Overpass API."""
        loop = asyncio.get_event_loop()
        
        # radius in meters (50km)
        radius = 50000 
        overpass_query = f"""
        [out:json][timeout:15];
        (
          node["place"="city"](around:{radius},{lat},{lng});
          node["place"="town"](around:{radius},{lat},{lng});
        );
        out body;
        >;
        out skel qt;
        """
        
        def _fetch():
            url = "https://overpass-api.de/api/interpreter"
            response = requests.post(url, data={'data': overpass_query}, timeout=15)
            response.raise_for_status()
            return response.json()

        try:
            data = await loop.run_in_executor(self.executor, _fetch)
            cities = []
            for element in data.get('elements', []):
                tags = element.get('tags', {})
                name = tags.get('name:en') or tags.get('name')
                if name and name not in cities:
                    cities.append(name)
            
            # Sort might be implicitly by distance if overpass orders it, but let's just return up to limit
            return cities[:limit]
        except Exception as e:
            print(f"Overpass API error: {e}")
            return []

geocoding_service = GeocodingService()
