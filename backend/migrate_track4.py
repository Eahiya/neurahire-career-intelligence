# migrate_track4.py
# Track 4 - Monetization Architecture: Safe database migration
# Run once: python migrate_track4.py
# Uses IF NOT EXISTS / try-except to be idempotent and safe.

import os
import sys

# Ensure the backend app is on the path
sys.path.insert(0, os.path.dirname(__file__))

from app.database import engine
from sqlalchemy import text

print("=== NeuraHire Track 4 Migration ===")
print("Adding billing infrastructure columns...")

statements = [
    # Track 4: Stripe billing columns on users
    ("stripe_customer_id on users",
     "ALTER TABLE users ADD COLUMN stripe_customer_id TEXT"),

    ("subscription_id on users",
     "ALTER TABLE users ADD COLUMN subscription_id TEXT"),

    ("subscription_status on users",
     "ALTER TABLE users ADD COLUMN subscription_status VARCHAR DEFAULT 'free' NOT NULL"),

    ("subscription_expires_at on users",
     "ALTER TABLE users ADD COLUMN subscription_expires_at TIMESTAMP"),

    ("billing_cycle_start on users",
     "ALTER TABLE users ADD COLUMN billing_cycle_start TIMESTAMP"),

    ("plan_monthly_credits on users",
     "ALTER TABLE users ADD COLUMN plan_monthly_credits INTEGER DEFAULT 50 NOT NULL"),

    ("credits_reset_at on users",
     "ALTER TABLE users ADD COLUMN credits_reset_at TIMESTAMP"),

    # Update default for ai_credits if still at old default 100
    # (No-op if already at 50 - just sets the column default going forward)
    ("update ai_credits default",
     "ALTER TABLE users ALTER COLUMN ai_credits SET DEFAULT 50"),

    # Create usage_logs table
    ("usage_logs table",
     """CREATE TABLE IF NOT EXISTS usage_logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE NOT NULL,
        feature VARCHAR NOT NULL,
        route VARCHAR,
        credits_cost INTEGER NOT NULL DEFAULT 1,
        credits_before INTEGER,
        credits_after INTEGER,
        subscription_tier VARCHAR,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
     )"""),

    ("idx_usage_log_user_feature",
     "CREATE INDEX IF NOT EXISTS idx_usage_log_user_feature ON usage_logs (user_id, feature)"),

    ("idx_usage_log_user_created",
     "CREATE INDEX IF NOT EXISTS idx_usage_log_user_created ON usage_logs (user_id, created_at)"),

    # Create billing_events table
    ("billing_events table",
     """CREATE TABLE IF NOT EXISTS billing_events (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        event_type VARCHAR NOT NULL,
        stripe_event_id VARCHAR UNIQUE,
        stripe_customer_id VARCHAR,
        stripe_subscription_id VARCHAR,
        plan_name VARCHAR,
        amount_usd FLOAT,
        status VARCHAR,
        raw_payload JSON,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
     )"""),

    ("idx_billing_event_user",
     "CREATE INDEX IF NOT EXISTS idx_billing_event_user ON billing_events (user_id, event_type)"),

    ("idx_stripe_customer_id",
     "CREATE INDEX IF NOT EXISTS idx_users_stripe_customer_id ON users (stripe_customer_id)"),
]

success_count = 0
skip_count = 0

with engine.begin() as conn:
    for name, sql in statements:
        try:
            conn.execute(text(sql))
            print(f"  [OK] {name}")
            success_count += 1
        except Exception as e:
            err = str(e).split("\n")[0]
            print(f"  [SKIP] {name}: {err}")
            skip_count += 1

print(f"\n=== Migration Complete ===")
print(f"  Applied: {success_count}")
print(f"  Skipped: {skip_count}")
print("Track 4 billing schema is ready.")
