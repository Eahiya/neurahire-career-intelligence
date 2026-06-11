from sqlalchemy import text
from app.database import engine

commands = [
    # User Monetization
    "ALTER TABLE users ADD COLUMN subscription_tier VARCHAR DEFAULT 'free' NOT NULL",
    "ALTER TABLE users ADD COLUMN ai_credits INTEGER DEFAULT 100 NOT NULL",
    # CareerMemory expansion
    "ALTER TABLE career_memories ADD COLUMN target_companies JSON",
    "ALTER TABLE career_memories ADD COLUMN recurring_weaknesses JSON",
]

with engine.connect() as conn:
    with conn.begin():
        for cmd in commands:
            try:
                conn.execute(text(cmd))
                print(f"Executed: {cmd}")
            except Exception as e:
                print(f"Skipped: {cmd} - {e}")
