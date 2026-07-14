import json
import math
import asyncio
import uuid
from typing import Callable, Awaitable, Optional
from datetime import datetime, timezone, timedelta
from app.models.prediction import PredictionResult, ThreatItem, UserLocation
from app.agents.system_prompt import SYSTEM_PROMPT_TEMPLATE

JUNK_KEYWORDS = [
    "sachet", "control room", "early warning system", "ndma launches", "ndrf scheme",
    "cell broadcast", "awareness", "preparedness", "portal launched", "app launched",
    "scheme launched", "helpline", "drill", "mock exercise", "relief camp set up",
    "policy", "training", "workshop", "protocol", "infrastructure",
    "committee formed", "fund allocated", "budget", "installed", "inaugurated",
]

JUNK_TITLE_PATTERNS = [
    "portal", "system launched", "app launched", "control room", "helpline", "scheme",
    "committee", "awareness campaign", "preparedness",
]

def _haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

def _is_junk_threat(threat: dict, user_lat: float, user_lng: float) -> tuple[bool, str]:
    title = (threat.get("title") or "").lower()
    desc = (threat.get("description") or "").lower()
    combined = title + " " + desc

    for kw in JUNK_KEYWORDS:
        if kw in combined:
            return True, f"junk keyword: '{kw}'"

    for pat in JUNK_TITLE_PATTERNS:
        if pat in title:
            return True, f"title pattern: '{pat}'"

    t_lat = threat.get("latitude", 0.0)
    t_lng = threat.get("longitude", 0.0)
    if abs(t_lat - user_lat) < 0.001 and abs(t_lng - user_lng) < 0.001:
        return True, "coordinates identical to user"

    confidence = threat.get("confidence", 0.5)
    if confidence > 0.90:
        threat["confidence"] = 0.85

    url = threat.get("source_url", "")
    if not url or url in ("", "https://example.com", "https://example.com/article"):
        return True, "no valid source URL"

    return False, ""

def _validate_and_clean(threats: list[dict], user_lat: float, user_lng: float, cat: str) -> list[dict]:
    cleaned = []
    for t in threats:
        junk, reason = _is_junk_threat(t, user_lat, user_lng)
        if junk:
            print(f"[Validator] Filtered {cat}: '{t.get('title','?')[:50]}' — {reason}")
            continue
        if not t.get("id"):
            t["id"] = str(uuid.uuid4())
        t_lat = float(t.get("latitude", user_lat))
        t_lng = float(t.get("longitude", user_lng))
        t["distance_km"] = round(_haversine(user_lat, user_lng, t_lat, t_lng), 1)
        cleaned.append(t)
    return cleaned

def _format_results(results: list[dict], label: str, max_items: int = 5) -> str:
    if not results:
        return f"\n{label}: No results.\n"
    lines = [f"\n{label}:"]
    for r in results[:max_items]:
        url = r.get("url", "")
        title = r.get("title", "No title")
        content = (r.get("content") or "")[:200]
        lines.append(f"- {title}")
        lines.append(f"  URL: {url}")
        if content:
            lines.append(f"  {content}")
    return "\n".join(lines)

