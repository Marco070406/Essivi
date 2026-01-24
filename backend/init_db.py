import os
import psycopg2
from dotenv import load_dotenv

load_dotenv()

# 🔹 Configuration DB
DB_HOST = os.getenv('DB_HOST', 'localhost')
DB_NAME = os.getenv('DB_NAME', 'essivi')
DB_USER = os.getenv('DB_USER', 'postgres')
DB_PASSWORD = os.getenv('DB_PASSWORD', '1234')
DB_PORT = os.getenv('DB_PORT', 5432)

# 🔹 Connexion
try:
    conn = psycopg2.connect(
        host=DB_HOST,
        database=DB_NAME,
        user=DB_USER,
        password=DB_PASSWORD,
        port=DB_PORT
    )
except Exception as e:
    print("❌ Impossible de se connecter à la DB :", e)
    exit(1)

cur = conn.cursor()

# 🔹 Lire et exécuter schema.sql
with open("schema.sql", "r", encoding="utf-8") as f:
    sql_commands = f.read()

# 🔹 Lire et exécuter migration sécurité
with open("migrations/002_security_audit.sql", "r", encoding="utf-8") as f:
    sql_commands += "\n" + f.read()

# 🔹 Lire et exécuter migration 2FA
with open("migrations/003_2fa_schema.sql", "r", encoding="utf-8") as f:
    sql_commands += "\n" + f.read()

# 🔹 Lire et exécuter migration Sessions
with open("migrations/004_sessions.sql", "r", encoding="utf-8") as f:
    sql_commands += "\n" + f.read()

# 🔹 Lire et exécuter migration User Sessions
with open("migrations/005_user_sessions.sql", "r", encoding="utf-8") as f:
    sql_commands += "\n" + f.read()

try:
    cur.execute(sql_commands)
    conn.commit()
    print("✅ Base de données initialisée avec succès !")
except Exception as e:
    print("❌ Erreur lors de l'initialisation :", e)
finally:
    cur.close()
    conn.close()
