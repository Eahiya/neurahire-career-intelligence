"""/health is a readiness check: it reports the database, not just the process."""

from unittest.mock import patch

from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError

from app.main import app

client = TestClient(app)


def test_health_reports_database_ok():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "healthy", "database": "ok"}


def test_health_is_503_when_database_unreachable():
    class _DeadSession:
        def execute(self, *_a, **_k):
            raise OperationalError("SELECT 1", {}, Exception(
                "failed to resolve host 'dpg-internal-host'"))

        def close(self):
            pass

    with patch("app.main.SessionLocal", _DeadSession):
        res = client.get("/health")
    assert res.status_code == 503
    body = res.json()
    assert body == {"status": "unhealthy", "database": "unreachable"}
    assert "dpg-internal-host" not in res.text  # driver details stay in the logs


def test_liveness_routes_do_not_touch_the_database():
    with patch("app.main.SessionLocal", side_effect=AssertionError("no DB on liveness")):
        assert client.get("/").status_code == 200
        assert client.head("/").status_code == 200