class DisasterAgent:
    async def run_prediction(self, cities: list[str], lat: float, lng: float, on_progress: Optional[Callable[[str, str], Awaitable[None]]] = None) -> PredictionResult:
        from app.agents.tavily_tool import search_local_disasters, search_global_disasters, search_india_disasters
        from app.agents.agent_chains import call_qwen

        async def _notify(step: str, msg: str):
            if on_progress:
                await on_progress(step, msg)

        loop = asyncio.get_event_loop()
        
        main_city = cities[0] if cities else "Unknown"

        await _notify("searching_local", f"Scanning news & emergency feeds near {main_city} and {len(cities)-1} nearby cities...")
        local_results = await loop.run_in_executor(None, search_local_disasters, cities)

        await _notify("searching_global", "Querying global databases (GDACS, WHO, USGS)...")
        global_results = await loop.run_in_executor(None, search_global_disasters)

        await _notify("searching_india", "Checking IMD and NDMA portals for national alerts...")
        india_results = await loop.run_in_executor(None, search_india_disasters)

        await _notify("analyzing", "Structuring data & validating sources...")

        print(f"[Agent] Tavily: {len(local_results)} local, {len(global_results)} global, {len(india_results)} india")

        search_context = (
            _format_results(local_results, f"LOCAL ({', '.join(cities)})", max_items=8)
            + _format_results(global_results, "GLOBAL", max_items=4)
            + _format_results(india_results, "INDIA", max_items=4)
        )

        all_urls = set(
            r.get("url", "") for r in (local_results + global_results + india_results) if r.get("url")
        )

        user_message = f"Search results:\n{search_context}\n\nProduce JSON analysis now."
        
        now_utc = datetime.now(timezone.utc)
        current_date_str = now_utc.strftime("%d %B %Y")
        cutoff_date_str = (now_utc - timedelta(days=2)).strftime("%d %B %Y")
        
        system_prompt = SYSTEM_PROMPT_TEMPLATE.format(
            cities=", ".join(cities), 
            main_city=main_city, 
            lat=lat, 
            lng=lng,
            current_date=current_date_str,
            cutoff_date=cutoff_date_str
        )

        await _notify("analyzing", "Running advanced AI threat assessment (this may take up to 60s)...")

        try:
            raw_output = await loop.run_in_executor(None, call_qwen, system_prompt, user_message)
        except Exception as e:
            print(f"[Agent] LLM call failed: {e}")
            return self._fallback(main_city, lat, lng, str(e), local_results + global_results + india_results)

        await _notify("analyzing", "Finalizing threat map & computing safety zones...")

        output_str = self._strip_fences(raw_output)

        try:
            data = json.loads(output_str)
        except json.JSONDecodeError as e:
            print(f"[Agent] JSON parse error: {e}\nOutput: {output_str[:300]}")
            return self._fallback(main_city, lat, lng, output_str, local_results + global_results + india_results)

        data["local_threats"] = _validate_and_clean(data.get("local_threats", []), lat, lng, "local")
        data["global_threats"] = _validate_and_clean(data.get("global_threats", []), lat, lng, "global")
        data["india_watch"] = _validate_and_clean(data.get("india_watch", []), lat, lng, "india")

        raw_sources = data.get("search_sources", [])
        data["search_sources"] = [u for u in raw_sources if u in all_urls] or list(all_urls)[:8]

        total = len(data["local_threats"]) + len(data["global_threats"]) + len(data["india_watch"])
        if total == 0:
            data["summary"] = (
                f"No active disaster threats confirmed near {main_city} or nearby cities at this time. "
                f"Searched {len(local_results) + len(global_results) + len(india_results)} sources. "
                f"Continue monitoring official sources like NDMA, IMD, and GDACS."
            )

        data["last_updated"] = datetime.now(timezone.utc).isoformat()

        try:
            return PredictionResult(**data)
        except Exception as e:
            return self._fallback(main_city, lat, lng, str(data), local_results + global_results + india_results)

    @staticmethod
    def _strip_fences(text: str) -> str:
        text = text.strip()
        if text.startswith("```"):
            lines = text.split("\n")
            lines = lines[1:]
            if lines and lines[-1].strip().startswith("```"):
                lines = lines[:-1]
            text = "\n".join(lines).strip()
        return text

    @staticmethod
    def _fallback(city: str, lat: float, lng: float, raw_text: str, sources: list[dict]) -> PredictionResult:
        source_urls = [s.get("url", "") for s in sources if s.get("url")]
        now = datetime.now(timezone.utc).isoformat()
        return PredictionResult(
            user_location=UserLocation(city=city, lat=lat, lng=lng, country=""),
            local_threats=[],
            global_threats=[],
            india_watch=[],
            summary=(
                f"Analysis for {city} completed. No verifiable active threats confirmed. "
                f"The AI model encountered issues processing the full response. "
                f"Please check official sources: NDMA (ndma.gov.in), IMD (imd.gov.in), GDACS (gdacs.org)."
            ),
            last_updated=now,
            search_sources=source_urls[:8],
        )

disaster_agent = DisasterAgent()
