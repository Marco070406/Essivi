# Architecture Frontend-Backend - Vue d'ensemble

## 📁 Organisation Finale

```
water-distribution-system/
├── backend/                          # Flask API
│   ├── app.py                        # ✅ Application principale
│   ├── requirements.txt              # ✅ Dépendances Python
│   ├── schema.sql                    # ✅ Schéma PostgreSQL
│   ├── .env                          # ✅ Configuration
│   ├── integrations/
│   │   ├── gps_service.py            # ✅ Service GPS
│   │   ├── sms_service.py            # ✅ Service SMS
│   │   └── notification_service.py   # ✅ Service Notifications
│   ├── routes/
│   │   └── integrations.py           # ✅ Blueprints intégrations
│   └── tests/
│       └── test_api.py               # Tests API
│
├── frontend/                         # Next.js App
│   ├── lib/
│   │   ├── api-client.ts             # ✅ Client API centralisé
│   │   ├── api-types.ts              # ✅ Types TypeScript
│   │   └── utils.ts                  # Utilitaires
│   │
│   ├── hooks/
│   │   ├── use-api.ts                # ✅ Hooks API
│   │   ├── use-mobile.ts             # Hook responsive
│   │   └── use-toast.ts              # Toast notifications
│   │
│   ├── components/
│   │   ├── auth-provider.tsx         # ✅ Auth context amélioré
│   │   ├── protected-route.tsx       # Routes protégées
│   │   ├── orders/
│   │   │   └── orders-list.example.tsx  # ✅ Exemple composant
│   │   └── agent/
│   │       └── gps-tracker.example.tsx  # ✅ Exemple GPS
│   │
│   ├── app/
│   │   ├── layout.tsx                # ✅ Layout racine
│   │   ├── login/
│   │   │   └── page.example.tsx      # ✅ Exemple login agent
│   │   ├── client/
│   │   │   ├── layout.tsx            # Layout client
│   │   │   └── login/
│   │   │       └── page.example.tsx  # ✅ Exemple login client
│   │   ├── agent/
│   │   │   ├── page.tsx              # Dashboard agent
│   │   │   └── map/
│   │   ├── orders/
│   │   │   └── page.tsx              # Liste commandes
│   │   └── api/
│   │       └── integrations/         # API routes Next.js
│   │
│   ├── .env.local                    # ✅ Configuration
│   ├── COMMUNICATION.md              # ✅ Doc communication
│   └── package.json                  # ✅ Dépendances Node
│
├── SETUP.md                          # ✅ Guide installation
├── docker-compose.yml                # Configuration Docker
└── docker-compose.prod.yml           # Configuration prod

```

## 🔄 Flux de Données

### 1. Authentification
```
Frontend (Login Form)
    ↓
useAgentLogin() / useClientLogin()
    ↓
apiClient.agentLogin() / clientLogin()
    ↓
POST /api/v1/auth/login (Backend)
    ↓
PostgreSQL: SELECT FROM agents
    ↓
Response: { access_token, agent/client }
    ↓
AuthProvider.login() → localStorage
    ↓
Redirection vers Dashboard
```

### 2. Récupération de Données
```
Composant UI
    ↓
useOrders() / useAgents() / useClients()
    ↓
apiClient.listOrders() avec JWT
    ↓
GET /api/v1/orders (Authorization: Bearer token)
    ↓
PostgreSQL: SELECT * FROM orders
    ↓
Response: JSON Array
    ↓
Hook met à jour l'état local
    ↓
Composant re-render avec données
```

### 3. Création de Données
```
Formulaire
    ↓
useOrders().createOrder(data)
    ↓
apiClient.createOrder(data) avec JWT
    ↓
POST /api/v1/orders (Body: JSON, Authorization: JWT)
    ↓
PostgreSQL: INSERT INTO orders
    ↓
Response: { id, ...data, created_at }
    ↓
Hook ajoute à l'état local
    ↓
Toast notification succès
    ↓
UI met à jour automatiquement
```

### 4. GPS et Localisation
```
Agent App
    ↓
useGPS().saveLocation(lat, lon)
    ↓
apiClient.saveGPSLocation(location)
    ↓
POST /api/v1/gps/location avec JWT
    ↓
GPSService.save_gps_location()
    ↓
PostgreSQL: INSERT INTO gps_logs
    ↓
Response: { id, timestamp }

[En parallèle]
useGPS().validateLocation()
    ↓
apiClient.validateDeliveryLocation()
    ↓
POST /api/v1/gps/validate-delivery
    ↓
GPSService.validate_delivery_location()
    ↓
Haversine distance calculation
    ↓
Response: { valid, distance_meters }
    ↓
Si valid → Marquer livraison complétée
```

## 🔐 Sécurité

