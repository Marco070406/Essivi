from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import (
    JWTManager, create_access_token,
    jwt_required, get_jwt_identity, get_jwt, get_jti
)
from datetime import timedelta, datetime
import psycopg2
from psycopg2.extras import RealDictCursor
import bcrypt
import os
import random
from dotenv import load_dotenv
load_dotenv()
import json
import sys
sys.path.insert(0, os.path.dirname(__file__))

# ==================== INTEGRATIONS ====================
from integrations.sms_service import SMSService
from integrations.notification_service import NotificationService
from integrations.email_service import EmailService

sms_handler = SMSService()
notif_handler = NotificationService()
email_handler = EmailService()

# ==================== APP ====================

app = Flask(__name__)

# ✅ Robust CORS configuration
# Allow common development origins explicitly for credentials support
allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    "http://0.0.0.0:3000",
    "http://0.0.0.0:3001"
]

CORS(
    app,
    resources={r"/*": {
        "origins": ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001", "http://127.0.0.1:3001", "http://localhost:3002", "http://127.0.0.1:3002"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization", "X-Requested-With"]
    }},
    supports_credentials=True
)

@app.before_request
def log_request_info():
    app.logger.debug('Headers: %s', request.headers)
    app.logger.debug('Body: %s', request.get_data())
    print(f"\n[DEBUG] {request.method} {request.url}")

# ==================== JWT ====================

app.config["JWT_SECRET_KEY"] = os.getenv(
    "JWT_SECRET", "essivi-super-secret-key"
)
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(days=1) # Default 1 day
app.config["JWT_HEADER_TYPE"] = "Bearer"

jwt = JWTManager(app)

@jwt.token_in_blocklist_loader
def check_if_token_revoked(jwt_header, jwt_payload: dict) -> bool:
    jti = jwt_payload["jti"]
    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("SELECT 1 FROM information_schema.tables WHERE table_name = 'token_blocklist'")
        if not cur.fetchone():
            print("[DB] Creating token_blocklist table...")
            cur.execute("""
                CREATE TABLE token_blocklist (
                    id SERIAL PRIMARY KEY,
                    jti VARCHAR(36) NOT NULL UNIQUE,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                )
            """)
            conn.commit()

        cur.execute("SELECT 1 FROM token_blocklist WHERE jti = %s", (jti,))
        return cur.fetchone() is not None
    except Exception as e:
        print(f"[JWT] Blocklist check error: {e}")
        return False # Default to not revoked to avoid lockout loops
    finally:
        cur.close()
        conn.close()

# Custom JWT Error Handlers
@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):
    return jsonify({"error": "Session expirée", "message": "Votre session a expiré, veuillez vous reconnecter."}), 401

@jwt.invalid_token_loader
def invalid_token_callback(error):
    return jsonify({"error": "Session invalide", "message": "Signature du jeton invalide."}), 401

@jwt.unauthorized_loader
def missing_token_callback(error):
    return jsonify({"error": "Authentification requise", "message": "Jeton d'accès manquant."}), 401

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

# ==================== SECURITY & RATE LIMITING ====================
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

limiter = Limiter(
    get_remote_address,
    app=app,
    default_limits=["10000 per day", "1000 per hour"],  # Much higher limits for development
    storage_uri="memory://"
)

@app.after_request
def add_security_headers(response):
    response.headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'SAMEORIGIN'
    return response

# ==================== AUTH ====================

def log_attempt(conn, ip, email, success):
    try:
        cur = conn.cursor()
        cur.execute("""
            INSERT INTO login_attempts (ip_address, email_or_phone, success)
            VALUES (%s, %s, %s)
        """, (ip, email, success))
        conn.commit()
    except Exception as e:
        print(f"Audit Error: {e}")

