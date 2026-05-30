# backend/migrate_db.py
import sqlite3
import os

# Path to your SQLite DB (based on database.py)
db_path = os.path.join(os.path.dirname(__file__), "neurahire.db")

if not os.path.exists(db_path):
    print(f"❌ Database not found at: {db_path}")
    exit(1)

print(f"🧠 Using database: {db_path}")

# Connect to DB
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Helper to safely add a column if missing
def add_column_if_missing(table, column, col_type):
    cursor.execute(f"PRAGMA table_info({table});")
    columns = [col[1] for col in cursor.fetchall()]
    if column not in columns:
        cursor.execute(f"ALTER TABLE {table} ADD COLUMN {column} {col_type};")
        print(f"✅ Added column: {column}")
    else:
        print(f"⚙️ Column already exists: {column}")

try:
    add_column_if_missing("analysis_history", "similarity_score", "REAL")
    add_column_if_missing("analysis_history", "ai_score", "REAL")

    conn.commit()
    print("🎉 Migration completed successfully.")
except Exception as e:
    print(f"❌ Migration failed: {e}")
finally:
    conn.close()
