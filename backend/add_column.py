import sqlite3

def add_insights_column():
    try:
        conn = sqlite3.connect('neurahire.db')
        cursor = conn.cursor()
        # Add the insights column as a TEXT (SQLAlchemy JSON maps to TEXT in SQLite)
        cursor.execute("ALTER TABLE intelligence_metadata ADD COLUMN insights TEXT")
        conn.commit()
        conn.close()
        print("Successfully added 'insights' column to 'intelligence_metadata' table.")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    add_insights_column()