def check_lockout(conn, email):
    try:
        cur = conn.cursor(cursor_factory=RealDictCursor)
        # Check failures in last 15 minutes
        cur.execute("""
            SELECT COUNT(*) as failures
            FROM login_attempts
            WHERE email_or_phone = %s 
            AND success = FALSE 
            AND attempt_time > NOW() - INTERVAL '15 minutes'
        """, (email,))
        result = cur.fetchone()
        return result['failures'] >= 5
    except Exception:
        return False

# ==================== 2FA HELPERS ====================

def generate_2fa_code(user_id, user_type):
    code = f"{random.randint(100000, 999999)}"
    expires_at = datetime.now() + timedelta(minutes=5)
    
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        # Clear existing codes for this user
        cur.execute("DELETE FROM two_factor_codes WHERE user_id=%s AND user_type=%s", (user_id, user_type))
        
        cur.execute("""
            INSERT INTO two_factor_codes (user_id, user_type, code, expires_at)
            VALUES (%s, %s, %s, NOW() + INTERVAL '5 minutes')
        """, (user_id, user_type, code))
        
        # Récupération de l'email
        email = None
        if user_type == 'agent':
            cur.execute("SELECT email FROM agents WHERE id=%s", (user_id,))
            row = cur.fetchone()
            if row: email = row['email']

        conn.commit()
        
        # 🟢 SIMULATION: Envoi du code par console
        print("\n" + "!"*60)
        print("  [ VERIFICATION ESSIVI - 2FA ]")
        print(f"  CODE         : {code}")
        print(f"  DESTINATION  : {email} (EMAIL)")
        print(f"  UTILISATEUR  : {user_type} (ID: {user_id})")
        print("!"*60 + "\n")
        
        # 🔵 ENVOI RÉEL via EmailService
        if email:
            email_handler.send_2fa_code(email, code)
        
        return code
    finally:
        cur.close()
        conn.close()

@app.route("/api/v1/auth/verify-2fa", methods=["POST"])
def verify_2fa():
    data = request.get_json()
    required = ["user_id", "user_type", "code"]
    
    if not data or not all(k in data for k in required):
        return jsonify({"error": "Données manquantes"}), 400
    
    user_id = data["user_id"]
    user_type = data["user_type"]
    code = data["code"]
    remember_me = data.get("remember_me", False)
    
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute("""
            SELECT * FROM two_factor_codes 
            WHERE user_id=%s AND user_type=%s AND code=%s 
            AND expires_at > NOW()
        """, (user_id, user_type, code))
        valid_code = cur.fetchone()
        
        if not valid_code:
            return jsonify({"error": "Code invalide ou expiré"}), 401
        
        # All good, cleanup
        cur.execute("DELETE FROM two_factor_codes WHERE user_id=%s AND user_type=%s", (user_id, user_type))
        conn.commit()
        
        # Token lifespan based on Remember Me
        expires = timedelta(days=30) if remember_me else timedelta(days=1)
        
        # Get user info for token
        if user_type == 'agent':
            cur.execute("SELECT id, name, email, role, status FROM agents WHERE id=%s", (user_id,))
            user = cur.fetchone()
            if not user or user.get("status") != "active":
                return jsonify({"error": "Compte inactif ou introuvable"}), 403
            
            token = create_access_token(identity=str(user["id"]), expires_delta=expires)
            jti = get_jti(token)
            
            # Record Session
            cur.execute("""
                INSERT INTO user_sessions (user_id, user_type, jti, user_agent, ip_address, expires_at)
                VALUES (%s, %s, %s, %s, %s, NOW() + %s)
            """, (user_id, 'agent', jti, request.user_agent.string, request.remote_addr, expires))
            conn.commit()

            return jsonify({
                "access_token": token,
                "agent": user
            }), 200
            return jsonify({
                "access_token": token,
                "agent": user
            }), 200
            
    finally:
        cur.close()
        conn.close()

