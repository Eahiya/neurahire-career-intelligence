# =========================================
# backend/app/services/cache_manager.py
# Resilient Cache Manager (v3.2)
# =========================================

import hashlib
import json
import logging
from typing import Optional

logger = logging.getLogger(__name__)

# =================================================
# 🔹 Redis Initialization (Safe + Optional)
# =================================================
try:
    import redis

    redis_client = redis.StrictRedis(
        host="localhost",
        port=6379,
        db=0,
        decode_responses=True,
        socket_connect_timeout=2,
        socket_timeout=2,
    )

    # Test connection once
    redis_client.ping()
    logger.info("✅ Redis connected successfully.")

except Exception as e:
    redis_client = None
    logger.warning(f"⚠️ Redis unavailable, caching disabled: {e}")


# =================================================
# 🔹 Helpers
# =================================================
def make_cache_key(resume_text: str, job_text: str) -> str:
    """
    Generate a stable, compact hash key for resume + job pair.
    """

    # Normalize inputs to avoid cache misses due to spacing
    base = f"{resume_text.strip()}|{job_text.strip()}"

    # Protect against extremely large payloads
    if len(base) > 50_000:
        base = base[:50_000]

    return hashlib.sha256(base.encode("utf-8")).hexdigest()


def _safe_json_dumps(data: dict) -> Optional[str]:
    """Safely serialize data to JSON."""
    try:
        return json.dumps(data)
    except TypeError:
        logger.warning("⚠️ Cache data not JSON-serializable. Skipping cache.")
        return None


# =================================================
# 🔹 Cache Operations
# =================================================
def get_cached_analysis(resume_text: str, job_text: str):
    """
    Fetch cached analysis result from Redis.
    Returns None on cache miss or Redis failure.
    """
    if not redis_client:
        return None

    try:
        key = make_cache_key(resume_text, job_text)
        cached = redis_client.get(key)

        if cached:
            logger.info("⚡ Cache HIT")
            return json.loads(cached)

        logger.debug("🟡 Cache MISS")
        return None

    except Exception as e:
        logger.warning(f"⚠️ Cache read failed: {e}")
        return None


def set_cached_analysis(
    resume_text: str,
    job_text: str,
    data: dict,
    ttl: int = 86400,
):
    """
    Store analysis result in Redis with TTL (default: 24h).
    Silently fails if Redis is unavailable.
    """
    if not redis_client:
        return

    payload = _safe_json_dumps(data)
    if not payload:
        return

    try:
        key = make_cache_key(resume_text, job_text)
        redis_client.setex(key, max(60, ttl), payload)
        logger.info("💾 Cache WRITE successful")

    except Exception as e:
        logger.warning(f"⚠️ Cache write failed: {e}")
