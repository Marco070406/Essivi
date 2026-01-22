from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import (
    JWTManager, create_access_token,
    jwt_required, get_jwt_identity
)
from datetime import timedelta
import psycopg2
from psycopg2.extras import RealDictCursor
import bcrypt
import os
import json
import sys
sys.path.insert(0, os.path.dirname(__file__))

# ==================== APP ====================

app = Flask(__name__)

# ✅ CORS compatible Next.js
CORS(
    app,
    resources={r"/api/*": {"origins": "*"}},
    supports_credentials=True
)

# ==================== JWT ====================

app.config["JWT_SECRET_KEY"] = os.getenv(
    "JWT_SECRET", "essivi-super-secret-key"
)
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(days=30)
app.config["JWT_HEADER_TYPE"] = "Bearer"

jwt = JWTManager(app)

# ==================== IMPORT BLUEPRINTS ====================

from routes.integrations import gps_bp, sms_bp, notif_bp

app.register_blueprint(gps_bp)
app.register_blueprint(sms_bp)
app.register_blueprint(notif_bp)

# ==================== DATABASE ====================

def get_db():
    return psycopg2.connect(
        host=os.getenv("DB_HOST", "postgres"),   # ⚠️ docker = postgres
        database=os.getenv("DB_NAME", "essivi"),
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD", "1234")
    )

# ==================== AUTH ====================

@app.route("/api/v1/auth/register", methods=["POST"])
def register():
    data = request.get_json()
    required = ["name", "email", "phone", "password"]

    if not data or not all(k in data for k in required):
        return jsonify({"error": "Données manquantes"}), 400

    password_hash = bcrypt.hashpw(
        data["password"].encode(),
        bcrypt.gensalt()
    ).decode()

    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    try:
        cur.execute("""
            INSERT INTO agents (name, email, phone, password_hash)
            VALUES (%s, %s, %s, %s)
            RETURNING id, name, email, role
        """, (
            data["name"],
            data["email"],
            data["phone"],
            password_hash
        ))

        agent = cur.fetchone()
        conn.commit()

        token = create_access_token(identity=str(agent["id"]))

        return jsonify({
            "access_token": token,
            "agent": agent
        }), 201

    except psycopg2.IntegrityError:
        conn.rollback()
        return jsonify({"error": "Email ou téléphone déjà utilisé"}), 409
    finally:
        cur.close()
        conn.close()


@app.route("/api/v1/auth/login", methods=["POST"])
def login():
    data = request.get_json()

    if not data or "email" not in data or "password" not in data:
        return jsonify({"error": "Email et mot de passe requis"}), 400

    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    try:
        cur.execute(
            "SELECT id, name, email, password_hash, role FROM agents WHERE email=%s",
            (data["email"],)
        )
        agent = cur.fetchone()

        if not agent or not bcrypt.checkpw(
            data["password"].encode(),
            agent["password_hash"].encode()
        ):
            return jsonify({"error": "Identifiants invalides"}), 401

        token = create_access_token(identity=str(agent["id"]))

        return jsonify({
            "access_token": token,
            "agent": {
                "id": agent["id"],
                "name": agent["name"],
                "email": agent["email"],
                "role": agent["role"]
            }
        }), 200
    finally:
        cur.close()
        conn.close()


@app.route("/api/v1/auth/client-login", methods=["POST"])
def client_login():
    data = request.get_json()

    if not data or "phone" not in data or "pin" not in data:
        return jsonify({"error": "Téléphone et PIN requis"}), 400

    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    try:
        cur.execute(
            "SELECT id, name, phone, pin_hash FROM clients WHERE phone=%s",
            (data["phone"],)
        )
        client = cur.fetchone()

        if not client or not bcrypt.checkpw(
            data["pin"].encode(),
            client["pin_hash"].encode()
        ):
            return jsonify({"error": "Identifiants invalides"}), 401

        token = create_access_token(identity=f"client_{client['id']}")

        return jsonify({
            "access_token": token,
            "client": {
                "id": client["id"],
                "name": client["name"],
                "phone": client["phone"]
            }
        }), 200
    finally:
        cur.close()
        conn.close()

