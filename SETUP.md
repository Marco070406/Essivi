# Setup et Démarrage - ESSIVI

## 📋 Prérequis

- Docker & Docker Compose
- Node.js 18+ (pour le frontend)
- Python 3.11+ (pour le backend local)
- PostgreSQL 14+

## 🚀 Démarrage Rapide avec Docker

### 1. Cloner et configurer les variables d'environnement

```bash
# Backend
cd backend
cp .env.example .env
# Éditer .env avec vos paramètres

# Frontend
cd ../frontend
cp .env.example .env.local
# Éditer .env.local
```

### 2. Démarrer avec Docker Compose

```bash
cd ..
docker-compose up -d
```

Cela va démarrer :
- **PostgreSQL** sur `localhost:5432`
- **Backend Flask** sur `localhost:5000`
- **Frontend Next.js** sur `localhost:3000`

### 3. Initialiser la base de données

```bash
docker-compose exec backend python init_db.py
```

### 4. Accéder l'application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Docs API (Swagger): http://localhost:5000/api/docs (si configuré)

---

## 🔧 Démarrage Local (Sans Docker)

### Backend Setup

```bash
cd backend

# Créer un environnement virtuel
python -m venv venv

# Activer l'environnement
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate

# Installer les dépendances
pip install -r requirements.txt

# Configurer PostgreSQL
# Créer une base de données
createdb essivi

# Initialiser le schéma
psql -U postgres -d essivi -f schema.sql

# Appliquer les migrations
psql -U postgres -d essivi -f migrations/add_integrations.sql

# Configurer .env
cp .env.example .env
# Éditer .env avec vos paramètres

# Démarrer le serveur
python app.py
# Ou avec gunicorn
gunicorn --bind 0.0.0.0:5000 app:app
```

### Frontend Setup

```bash
cd frontend

# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env.local

# Démarrer le serveur de développement
npm run dev
```

Accédez à http://localhost:3000

---

## 🗄️ Configuration PostgreSQL

### Installation PostgreSQL

**Windows:**
```bash
# Via Chocolatey
choco install postgresql
# Ou télécharger depuis https://www.postgresql.org/download/windows/
```

**Mac:**
```bash
brew install postgresql@14
brew services start postgresql@14
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### Créer la base de données

```bash
# Se connecter à PostgreSQL
psql -U postgres

# Dans psql:
CREATE DATABASE essivi;
CREATE USER essivi_user WITH PASSWORD 'essivi_password';
ALTER ROLE essivi_user SET client_encoding TO 'utf8';
ALTER ROLE essivi_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE essivi_user SET default_transaction_deferrable TO on;
ALTER ROLE essivi_user SET default_timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE essivi TO essivi_user;
\q
```

### Initialiser le schéma

```bash
psql -U essivi_user -d essivi -f backend/schema.sql
psql -U essivi_user -d essivi -f backend/migrations/add_integrations.sql
```

---

## 🔐 Configuration Authentification

### JWT Secret

Générer une clé JWT sécurisée :

```python
import os
import secrets

secret = secrets.token_urlsafe(32)
print(secret)
```

Mettre à jour dans `.env` (Backend) :
```bash
JWT_SECRET=<votre_secret_généré>
```

### Durée de vie du Token

Actuellement configurée à 30 jours.

**À modifier dans `backend/app.py` :**
```python
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(days=30)
```

---

## 📱 Configuration SMS

### Option 1: Twilio

1. Créer un compte [Twilio](https://www.twilio.com)
2. Obtenir les credentials
3. Mettre à jour `.env` (Backend) :

```bash
SMS_PROVIDER=twilio
SMS_API_KEY=your_account_sid
SMS_AUTH_TOKEN=your_auth_token
SMS_FROM_NUMBER=+1234567890
```

### Option 2: Africel (Sénégal)

1. Créer un compte Africel API
2. Mettre à jour `.env` :

```bash
SMS_PROVIDER=africel
SMS_API_URL=https://api.africel.sn/sms
SMS_API_KEY=your_key
```

---

## 🗺️ Configuration GPS

Les services GPS sont activés par défaut dans les variables d'environnement :

```bash
# Frontend .env.local
NEXT_PUBLIC_ENABLE_GPS=true
```

Les coordonnées GPS utilisées pour Dakar/Sénégal :
- Latitude: 14.6928
- Longitude: -17.0467

---

## 🌐 Configuration CORS

### Backend

CORS est configuré pour accepter toutes les origines pendant le développement :

```python
CORS(
    app,
    resources={r"/api/*": {"origins": "*"}},
    supports_credentials=True
)
```

**Pour la production :**
```python
CORS(
    app,
    resources={r"/api/*": {"origins": ["https://app.essivi.com"]}},
    supports_credentials=True
)
```

### Frontend

Les requêtes API vont vers l'URL configurée :

```bash
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## 🔍 Tests API

