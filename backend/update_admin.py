import os
import psycopg2
from dotenv import load_dotenv

load_dotenv()

def get_db():
    return psycopg2.connect(
        host=os.getenv("DB_HOST", "localhost"),
        database=os.getenv("DB_NAME", "essivi"),
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD", "1234")
    )

def update_admin_phone():
    conn = get_db()
    cur = conn.cursor()
    
    phone = "+22891273639"
    admin_email = "admin@essivi.com"
    
    print(f"Assigning {phone} to Admin ({admin_email})...")
    
    # 1. Remove from clients to avoid conflict if any (if they log in with phone)
    cur.execute("DELETE FROM clients WHERE phone = %s", (phone,))
    
    # 2. Update Admin agent
    cur.execute("""
        UPDATE agents 
        SET phone = %s 
        WHERE email = %s OR role = 'admin'
    """, (phone, admin_email))

    conn.commit()
    print("Admin phone updated successfully!")
    
    cur.close()
    conn.close()

if __name__ == "__main__":
    try:
        update_admin_phone()
    except Exception as e:
        print(f"Error: {e}")
