# backend/app/experimental/embedding_cache.py
import hashlib
import time
from typing import List, Dict, Optional
from collections import OrderedDict

class LRUEmbeddingCache:
    """
    Experimental memory-safe LRU cache for embeddings.
    """
    def __init__(self, max_size: int = 1000, ttl_seconds: int = 3600):
        self._cache = OrderedDict()
        self.max_size = max_size
        self.ttl = ttl_seconds
        self.hits = 0
        self.misses = 0

    def _generate_key(self, text: str) -> str:
        return hashlib.sha256(text.encode("utf-8")).hexdigest()

    def get(self, text: str) -> Optional[List[float]]:
        key = self._generate_key(text)
        if key not in self._cache:
            self.misses += 1
            return None

        # Check TTL
        entry = self._cache[key]
        if time.time() - entry["timestamp"] > self.ttl:
            del self._cache[key]
            self.misses += 1
            return None

        # Move to end (most recently used)
        self._cache.move_to_end(key)
        self.hits += 1
        return entry["embedding"]

    def set(self, text: str, embedding: List[float]):
        key = self._generate_key(text)
        if key in self._cache:
            del self._cache[key]
        
        # Add new entry
        self._cache[key] = {
            "embedding": embedding,
            "timestamp": time.time()
        }
        
        # Evict if full
        if len(self._cache) > self.max_size:
            self._cache.popitem(last=False)

    def get_stats(self):
        return {
            "size": len(self._cache),
            "max_size": self.max_size,
            "hits": self.hits,
            "misses": self.misses,
            "hit_rate": f"{(self.hits / (self.hits + self.misses) * 100):.2f}%" if (self.hits + self.misses) > 0 else "0%"
        }

    def clear(self):
        self._cache.clear()
        self.hits = 0
        self.misses = 0

# Global singleton for experimental use
experimental_cache = LRUEmbeddingCache(max_size=1000)
