import httpx
import feedparser
from datetime import datetime
import asyncio
from typing import List, Dict, Any, Optional
from app.models.disaster import DisasterEvent, DisasterType, Severity
from app.config import settings
from app.utils.cache import TTLCache
import uuid

class DisasterService:
    def __init__(self):
        self.cache = TTLCache(ttl_seconds=settings.DISASTER_POLL_INTERVAL)

    async def fetch_gdacs(self) -> List[DisasterEvent]:
        events = []
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(settings.GDACS_API_URL + "/xml/rss.xml")
            feed = feedparser.parse(response.content)
            for entry in feed.entries:
                try:
                    lat = float(entry.get('geo_lat', 0.0) or 0.0)
                    lng = float(entry.get('geo_long', 0.0) or 0.0)
                    if lat == 0.0 and lng == 0.0:
                        continue
                    
                    alert_level = entry.get('gdacs_alertlevel', 'Green').lower()
                    if alert_level == 'red':
                        severity = Severity.CRITICAL
                    elif alert_level == 'orange':
                        severity = Severity.HIGH
                    else:
                        severity = Severity.LOW
                        
                    event_type = entry.get('gdacs_eventtype', 'OTHER').upper()
                    dt = DisasterType.OTHER
                    if event_type == 'EQ': dt = DisasterType.EARTHQUAKE
                    elif event_type == 'FL': dt = DisasterType.FLOOD
                    elif event_type == 'TC': dt = DisasterType.CYCLONE
                    elif event_type == 'WF': dt = DisasterType.WILDFIRE
                    elif event_type == 'TS': dt = DisasterType.TSUNAMI
                    elif event_type == 'DR': dt = DisasterType.DROUGHT
                    elif event_type == 'LS': dt = DisasterType.LANDSLIDE

                    raw_title = entry.title
                    for color in ['Green', 'Orange', 'Red']:
                        if raw_title.lower().startswith(f"{color.lower()} "):
                            raw_title = raw_title[len(color)+1:]
                            raw_title = raw_title[0].upper() + raw_title[1:] if raw_title else raw_title
                            break

                    event = DisasterEvent(
                        id=str(uuid.uuid4()),
                        type=dt,
                        title=raw_title,
                        description=entry.description,
                        severity=severity,
                        latitude=lat,
                        longitude=lng,
                        country=entry.get('gdacs_country', 'Unknown'),
                        affected_radius_km=50.0,
                        start_time=entry.get('published', ''),
                        source='GDACS',
                        source_url=entry.link
                    )
                    events.append(event)
                except Exception as e:
                    pass
        except Exception as e:
            pass
        return events

    async def fetch_usgs(self) -> List[DisasterEvent]:
        events = []
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(settings.USGS_API_URL)
            data = response.json()
            for feature in data.get('features', []):
                try:
                    props = feature['properties']
                    geom = feature['geometry']
                    mag = props.get('mag', 0)
                    
                    if mag < 4: severity = Severity.LOW
                    elif 4 <= mag < 5: severity = Severity.MEDIUM
                    elif 5 <= mag < 6: severity = Severity.HIGH
                    else: severity = Severity.CRITICAL
                        
                    lng, lat = geom['coordinates'][0], geom['coordinates'][1]
                    
                    event = DisasterEvent(
                        id=feature['id'],
                        type=DisasterType.EARTHQUAKE,
                        title=props.get('title', 'Earthquake'),
                        description=f"Magnitude {mag} earthquake",
                        severity=severity,
                        latitude=lat,
                        longitude=lng,
                        country=props.get('place', 'Unknown'),
                        affected_radius_km=mag * 10,
                        start_time=str(datetime.fromtimestamp(props.get('time', 0) / 1000.0)),
                        source='USGS',
                        source_url=props.get('url', '')
                    )
                    events.append(event)
                except Exception as e:
                    pass
        except Exception as e:
            pass
        return events

    async def fetch_reliefweb(self) -> List[DisasterEvent]:
        events = []
        try:
            url = f"https://api.reliefweb.int/v2/disasters?appname=disasterwatch&limit=20&fields[include][]=name&fields[include][]=date&fields[include][]=status&fields[include][]=country&fields[include][]=type&fields[include][]=description-html"
            async with httpx.AsyncClient() as client:
                response = await client.get(url)
            data = response.json()
            for item in data.get('data', []):
                try:
                    fields = item['fields']
                    status = fields.get('status', 'alert')
                    severity = Severity.MEDIUM
                    if status == 'alert': severity = Severity.HIGH
                    elif status == 'ongoing': severity = Severity.CRITICAL
                        
                    event_type_str = fields.get('type', [{}])[0].get('name', '').upper()
                    dt = DisasterType.OTHER
                    if 'EARTHQUAKE' in event_type_str: dt = DisasterType.EARTHQUAKE
                    elif 'FLOOD' in event_type_str: dt = DisasterType.FLOOD
                    elif 'CYCLONE' in event_type_str: dt = DisasterType.CYCLONE
                    elif 'WILDFIRE' in event_type_str: dt = DisasterType.WILDFIRE
                    elif 'TSUNAMI' in event_type_str: dt = DisasterType.TSUNAMI
                    elif 'DROUGHT' in event_type_str: dt = DisasterType.DROUGHT
                    elif 'LANDSLIDE' in event_type_str: dt = DisasterType.LANDSLIDE

                    country = fields.get('country', [{}])[0]
                    lat = country.get('location', {}).get('lat', 0.0)
                    lng = country.get('location', {}).get('lon', 0.0)
                    
                    event = DisasterEvent(
                        id=str(item['id']),
                        type=dt,
                        title=fields.get('name', ''),
                        description=fields.get('description-html', '')[:200],
                        severity=severity,
                        latitude=lat,
                        longitude=lng,
                        country=country.get('name', 'Unknown'),
                        affected_radius_km=100.0,
                        start_time=fields.get('date', {}).get('created', ''),
                        source='ReliefWeb',
                        source_url=item.get('href', '')
                    )
                    events.append(event)
                except Exception as e:
                    pass
        except Exception as e:
            pass
        return events

    async def fetch_all_disasters(self) -> List[DisasterEvent]:
        cached = self.cache.get('all_disasters')
        if cached is not None:
            return cached

        gdacs, usgs, relief = await asyncio.gather(
            self.fetch_gdacs(),
            self.fetch_usgs(),
            self.fetch_reliefweb(),
            return_exceptions=True
        )

        all_events = []
        if isinstance(gdacs, list): all_events.extend(gdacs)
        if isinstance(usgs, list): all_events.extend(usgs)
        if isinstance(relief, list): all_events.extend(relief)

        deduped = []
        for ev in all_events:
            duplicate = False
            for d in deduped:
                if ev.type == d.type and abs(ev.latitude - d.latitude) < 0.5 and abs(ev.longitude - d.longitude) < 0.5:
                    duplicate = True
                    break
            if not duplicate:
                deduped.append(ev)

        self.cache.set('all_disasters', deduped)
        return deduped

    def get_disaster_by_id(self, id: str) -> Optional[DisasterEvent]:
        events = self.cache.get('all_disasters')
        if events:
            for ev in events:
                if ev.id == id:
                    return ev
        return None

disaster_service = DisasterService()
