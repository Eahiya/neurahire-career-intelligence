"""
Rate limiting.

Keys
----
* Authenticated requests are limited per user ("user:<id>"), so one user
  can't exhaust a shared bucket and users behind the same NAT don't collide.
* Anonymous requests are limited per client IP ("ip:<addr>").

Client IP behind a proxy
------------------------
On Render/Railway/Vercel the TCP peer is the platform's load balancer, so
``request.client.host`` is the same for every visitor and per-IP limits
would be global. We therefore read ``X-Forwarded-For``.

The left-most XFF entries are supplied by the client and can be forged, so
we count from the right: ``TRUSTED_PROXY_HOPS`` (default 1) is the number of
proxies we trust to append to the header. With one trusted proxy, the
right-most entry is the address that proxy saw. Set
``CLIENT_IP_HEADER`` (e.g. ``CF-Connecting-IP``) instead if your platform
sets a dedicated header that clients cannot override.
"""

import os
import sys
import threading
import time
from collections import deque
from typing import Deque, Dict, Optional

from slowapi import Limiter
from starlette.requests import HTTPConnection

is_testing = "pytest" in sys.modules or os.getenv("TESTING") == "true"

_TRUSTED_PROXY_HOPS = int(os.getenv("TRUSTED_PROXY_HOPS", "1"))
_CLIENT_IP_HEADER = os.getenv("CLIENT_IP_HEADER", "").strip()


def client_ip(conn: HTTPConnection) -> str:
    """Best-effort real client IP for a request or WebSocket."""
    if _CLIENT_IP_HEADER:
        value = conn.headers.get(_CLIENT_IP_HEADER, "").strip()
        if value:
            return value

    if _TRUSTED_PROXY_HOPS > 0:
        xff = conn.headers.get("x-forwarded-for", "")
        hops = [h.strip() for h in xff.split(",") if h.strip()]
        if hops:
            return hops[-min(_TRUSTED_PROXY_HOPS, len(hops))]

    return conn.client.host if conn.client else "unknown"


def _user_id_from_header(conn: HTTPConnection) -> Optional[str]:
    auth = conn.headers.get("authorization", "")
    if not auth.lower().startswith("bearer "):
        return None
    # Imported lazily: app.auth imports the database layer.
    from app.auth import decode_access_token

    payload = decode_access_token(auth.split(" ", 1)[1].strip())
    return str(payload["sub"]) if payload else None


def rate_limit_key(request: HTTPConnection) -> str:
    user_id = _user_id_from_header(request)
    if user_id:
        return f"user:{user_id}"
    return f"ip:{client_ip(request)}"


def anon_stricter(user_limit: str, anon_limit: str):
    """
    Dynamic limit for endpoints that allow anonymous use: signed-in users get
    ``user_limit``; anonymous callers (keyed by IP) get the tighter
    ``anon_limit``. Use as ``@limiter.limit(anon_stricter("10/minute", "3/minute;20/day"))``.
    """

    def _limit(key: str) -> str:
        return user_limit if key.startswith("user:") else anon_limit

    return _limit


limiter = Limiter(key_func=rate_limit_key, enabled=not is_testing)


class SlidingWindowLimiter:
    """
    Small in-process limiter for places slowapi can't reach (WebSocket
    messages). Per worker process, which is fine for abuse protection.
    """

    def __init__(self, max_events: int, window_seconds: float):
        self.max_events = max_events
        self.window = window_seconds
        self._events: Dict[str, Deque[float]] = {}
        self._lock = threading.Lock()

    def hit(self, key: str) -> bool:
        """Record an event; return False if the key is over its limit."""
        if is_testing:
            return True
        now = time.monotonic()
        with self._lock:
            q = self._events.setdefault(key, deque())
            while q and now - q[0] > self.window:
                q.popleft()
            if len(q) >= self.max_events:
                return False
            q.append(now)
            if len(self._events) > 10_000:  # bound memory
                for k in [k for k, v in self._events.items() if not v][:5_000]:
                    self._events.pop(k, None)
            return True
