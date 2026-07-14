"""
tavily_tool.py — Targeted Tavily searches for ACTIVE disaster EVENTS only.
Queries are structured to find news about ongoing events, not infrastructure/policy articles.
"""
from datetime import datetime
from tavily import TavilyClient
from app.config import settings

_YEAR = datetime.now().year


def _get_client() -> TavilyClient:
    return TavilyClient(api_key=settings.TAVILY_API_KEY)


def search_local_disasters(cities: list[str]) -> list[dict]:
    """Search for active disaster events near specific cities — events only, not infrastructure."""
    client = _get_client()
    try:
        # Build OR query for multiple cities
        cities_query = " OR ".join([f'"{city}"' for city in cities])
        result = client.search(
            # Explicit event-focused query — avoids preparedness/infrastructure articles
            query=(
                f'({cities_query}) '
                f'(flood OR earthquake OR cyclone OR landslide OR wildfire OR tsunami) '
                f'(damage OR deaths OR evacuated OR struck OR hit OR warning OR alert) '
                f'{_YEAR}'
            ),
            search_depth="advanced",
            max_results=8,
            include_answer=False,  # Don't include AI answer — only raw articles
            include_raw_content=False,
            days=2,
        )
        return result.get("results", [])
    except Exception as e:
        print(f"[Tavily] Local search error: {e}")
        return []


def search_global_disasters() -> list[dict]:
    """Search for active global disaster events from authoritative sources."""
    client = _get_client()
    try:
        result = client.search(
            query=(
                f'site:gdacs.org OR site:reliefweb.int OR site:who.int OR site:reuters.com '
                f'disaster earthquake flood cyclone tsunami landslide {_YEAR} '
                f'(struck OR hit OR kills OR evacuated OR damage OR warning)'
            ),
            search_depth="advanced",
            max_results=8,
            include_answer=False,
            include_raw_content=False,
            days=2,
        )
        return result.get("results", [])
    except Exception as e:
        print(f"[Tavily] Global search error: {e}")
        return []


def search_india_disasters() -> list[dict]:
    """Search for active India disaster EVENTS from IMD, NDMA, and news sources."""
    client = _get_client()
    try:
        result = client.search(
            query=(
                f'India (flood OR cyclone OR earthquake OR heatwave OR landslide) '
                f'(alert OR warning OR red alert OR damage OR casualties OR evacuated) '
                f'{_YEAR} site:imd.gov.in OR site:ndma.gov.in OR site:thehindu.com OR site:ndtv.com OR site:timesofindia.com'
            ),
            search_depth="advanced",
            max_results=6,
            include_answer=False,
            include_raw_content=False,
            days=2,
        )
        return result.get("results", [])
    except Exception as e:
        print(f"[Tavily] India search error: {e}")
        return []
