import time
from typing import Any, Optional, Dict

class TTLCache:
    def __init__(self, ttl_seconds: int):
        self.ttl_seconds = ttl_seconds
        self.cache: Dict[str, Dict[str, Any]] = {}

    def get(self, key: str) -> Optional[Any]:
        if key in self.cache:
            item = self.cache[key]
            if time.time() - item["timestamp"] <= self.ttl_seconds:
                return item["value"]
            else:
                del self.cache[key]
        return None

    def set(self, key: str, value: Any):
        self.cache[key] = {
            "value": value,
            "timestamp": time.time()
        }

    def has(self, key: str) -> bool:
        return self.get(key) is not None

    def clear(self):
        self.cache.clear()
