from sqlalchemy import text
from app.database import engine

columns = [
    "resume_hash TEXT",
    "resume_version INTEGER",
    "previous_score FLOAT",
    "score_delta FLOAT",
]

with engine.connect() as conn:
    for col in columns:
        try:
            conn.execute(
                text(f"ALTER TABLE analysis_history ADD COLUMN {col}")
            )
            print(f"✅ Added column: {col}")
        except Exception as e:
            print(f"⚠️ Skipped {col} — {e}")