### Avec cURL

```bash
# Health check
curl http://localhost:5000/health

# Login Agent
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@essivi.com", "password": "password123"}'

# Login Client
curl -X POST http://localhost:5000/api/v1/auth/client-login \
  -H "Content-Type: application/json" \
  -d '{"phone": "+221771000001", "pin": "1234"}'

# Récupérer les agents (avec JWT)
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/v1/agents
```

### Avec Postman

1. Importer `backend/sample_requests.json`
2. Configurer les variables :
   - `base_url`: http://localhost:5000
   - `token`: Votre JWT token après login
3. Exécuter les requêtes

---

## 📊 Structure de Données

### Tables Principales

**agents**
```sql
id | name | email | phone | password_hash | role | status | created_at
```

**clients**
```sql
id | name | phone | pin_hash | contact_person | location | credit | status | created_at
```

**orders**
```sql
id | client_id | items | total_amount | delivery_date | status | created_at
```

**deliveries**
```sql
id | agent_id | client_id | amount | latitude | longitude | distance_validated | status | created_at
```

**gps_logs**
```sql
id | agent_id | latitude | longitude | accuracy | speed | created_at
```

**notifications**
```sql
id | user_id | user_type | title | message | read | created_at
```

---

## 🐛 Dépannage

### Erreur de Connexion PostgreSQL

```
Error: could not connect to server: Connection refused
```

**Solution:**
```bash
# Vérifier que PostgreSQL est démarré
systemctl status postgresql  # Linux
pg_isready              # Tous les OS

# Redémarrer PostgreSQL
sudo systemctl restart postgresql  # Linux
```

### Erreur JWT Invalid

```
Error: Invalid or expired token
```

**Solution:**
- Vérifier que `JWT_SECRET` est cohérent entre les appels
- Vérifier que le token n'a pas expiré (30 jours)
- Regenerer le token

### Erreur CORS

```
Access to XMLHttpRequest at 'http://localhost:5000/...' from origin 'http://localhost:3000' has been blocked by CORS policy
```

**Solution:**
- Vérifier que CORS est activé dans `backend/app.py`
- Vérifier l'URL d'origine dans les configurations CORS

### SMS ne fonctionne pas

```
Error: Invalid credentials or API key
```

**Solution:**
- Vérifier les credentials Twilio/Africel dans `.env`
- Vérifier que le numéro SMS_FROM_NUMBER est correct
- Vérifier la couverture du numéro destinataire

---

## 📚 Documentation Additionnelle

- [API Communication](frontend/COMMUNICATION.md)
- [Backend Corrections](backend/CORRECTIONS.md)
- [Architecture Globale](docker-compose.yml)

---

## ✅ Checklist de Démarrage

- [ ] PostgreSQL installé et configuré
- [ ] Base de données créée
- [ ] Schéma SQL appliqué
- [ ] Variables `.env` configurées (Backend & Frontend)
- [ ] Dépendances installées (`pip install`, `npm install`)
- [ ] Backend démarré sur :5000
- [ ] Frontend démarré sur :3000
- [ ] Health check réussi (`curl http://localhost:5000/health`)
- [ ] Login testé
- [ ] Notifications testées

---

## 🚀 Déploiement

### Production avec Docker

```bash
# Utiliser la configuration production
docker-compose -f docker-compose.prod.yml up -d
```

### Déploiement sur Vercel (Frontend)

```bash
vercel deploy
```

### Déploiement Backend (Heroku/Railway/Render)

```bash
# Déployer le code backend
git push heroku main
```

Voir les fichiers de configuration dans `deployment/`

---

## 📞 Support

Pour tout problème :
1. Vérifier les logs : `docker-compose logs backend`
2. Vérifier les erreurs PostgreSQL
3. Consulter la documentation API
4. Ouvrir un issue avec détails complets