### JWT Token Flow
```
1. Login → Reçoit access_token
2. Token stocké dans localStorage
3. Chaque requête ajoute: Authorization: Bearer {token}
4. Backend valide avec @jwt_required()
5. Extraction user_id depuis token
6. Après 30 jours → Token expire → Nouvelle connexion
```

### CORS
```
Frontend (localhost:3000)
    ↓
Requête vers Backend (localhost:5000)
    ↓
CORS Headers: Access-Control-Allow-Origin: *
    ↓
Réponse autorisée
```

## 📊 Types de Données

### Agent
```typescript
{
  id: number
  name: string
  email: string
  phone: string
  role: string
  tricycle_id?: string
  status: string
  created_at: string
}
```

### Client
```typescript
{
  id: number
  name: string
  phone: string
  contact_person?: string
  location?: string
  latitude?: number
  longitude?: number
  credit: number
  status: string
  created_at: string
}
```

### Order
```typescript
{
  id: number
  client_id: number
  items: string[]
  total_amount: number
  delivery_date?: string
  status: string
  created_at: string
}
```

### Delivery
```typescript
{
  id: number
  agent_id: number
  client_id: number
  amount: number
  latitude?: number
  longitude?: number
  distance_validated: boolean
  status: string
  created_at: string
}
```

## 🔌 Endpoints Implémentés

### Auth ✅
- [x] POST /api/v1/auth/login
- [x] POST /api/v1/auth/client-login
- [x] POST /api/v1/auth/register

### Agents ✅
- [x] GET /api/v1/agents
- [x] POST /api/v1/agents

### Clients ✅
- [x] GET /api/v1/clients
- [x] POST /api/v1/clients

### Orders ✅
- [x] GET /api/v1/orders
- [x] GET /api/v1/orders/{id}
- [x] POST /api/v1/orders
- [x] PUT /api/v1/orders/{id}

### Deliveries ✅
- [x] GET /api/v1/deliveries
- [x] GET /api/v1/deliveries/{id}
- [x] POST /api/v1/deliveries
- [x] PUT /api/v1/deliveries/{id}

### GPS ✅
- [x] POST /api/v1/gps/location
- [x] GET /api/v1/gps/route/{id}
- [x] GET /api/v1/gps/active-agents
- [x] POST /api/v1/gps/validate-delivery

### SMS ✅
- [x] POST /api/v1/sms/send

### Notifications ✅
- [x] GET /api/v1/notifications/unread
- [x] PUT /api/v1/notifications/{id}/read

## 📝 Fichiers de Configuration

### Backend (.env)
```bash
DB_HOST=postgres
DB_NAME=essivi
JWT_SECRET=your_secret
SMS_PROVIDER=twilio
DEBUG=false
```

### Frontend (.env.local)
```bash
NEXT_PUBLIC_API_URL=http://localhost:5000
BACKEND_URL=http://localhost:5000
NEXT_PUBLIC_ENABLE_GPS=true
```

## 🚀 Commandes Principales

### Backend
```bash
# Démarrage
python app.py

# Tests
python -m pytest tests/

# Migrations
psql -U postgres -d essivi -f schema.sql
```

### Frontend
```bash
# Démarrage dev
npm run dev

# Build production
npm run build

# Tests
npm run test
```

### Docker
```bash
# Démarrer tout
docker-compose up -d

# Logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Arrêter
docker-compose down
```

## 📚 Ressources

- **Communication** : [COMMUNICATION.md](frontend/COMMUNICATION.md)
- **Setup** : [SETUP.md](SETUP.md)
- **Corrections Backend** : [backend/CORRECTIONS.md](backend/CORRECTIONS.md)
- **API Types** : [lib/api-types.ts](frontend/lib/api-types.ts)
- **Client API** : [lib/api-client.ts](frontend/lib/api-client.ts)
- **Hooks** : [hooks/use-api.ts](frontend/hooks/use-api.ts)

## ✅ Checklist d'Intégration

- [x] Client API centralisé
- [x] Types TypeScript complets
- [x] Hooks API réutilisables
- [x] Auth Provider amélioré
- [x] Routes avec JWT protection
- [x] GPS integration
- [x] SMS integration
- [x] Notifications
- [x] Exemples de composants
- [x] Documentation complète
- [x] Configuration .env
- [x] Docker compose

## 🎯 Prochaines Étapes

1. [ ] Implémenter les pages de login (utiliser exemples)
2. [ ] Implémenter les dashboards (agent/client)
3. [ ] Intégrer les cartes (Mapbox/Google Maps)
4. [ ] Tests E2E
5. [ ] Déploiement Vercel (frontend)
6. [ ] Déploiement Backend (Heroku/Railway)
7. [ ] Monitoring et logs
8. [ ] Analytics
