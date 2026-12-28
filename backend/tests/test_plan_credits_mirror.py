"""The pricing page reads credit costs from frontend/src/data/planCredits.json.
It must say exactly what the backend charges."""
import json
from pathlib import Path

from app.billing_plans import PLANS

MIRROR = Path(__file__).resolve().parents[2] / "frontend" / "src" / "data" / "planCredits.json"


def test_pricing_page_credits_match_the_backend():
    data = json.loads(MIRROR.read_text())
    assert data["monthly_credits"] == {t: p["monthly_credits"] for t, p in PLANS.items()}
    assert data["credit_costs"] == {t: p["credit_costs"] for t, p in PLANS.items()}
