
import psycopg2
from app import get_db

try:
    conn = get_db()
    cur = conn.cursor()
    cur.execute("UPDATE agents SET status='active' WHERE status != 'active'")
    updated_rows = cur.rowcount
    conn.commit()
    print(f"Reactivated {updated_rows} agents.")
except Exception as e:
    print(f"Error: {e}")
finally:
    if 'conn' in locals():
        conn.close()
