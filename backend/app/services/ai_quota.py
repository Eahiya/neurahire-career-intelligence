"""Per-person daily cap on real AI calls.

The AI runs on one shared API key with a small free daily quota, so one
signed-in user or one anonymous visitor could otherwise use it up for
everyone. Each request records who is calling (``user:<id>`` or
``ip:<addr>``, the same keys the rate limiter uses); the LLM gateway asks
``consume()`` before calling a provider. Cache hits and code that runs outside
a request (scripts, the evaluation runner) are not counted.

Days roll over at midnight Pacific time, when Google resets its free-tier
quota. Counts live in process memory: a restart clears them, and with several
worker processes each keeps its own count. That is enough to stop one caller
from draining the key, which is the point.
"""
import contextvars
import threading
from datetime import datetime
from typing import Dict, Optional
from zoneinfo import ZoneInfo

from app.config import settings
from app.limiter_config import is_testing

_RESET_ZONE = ZoneInfo("America/Los_Angeles")

_caller: contextvars.ContextVar[Optional[str]] = contextvars.ContextVar("ai_caller", default=None)


def set_caller(key: Optional[str]) -> None:
    """Record who the current request or WebSocket is acting for."""
    _caller.set(key)


def current_caller() -> Optional[str]:
    return _caller.get()


def limit_for(key: str) -> int:
    """Daily limit for a caller key. 0 means no limit."""
    if key.startswith("user:"):
        return settings.AI_DAILY_LIMIT_PER_USER
    return settings.AI_DAILY_LIMIT_PER_GUEST


class DailyAIQuota:
    def __init__(self):
        # Off under pytest, like the rate limiter; tests that cover it turn it on.
        self.enabled = not is_testing
        self._day: Optional[str] = None
        self._counts: Dict[str, int] = {}
        self._lock = threading.Lock()

    @staticmethod
    def _today() -> str:
        return datetime.now(_RESET_ZONE).date().isoformat()

    def consume(self, key: Optional[str] = None) -> bool:
        """Count one AI call for the caller. False if they are over today's limit."""
        key = key if key is not None else current_caller()
        if not self.enabled or not key:
            return True
        limit = limit_for(key)
        if limit <= 0:
            return True
        with self._lock:
            today = self._today()
            if today != self._day:
                self._day, self._counts = today, {}
            used = self._counts.get(key, 0)
            if used >= limit:
                return False
            self._counts[key] = used + 1
            return True

    def used(self, key: str) -> int:
        with self._lock:
            return self._counts.get(key, 0) if self._day == self._today() else 0

    def reset(self) -> None:
        with self._lock:
            self._day, self._counts = None, {}


ai_quota = DailyAIQuota()