@app.route("/api/v1/auth/logout", methods=["DELETE"])
@jwt_required()
def logout():
    jti = get_jwt()["jti"]
    conn = get_db()
    cur = conn.cursor()
    try:
        # Move JTI to blocklist and remove from active sessions
        cur.execute("INSERT INTO token_blocklist (jti) VALUES (%s)", (jti,))
        cur.execute("DELETE FROM user_sessions WHERE jti = %s", (jti,))
        conn.commit()
        return jsonify({"message": "Déconnexion réussie"}), 200
    finally:
        cur.close()
        conn.close()

@app.route("/api/v1/auth/logout-all", methods=["DELETE"])
@jwt_required()
def logout_all():
    identity = get_jwt_identity()
    user_type = 'client' if identity.startswith('client_') else 'agent'
    user_id = int(identity.split('_')[-1]) if '_' in str(identity) else int(identity)
    
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        # Get all JTIs for this user and move to blocklist
        cur.execute("SELECT jti FROM user_sessions WHERE user_id = %s AND user_type = %s", (user_id, user_type))
        sessions = cur.fetchall()
        
        jtis = [s['jti'] for s in sessions]
        
        if jtis:
            # Batch insert into blocklist
            cur.executemany("INSERT INTO token_blocklist (jti) VALUES (%s) ON CONFLICT DO NOTHING", [(j,) for j in jtis])
            cur.execute("DELETE FROM user_sessions WHERE user_id = %s AND user_type = %s", (user_id, user_type))
            conn.commit()
            
        return jsonify({"message": "Toutes les sessions ont été fermées"}), 200
    finally:
        cur.close()
        conn.close()

@app.route("/api/v1/auth/resend-2fa", methods=["POST"])
def resend_2fa():
    data = request.get_json()
    if not data or "user_id" not in data or "user_type" not in data:
        return jsonify({"error": "Données manquantes"}), 400
    
    generate_2fa_code(data["user_id"], data["user_type"])
    return jsonify({"message": "Nouveau code envoyé"}), 200


@app.route("/api/v1/auth/register", methods=["POST"])
def register():
    # ... existing register code ...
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


@app.route("/api/v1/auth/unified-login", methods=["POST"])
@limiter.limit("100 per minute")  # Increased for development
def unified_login():
    data = request.get_json()
    ip = request.remote_addr

    if not data or "identifier" not in data or "secret" not in data:
        return jsonify({"error": "Identifiant et code secret requis"}), 400

    identifier = data["identifier"].strip().replace(" ", "")
    secret = data["secret"]
    conn = get_db()
    
    # Check lockout
    if check_lockout(conn, identifier):
        conn.close()
        return jsonify({"error": "Trop de tentatives. Réessayez dans 15 minutes."}), 429

    cur = conn.cursor(cursor_factory=RealDictCursor)

    try:
        # 1. Search in AGENTS (Email or Phone)
        cur.execute("""
            SELECT id, name, email, phone, password_hash, role, status 
            FROM agents 
            WHERE email = %s OR REPLACE(phone, ' ', '') = %s
        """, (identifier, identifier))
        agent = cur.fetchone()

        if agent:
            if bcrypt.checkpw(secret.encode(), agent["password_hash"].encode()):
                if agent.get("status") != "active":
                    return jsonify({"error": "Vous n'êtes pas autorisé à vous connecter. Votre compte est inactif."}), 403
                
                log_attempt(conn, ip, identifier, True)
                generate_2fa_code(agent["id"], "agent")
                return jsonify({
                    "two_factor_required": True,
                    "user_id": agent["id"],
                    "user_type": "agent",
                    "message": "Code envoyé"
                }), 200
            else:
                log_attempt(conn, ip, identifier, False)

        return jsonify({"error": "Identifiants invalides"}), 401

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