# ==================== AGENTS ====================

@app.route("/api/v1/agents", methods=["GET"])
@jwt_required()
def list_agents():
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute("""
            SELECT id, name, email, phone, role,
                   tricycle_id, status, created_at
            FROM agents
            ORDER BY created_at DESC
        """)
        return jsonify(cur.fetchall()), 200
    finally:
        cur.close()
        conn.close()

# ==================== CLIENTS ====================

@app.route("/api/v1/clients", methods=["GET"])
@jwt_required()
def list_clients():
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute("""
            SELECT id, name, phone, contact_person,
                   location, credit, status, created_at
            FROM clients
            ORDER BY created_at DESC
        """)
        return jsonify(cur.fetchall()), 200
    finally:
        cur.close()
        conn.close()

@app.route("/api/v1/clients", methods=["POST"])
@jwt_required()
def create_client():
    data = request.get_json()
    required = ["name", "phone", "contact_person", "location"]
    
    if not data or not all(k in data for k in required):
        return jsonify({"error": "Données manquantes"}), 400

    # Default PIN 1234
    pin_hash = bcrypt.hashpw("1234".encode(), bcrypt.gensalt()).decode()

    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    try:
        cur.execute("""
            INSERT INTO clients (name, phone, contact_person, location, pin_hash)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING id, name, phone, contact_person, location
        """, (
            data["name"],
            data["phone"],
            data["contact_person"],
            data["location"],
            pin_hash
        ))
        
        client = cur.fetchone()
        conn.commit()
        return jsonify(client), 201
    except psycopg2.IntegrityError:
        conn.rollback()
        return jsonify({"error": "Téléphone déjà utilisé"}), 409
    finally:
        cur.close()
        conn.close()

# ==================== ORDERS ====================

@app.route("/api/v1/orders", methods=["GET"])
@jwt_required()
def list_orders():
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute("""
            SELECT o.id, c.name as client_name, o.items, 
                   o.total_amount, o.delivery_date, o.status, o.created_at
            FROM orders o
            JOIN clients c ON o.client_id = c.id
            ORDER BY o.created_at DESC
        """)
        return jsonify(cur.fetchall()), 200
    finally:
        cur.close()
        conn.close()


@app.route("/api/v1/orders", methods=["POST"])
@jwt_required()
def create_order():
    data = request.get_json()
    user_identity = get_jwt_identity()
    required = ["client_id", "items", "total_amount"]

    if not data or not all(k in data for k in required):
        return jsonify({"error": "Données manquantes"}), 400

    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    try:
        cur.execute("""
            INSERT INTO orders (client_id, items, total_amount, delivery_date, status)
            VALUES (%s, %s, %s, %s, 'pending')
            RETURNING id, client_id, items, total_amount, status, created_at
        """, (
            data["client_id"],
            json.dumps(data["items"]),
            data["total_amount"],
            data.get("delivery_date")
        ))

        order = cur.fetchone()
        conn.commit()
        return jsonify(order), 201
    finally:
        cur.close()
        conn.close()


@app.route("/api/v1/orders/<int:order_id>", methods=["GET"])
@jwt_required()
def get_order(order_id):
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute("""
            SELECT o.id, o.client_id, c.name as client_name, o.items, 
                   o.total_amount, o.delivery_date, o.status, o.notes, o.created_at
            FROM orders o
            JOIN clients c ON o.client_id = c.id
            WHERE o.id = %s
        """, (order_id,))
        order = cur.fetchone()
        
        if not order:
            return jsonify({"error": "Commande non trouvée"}), 404
        
        return jsonify(order), 200
    finally:
        cur.close()
        conn.close()


