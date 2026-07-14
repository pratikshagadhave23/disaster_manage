from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    HUGGINGFACE_API_TOKEN: str
    TAVILY_API_KEY: str
    GDACS_API_URL: str = 'https://gdacs.org'
    USGS_API_URL: str = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson'
    RELIEFWEB_API_KEY: str
    OPENWEATHER_API_KEY: str
    CORS_ORIGINS: str = 'http://localhost:5173'
    PREDICTION_CACHE_TTL: int = 300
    DISASTER_POLL_INTERVAL: int = 60
    QWEN_MODEL_ID: str = 'Qwen/Qwen2.5-72B-Instruct'

    model_config = {
        "env_file": ".env"
    }

settings = Settings()
