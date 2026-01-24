import os
import psycopg2
import bcrypt
from dotenv import load_dotenv

load_dotenv()

def get_db():
    return psycopg2.connect(
        host=os.getenv("DB_HOST", "localhost"),
        database=os.getenv("DB_NAME", "essivi"),
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD", "1234")
    )

def add_user_client():
    conn = get_db()
    cur = conn.cursor()
    
    phone = "91273639" # Common format in DB without +228 for matching
    full_phone = "+22891273639"
    name = "Client Utilisateur"
    pin = "1234"
    pin_hash = bcrypt.hashpw(pin.encode(), bcrypt.gensalt()).decode()
    
    print(f"Adding client with phone: {full_phone}...")
    
    # Try both formats to be sure
    cur.execute("""
        INSERT INTO clients (name, phone, pin_hash, status)
        VALUES (%s, %s, %s, 'active')
        ON CONFLICT (phone) DO UPDATE SET pin_hash = EXCLUDED.pin_hash
    """, (name, full_phone, pin_hash))

    conn.commit()
    print("User client added successfully!")
    
    cur.close()
    conn.close()

if __name__ == "__main__":
    try:
        add_user_client()
    except Exception as e:
        print(f"Error: {e}")
