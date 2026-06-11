import sqlite3
import os
db_path = os.path.join(os.path.dirname(__file__), 'neurahire.db')
conn = sqlite3.connect(db_path)
c = conn.cursor()
c.execute("SELECT id, email, password FROM users WHERE email='eahiyaazad@gmail.com'")
print(c.fetchone())
