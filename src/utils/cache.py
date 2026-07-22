"""
In-memory TTL cache for Multi-Agent Chatbot latency optimization.

Three cache instances:
- router_cache: Intent Router results, TTL 5 min
- stats_cache: DB statistics results, TTL 3 min
- rag_cache: RAG retrieval results, TTL 2 min

Thread-safe for single-process FastAPI (asyncio). Does NOT cache
user-specific permission data or secrets.
"""

import time
import logging
from typing import Any, Optional

logger = logging.getLogger("ReviewMind-Cache")


class TTLCache:
    """Simple in-memory cache with per-key TTL expiration."""

    def __init__(self, name: str, default_ttl_seconds: float = 300.0, max_size: int = 512):
        self._name = name
        self._default_ttl = default_ttl_seconds
        self._max_size = max_size
        self._store: dict[str, tuple[float, Any]] = {}  # key -> (expires_at, value)

    def get(self, key: str) -> Optional[Any]:
        """Return cached value if key exists and is not expired, else None."""
        entry = self._store.get(key)
        if entry is None:
            return None
        expires_at, value = entry
        if time.time() > expires_at:
            del self._store[key]
            return None
        return value

    def set(self, key: str, value: Any, ttl: Optional[float] = None) -> None:
        """Store value with TTL. Evicts oldest entries if max_size exceeded."""
        if len(self._store) >= self._max_size:
            self._evict_expired()
            # If still full after evicting expired, drop oldest 25%
            if len(self._store) >= self._max_size:
                keys_to_drop = sorted(self._store, key=lambda k: self._store[k][0])[:self._max_size // 4]
                for k in keys_to_drop:
                    del self._store[k]

        ttl_val = ttl if ttl is not None else self._default_ttl
        self._store[key] = (time.time() + ttl_val, value)

    def invalidate(self, key: str) -> None:
        """Remove a specific key."""
        self._store.pop(key, None)

    def clear(self) -> None:
        """Clear all entries."""
        self._store.clear()

    def _evict_expired(self) -> None:
        """Remove all expired entries."""
        now = time.time()
        expired_keys = [k for k, (exp, _) in self._store.items() if now > exp]
        for k in expired_keys:
            del self._store[k]

    @property
    def size(self) -> int:
        return len(self._store)


def make_cache_key(*parts) -> str:
    """Build a deterministic cache key from arbitrary parts."""
    segments = []
    for p in parts:
        if isinstance(p, dict):
            # Sort dict items for deterministic key
            segments.append(str(sorted(p.items())))
        elif p is None:
            segments.append("__none__")
        else:
            segments.append(str(p).strip().lower())
    return "|".join(segments)


# --------------- Singleton cache instances ---------------

router_cache = TTLCache(name="router", default_ttl_seconds=300.0, max_size=256)   # 5 min
stats_cache  = TTLCache(name="stats",  default_ttl_seconds=180.0, max_size=128)   # 3 min
rag_cache    = TTLCache(name="rag",    default_ttl_seconds=120.0, max_size=64)    # 2 min
