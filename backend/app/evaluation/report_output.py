"""Where the offline evaluation runners write their markdown reports."""
from pathlib import Path

# backend/app/evaluation/report_output.py -> repository root is three levels up.
REPORTS_DIR = Path(__file__).resolve().parents[3] / "docs" / "reports"


def save_report(filename: str, content: str) -> Path:
    """Write a report to docs/reports/<filename> and return its path."""
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    path = REPORTS_DIR / filename
    path.write_text(content, encoding="utf-8")
    print(f"[OK] Saved report to: {path}")
    return path
