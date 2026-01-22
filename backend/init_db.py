import os
import psycopg2

# 🔹 Configuration DB
DB_HOST = os.getenv('DB_HOST', 'localhost')
DB_NAME = os.getenv('DB_NAME', 'essivi')
DB_USER = os.getenv('DB_USER', 'postgres')
DB_PASSWORD = os.getenv('DB_PASSWORD', '1234')
DB_PORT = os.getenv('DB_PORT', 5432)

# 🔹 Connexion
try:
    conn = psycopg2.connect(
        host=localhost,
        database=essivi,
        user=postgres,
        password=1234,
        port=5432
    )
except Exception as e:
    print("❌ Impossible de se connecter à la DB :", e)
    exit(1)

cur = conn.cursor()

# 🔹 Lire et exécuter schema.sql
with open("schema.sql", "r", encoding="utf-8") as f:
    sql_commands = f.read()

try:
    cur.execute(sql_commands)
    conn.commit()
    print("✅ Base de données initialisée avec succès !")
except Exception as e:
    print("❌ Erreur lors de l'initialisation :", e)
finally:
    cur.close()
    conn.close()