@app.route("/api/v1/orders/<int:order_id>", methods=["PUT"])
@jwt_required()
def update_order(order_id):
    data = request.get_json()
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    
    try:
        # Build update query dynamically
        updates = []
        values = []
        allowed_fields = ["status", "delivery_date", "notes"]
        
        for field in allowed_fields:
            if field in data:
                updates.append(f"{field} = %s")
                values.append(data[field])
        
        if not updates:
            return jsonify({"error": "Aucune donnée à mettre à jour"}), 400
        
        values.append(order_id)
        
        cur.execute(f"""
            UPDATE orders SET {", ".join(updates)}, updated_at = NOW()
            WHERE id = %s
            RETURNING id, client_id, items, total_amount, status, created_at
        """, values)
        
        order = cur.fetchone()
        conn.commit()
        
        return jsonify(order or {"error": "Commande non trouvée"}), 200
    finally:
        cur.close()
        conn.close()

# ==================== DELIVERIES ====================

@app.route("/api/v1/deliveries", methods=["GET"])
@jwt_required()
def list_deliveries():
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute("""
            SELECT d.id, a.name as agent_name, c.name as client_name,
                   d.amount, d.status, d.created_at
            FROM deliveries d
            JOIN agents a ON d.agent_id = a.id
            JOIN clients c ON d.client_id = c.id
            ORDER BY d.created_at DESC
        """)
        return jsonify(cur.fetchall()), 200
    finally:
        cur.close()
        conn.close()


@app.route("/api/v1/deliveries", methods=["POST"])
@jwt_required()
def create_delivery():
    data = request.get_json()
    user_identity = get_jwt_identity()
    required = ["agent_id", "client_id", "amount"]

    if not data or not all(k in data for k in required):
        return jsonify({"error": "Données manquantes"}), 400

    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)

    try:
        cur.execute("""
            INSERT INTO deliveries (agent_id, client_id, amount, status)
            VALUES (%s, %s, %s, 'pending')
            RETURNING id, agent_id, client_id, amount, status, created_at
        """, (
            data["agent_id"],
            data["client_id"],
            data["amount"]
        ))

        delivery = cur.fetchone()
        conn.commit()
        return jsonify(delivery), 201
    finally:
        cur.close()
        conn.close()


@app.route("/api/v1/deliveries/<int:delivery_id>", methods=["GET"])
@jwt_required()
def get_delivery(delivery_id):
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute("""
            SELECT d.id, d.agent_id, a.name as agent_name, d.client_id, c.name as client_name,
                   d.amount, d.latitude, d.longitude, d.distance_validated, d.status, d.notes, d.created_at
            FROM deliveries d
            JOIN agents a ON d.agent_id = a.id
            JOIN clients c ON d.client_id = c.id
            WHERE d.id = %s
        """, (delivery_id,))
        delivery = cur.fetchone()
        
        if not delivery:
            return jsonify({"error": "Livraison non trouvée"}), 404
        
        return jsonify(delivery), 200
    finally:
        cur.close()
        conn.close()


@app.route("/api/v1/deliveries/<int:delivery_id>", methods=["PUT"])
@jwt_required()
def update_delivery(delivery_id):
    data = request.get_json()
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    
    try:
        updates = []
        values = []
        allowed_fields = ["status", "latitude", "longitude", "distance_validated", "notes", "photo_url", "signature_url"]
        
        for field in allowed_fields:
            if field in data:
                updates.append(f"{field} = %s")
                values.append(data[field])
        
        if not updates:
            return jsonify({"error": "Aucune donnée à mettre à jour"}), 400
        
        values.append(delivery_id)
        
        cur.execute(f"""
            UPDATE deliveries SET {", ".join(updates)}, updated_at = NOW()
            WHERE id = %s
            RETURNING id, agent_id, client_id, amount, status, created_at
        """, values)
        
        delivery = cur.fetchone()
        conn.commit()
        
        return jsonify(delivery or {"error": "Livraison non trouvée"}), 200
    finally:
        cur.close()
        conn.close()

# ==================== HEALTH ====================

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"}), 200

# ==================== RUN ====================

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=os.getenv("DEBUG", "false") == "true"
    )