@app.route("/api/v1/agents", methods=["POST"])
@jwt_required()
def create_agent():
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
            INSERT INTO agents (name, email, phone, password_hash, role, status, tricycle_id)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            RETURNING id, name, email, phone, role, tricycle_id, status, created_at
        """, (
            data["name"],
            data["email"],
            data["phone"],
            password_hash,
            data.get("role", "agent"),
            data.get("status", "active"),
            data.get("tricycle_id")
        ))
        
        agent = cur.fetchone()
        conn.commit()
        return jsonify(agent), 201
    except psycopg2.IntegrityError:
        conn.rollback()
        return jsonify({"error": "Email ou téléphone déjà utilisé"}), 409
    finally:
        cur.close()
        conn.close()

@app.route("/api/v1/agents/<int:agent_id>", methods=["PUT"])
@jwt_required()
def update_agent(agent_id):
    data = request.get_json()
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        # Build update query
        updates = []
        values = []
        allowed = ["name", "email", "phone", "role", "tricycle_id", "status"]
        
        for field in allowed:
            if field in data:
                updates.append(f"{field} = %s")
                values.append(data[field])
                
        # Handle password separately if provided
        if "password" in data and data["password"]:
             password_hash = bcrypt.hashpw(
                data["password"].encode(),
                bcrypt.gensalt()
            ).decode()
             updates.append("password_hash = %s")
             values.append(password_hash)

        if not updates:
            return jsonify({"error": "Aucune donnée à mettre à jour"}), 400
            
        values.append(agent_id)
        
        cur.execute(f"""
            UPDATE agents SET {", ".join(updates)}, updated_at = NOW()
            WHERE id = %s
            RETURNING id, name, email, phone, role, tricycle_id, status, created_at
        """, values)
        
        updated_agent = cur.fetchone()
        conn.commit()
        
        if not updated_agent:
            return jsonify({"error": "Agent non trouvé"}), 404
            
        return jsonify(updated_agent), 200
    except psycopg2.IntegrityError:
        conn.rollback()
        return jsonify({"error": "Email ou téléphone déjà utilisé"}), 409
    finally:
        cur.close()
        conn.close()

@app.route("/api/v1/agents/<int:agent_id>", methods=["DELETE"])

@jwt_required()
def delete_agent(agent_id):
    conn = get_db()
    cur = conn.cursor()
    try:
        # Check if agent exists
        cur.execute("SELECT id FROM agents WHERE id = %s", (agent_id,))
        if not cur.fetchone():
            return jsonify({"error": "Agent non trouvé"}), 404
            
        cur.execute("DELETE FROM agents WHERE id = %s", (agent_id,))
        conn.commit()
        return jsonify({"message": "Agent supprimé avec succès"}), 200
    except psycopg2.IntegrityError:
        # Probable dependency (orders, etc.)
        conn.rollback()
        # Soft delete instead
        cur.execute("UPDATE agents SET status = 'deleted' WHERE id = %s", (agent_id,))
        conn.commit()
        return jsonify({"message": "Agent désactivé (liens existants)"}), 200
    finally:
        cur.close()
        conn.close()


# ==================== GPS TRACKING ====================

@app.route("/api/v1/gps/live-positions", methods=["GET"])
@jwt_required()
def get_live_gps_positions():
    """Get latest GPS positions for all active agents (within last 30 minutes)"""
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute("""
            SELECT DISTINCT ON (g.agent_id) 
                g.agent_id, 
                g.latitude::FLOAT, 
                g.longitude::FLOAT, 
                g.accuracy,
                g.speed,
                g.created_at as last_update,
                a.name, 
                a.role, 
                a.status,
                a.tricycle_id,
                a.phone
            FROM gps_logs g
            JOIN agents a ON a.id = g.agent_id
            WHERE g.created_at >= NOW() - INTERVAL '2 hours'
              AND a.status = 'active'
            ORDER BY g.agent_id, g.created_at DESC
        """)
        positions = cur.fetchall()
        return jsonify(positions), 200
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
    identity = get_jwt_identity()
    user_type = 'client' if identity.startswith('client_') else 'agent'
    
    # If client is logged in, use their ID from token
    if user_type == 'client':
        client_id = int(identity.replace('client_', ''))
    else:
        # Agent/Admin must provide client_id
        if not data or "client_id" not in data:
            return jsonify({"error": "client_id requis"}), 400
        client_id = data["client_id"]

    required = ["items", "total_amount"]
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
            client_id,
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
@app.route("/api/v1/orders/my", methods=["GET"])
@jwt_required()
def list_my_orders():
    identity = get_jwt_identity()
    user_type = 'client' if identity.startswith('client_') else 'agent'
    
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        if user_type == 'client':
            client_id = int(identity.replace('client_', ''))
            cur.execute("""
                SELECT id, items, total_amount, delivery_date, status, created_at
                FROM orders
                WHERE client_id = %s
                ORDER BY created_at DESC
            """, (client_id,))
        else:
            agent_id = int(identity)
            cur.execute("""
                SELECT o.id, c.name as client_name, c.location as client_location, 
                       o.items, o.total_amount, o.delivery_date, o.status, o.created_at
                FROM orders o
                JOIN clients c ON o.client_id = c.id
                WHERE o.agent_id = %s AND o.status IN ('assigned', 'in_transit')
                ORDER BY o.created_at DESC
            """, (agent_id,))
            
        return jsonify(cur.fetchall()), 200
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
        allowed_fields = ["status", "delivery_date", "notes", "agent_id"]
        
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
        
        if order:
            # Notifications logic
            if "agent_id" in data:
                # Get client name for the notification
                cur.execute("SELECT name FROM clients WHERE id = %s", (order['client_id'],))
                client_name = cur.fetchone()['name']
                notif_handler.notify_new_order_assigned(order['id'], data['agent_id'], client_name)
            
            if "status" in data:
                status_label = {
                    'pending': 'En attente',
                    'assigned': 'Assignée (En préparation)',
                    'in_transit': 'En cours de livraison',
                    'delivered': 'Livrée',
                    'cancelled': 'Annulée'
                }.get(data['status'], data['status'])
                
                notif_handler.create_notification(
                    order['client_id'], 'client', 
                    'Mise à jour de votre commande', 
                    f"Le statut de votre commande #{order['id']} est passé à : {status_label}"
                )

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
@app.route("/api/v1/deliveries/my", methods=["GET"])
@jwt_required()
def list_my_deliveries():
    identity = get_jwt_identity()
    if identity.startswith('client_'):
        return jsonify({"error": "Accès réservé aux agents"}), 403
        
    agent_id = int(identity)
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute("""
            SELECT d.id, c.name as client_name, d.amount, d.status, d.created_at
            FROM deliveries d
            JOIN clients c ON d.client_id = c.id
            WHERE d.agent_id = %s
            ORDER BY d.created_at DESC
        """, (agent_id,))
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
        
        if delivery:
            # Fetch agent name for notification
            cur.execute("SELECT name FROM agents WHERE id = %s", (delivery['agent_id'],))
            agent_row = cur.fetchone()
            agent_name = agent_row['name'] if agent_row else "Un agent"
            
            notif_handler.notify_delivery_completed(
                delivery['id'], 
                delivery['client_id'], 
                agent_name, 
                delivery['amount']
            )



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

# ==================== SETTINGS ====================

def setup_settings_table():
    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("""
            CREATE TABLE IF NOT EXISTS system_settings (
                key VARCHAR(50) PRIMARY KEY,
                value JSONB NOT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.commit()
    except Exception as e:
        print(f"Error setting up settings table: {e}")
    finally:
        cur.close()
        conn.close()

def setup_audit_logs_table():
    conn = get_db()
    cur = conn.cursor()
    try:
        cur.execute("""
            CREATE TABLE IF NOT EXISTS audit_logs (
                id SERIAL PRIMARY KEY,
                user_name VARCHAR(100),
                action VARCHAR(100),
                resource VARCHAR(100),
                details TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.commit()
    except Exception as e:
        print(f"Error setting up audit logs table: {e}")
    finally:
        cur.close()
        conn.close()

def log_activity(user_name, action, resource, details=""):
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute("""
            INSERT INTO audit_logs (user_name, action, resource, details)
            VALUES (%s, %s, %s, %s)
        """, (user_name, action, resource, details))
        conn.commit()
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Failed to log activity: {e}")

# Run setups once
setup_settings_table()
setup_audit_logs_table()

@app.route("/api/v1/settings", methods=["GET"])
@jwt_required()
def get_settings():
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute("SELECT key, value FROM system_settings")
        rows = cur.fetchall()
        
        # Convert list of rows to single dict
        settings = {}
        for row in rows:
            settings[row['key']] = row['value']
            
        return jsonify(settings), 200
    finally:
        cur.close()
        conn.close()

@app.route("/api/v1/settings", methods=["PUT"])
@jwt_required()
def update_settings():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Données manquantes"}), 400
        
    conn = get_db()
    cur = conn.cursor()
    try:
        for key, value in data.items():
            cur.execute("""
                INSERT INTO system_settings (key, value, updated_at)
                VALUES (%s, %s, NOW())
                ON CONFLICT (key) 
                DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
            """, (key, json.dumps(value)))
            
        conn.commit()
        return jsonify({"message": "Paramètres mis à jour"}), 200
    finally:
        cur.close()
        conn.close()

@app.route("/api/v1/logs/connections", methods=["GET"])
@jwt_required()
def get_connection_logs():
    """Get history of connection attempts"""
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute("""
            SELECT 
                id, 
                email_or_phone as user, 
                'Admin' as role, -- Mock role for now
                ip_address as ip, 
                CASE WHEN success THEN 'success' ELSE 'failed' END as status,
                TO_CHAR(attempt_time, 'DD Mon YYYY, HH24:MI') as time
            FROM login_attempts
            ORDER BY attempt_time DESC
            LIMIT 50
        """)
        logs = cur.fetchall()
        return jsonify(logs), 200
    finally:
        cur.close()
        conn.close()

@app.route("/api/v1/logs/activity", methods=["GET"])
@jwt_required()
def get_activity_logs():
    print("\n>>> Incoming request: GET /api/v1/logs/activity")
    """Get dynamic activity audit trail"""
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute("""
            SELECT 
                id, 
                action, 
                resource, 
                user_name as user, 
                TO_CHAR(created_at, 'DD Mon YYYY, HH24:MI') as time,
                details
            FROM audit_logs
            ORDER BY created_at DESC
            LIMIT 50
        """)
        logs = cur.fetchall()
        return jsonify(logs), 200
    finally:
        cur.close()
        conn.close()


# ==================== REPORTS ====================

@app.route("/api/v1/reports/stats", methods=["GET"])
@jwt_required()
def get_report_stats():
    """Get statistics for reports dashboard"""
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        # Get current month revenue
        cur.execute("""
            SELECT COALESCE(SUM(amount), 0) as total
            FROM deliveries
            WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE)
              AND status = 'completed'
        """)
        current_revenue = cur.fetchone()['total']
        
        # Get last month revenue for comparison
        cur.execute("""
            SELECT COALESCE(SUM(amount), 0) as total
            FROM deliveries
            WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
              AND created_at < DATE_TRUNC('month', CURRENT_DATE)
              AND status = 'completed'
        """)
        last_revenue = cur.fetchone()['total']
        revenue_change = ((current_revenue - last_revenue) / last_revenue * 100) if last_revenue > 0 else 0
        
        # Get completed deliveries this month
        cur.execute("""
            SELECT COUNT(*) as count
            FROM deliveries
            WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE)
              AND status = 'completed'
        """)
        current_deliveries = cur.fetchone()['count']
        
        # Get last month deliveries
        cur.execute("""
            SELECT COUNT(*) as count
            FROM deliveries
            WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
              AND created_at < DATE_TRUNC('month', CURRENT_DATE)
              AND status = 'completed'
        """)
        last_deliveries = cur.fetchone()['count']
        deliveries_change = ((current_deliveries - last_deliveries) / last_deliveries * 100) if last_deliveries > 0 else 0
        
        # Get agent performance (success rate)
        cur.execute("""
            SELECT 
                COUNT(*) FILTER (WHERE status = 'completed') as completed,
                COUNT(*) as total
            FROM deliveries
            WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE)
        """)
        perf = cur.fetchone()
        success_rate = (perf['completed'] / perf['total'] * 100) if perf['total'] > 0 else 0
        
        # Get new clients this month
        cur.execute("""
            SELECT COUNT(*) as count
            FROM clients
            WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE)
        """)
        current_clients = cur.fetchone()['count']
        
        # Get last month clients
        cur.execute("""
            SELECT COUNT(*) as count
            FROM clients
            WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
              AND created_at < DATE_TRUNC('month', CURRENT_DATE)
        """)
        last_clients = cur.fetchone()['count']
        clients_change = ((current_clients - last_clients) / last_clients * 100) if last_clients > 0 else 0
        
        return jsonify({
            "revenue": {
                "total": float(current_revenue),
                "change_percent": round(revenue_change, 1)
            },
            "deliveries": {
                "completed": current_deliveries,
                "change_percent": round(deliveries_change, 1)
            },
            "agent_performance": {
                "success_rate": round(success_rate, 1)
            },
            "new_clients": {
                "count": current_clients,
                "change_percent": round(clients_change, 1)
            }
        }), 200
    finally:
        cur.close()
        conn.close()

@app.route("/api/v1/reports/send-email", methods=["POST"])
@jwt_required()
def send_report_email():
    """Send report statistics by email"""
    data = request.get_json()
    if not data or 'email' not in data or 'data' not in data:
        return jsonify({"error": "Email et données requis"}), 400
    
    target_email = data['email']
    report_data = data['data']
    
    subject = f"ESSIVI - Rapport de Statistiques ({datetime.now().strftime('%d/%m/%Y')})"
    
    body = f"""
