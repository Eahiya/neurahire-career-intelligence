import os
import sqlite3
from app.db.models import Base
from app.database import engine

DB_PATH = os.path.join(os.path.dirname(__file__), "neurahire.db")

def rebuild_analysis_history():
    print(f"🧠 Using database: {DB_PATH}")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # Drop the table if it exists
    cursor.execute("DROP TABLE IF EXISTS analysis_history;")
    conn.commit()
    conn.close()

    # Recreate using SQLAlchemy models
    Base.metadata.create_all(bind=engine)
    print("✅ analysis_history table rebuilt successfully!")

if __name__ == "__main__":
    rebuild_analysis_history()