Bonjour,

Veuillez trouver ci-dessous le rapport de statistiques pour ESSIVI généré le {datetime.now().strftime('%d/%m/%Y à %H:%M')}.

RÉSUMÉ DU MOIS :
----------------
- Chiffre d'Affaires : {report_data['revenue']['total']:,.0f} FCFA ({report_data['revenue']['change_percent']:+}% vs mois dernier)
- Livraisons Complétées : {report_data['deliveries']['completed']} ({report_data['deliveries']['change_percent']:+}% vs mois dernier)
- Taux de Succès Agents : {report_data['agent_performance']['success_rate']}%
- Nouveaux Clients : {report_data['new_clients']['count']} ({report_data['new_clients']['change_percent']:+}% vs mois dernier)

Ce rapport a été généré automatiquement depuis le tableau de bord ESSIVI.

Cordialement,
L'équipe ESSIVI
    """
    
    result = email_handler.send_email(target_email, subject, body)
    
    if result.get('status') == 'success':
        return jsonify({"message": "Rapport envoyé avec succès"}), 200
    else:
        return jsonify({"error": f"Échec de l'envoi : {result.get('message')}"}), 500


@app.route("/api/v1/reports/sales-comparison", methods=["GET"])
@jwt_required()
def get_sales_comparison():
    """Get monthly sales comparison (this year vs last year)"""
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        # Current Year Monthly Sales
        cur.execute("""
            SELECT 
                TO_CHAR(created_at, 'Mon') as name,
                EXTRACT(MONTH FROM created_at) as month_num,
                COALESCE(SUM(amount), 0) / 1000.0 as sales
            FROM deliveries
            WHERE EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_DATE)
              AND status = 'completed'
            GROUP BY name, month_num
            ORDER BY month_num
        """)
        this_year = cur.fetchall()
        
        # Last Year Monthly Sales
        cur.execute("""
            SELECT 
                TO_CHAR(created_at, 'Mon') as name,
                EXTRACT(MONTH FROM created_at) as month_num,
                COALESCE(SUM(amount), 0) / 1000.0 as last_year
            FROM deliveries
            WHERE EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_DATE) - 1
              AND status = 'completed'
            GROUP BY name, month_num
            ORDER BY month_num
        """)
        last_year = cur.fetchall()
        
        # Merge data
        months_fr = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']
        month_map = {m: {"name": m.replace('é','e').replace('û','u').replace('é','e'), "sales": 0, "lastYear": 0, "forecast": 0} for m in months_fr}
        
        # Simple English names for Recharts keys
        months_en = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        final_map = {months_en[i]: {"name": months_fr[i], "sales": 0, "lastYear": 0, "forecast": 0} for i in range(12)}

        for row in this_year:
            # month_num is 1-indexed
            m_idx = int(row['month_num']) - 1
            if 0 <= m_idx < 12:
                m_key = months_en[m_idx]
                final_map[m_key]["sales"] = float(row['sales'])
                final_map[m_key]["forecast"] = float(row['sales']) * 1.1

        for row in last_year:
            m_idx = int(row['month_num']) - 1
            if 0 <= m_idx < 12:
                m_key = months_en[m_idx]
                final_map[m_key]["lastYear"] = float(row['last_year'])
                
        # Return list in order
        return jsonify([final_map[m] for m in months_en]), 200
    finally:
        cur.close()
        conn.close()

@app.route("/api/v1/reports/agent-performance", methods=["GET"])
@jwt_required()
def get_report_agent_performance():
    """Get agent ranking for reports"""
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute("""
            SELECT 
                a.id, 
                a.name, 
                COALESCE(SUM(d.amount), 0) as sales,
                COUNT(d.id) as deliveries,
                95 as punctuality -- Placeholder
            FROM agents a
            LEFT JOIN deliveries d ON d.agent_id = a.id AND d.status = 'completed'
            WHERE a.status = 'active'
            GROUP BY a.id, a.name
            ORDER BY sales DESC
            LIMIT 10
        """)
        ranking = cur.fetchall()
        return jsonify(ranking), 200
    finally:
        cur.close()
        conn.close()

@app.route("/api/v1/reports/zone-stats", methods=["GET"])
@jwt_required()
def get_report_zone_stats():
    """Get delivery density by location for heatmap"""
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute("""
            SELECT 
                ROUND(latitude::numeric, 3) as lat,
                ROUND(longitude::numeric, 3) as lon,
                COUNT(*) as intensity
            FROM deliveries
            WHERE latitude IS NOT NULL AND longitude IS NOT NULL
              AND status = 'completed'
            GROUP BY lat, lon
            LIMIT 100
        """)
        points = cur.fetchall()
        
        formatted_points = []
        for i, p in enumerate(points):
            formatted_points.append({
                "id": i,
                "lat": float(p['lat']),
                "lon": float(p['lon']),
                "intensity": int(p['intensity']),
                "name": f"Zone {i+1}"
            })
            
        return jsonify(formatted_points), 200
    finally:
        cur.close()
        conn.close()


# ==================== HEALTH ====================


@app.route("/health", methods=["GET"])
def health():
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute("SELECT 1")
        cur.close()
        conn.close()
        return jsonify({
            "status": "ok",
            "database": "connected",
            "timestamp": datetime.now().isoformat()
        }), 200
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

# ==================== RUN ====================

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=os.getenv("DEBUG", "false") == "true"
    )
