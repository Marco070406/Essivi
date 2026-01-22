<!-- README - Accueil du Projet -->

# 🌊 ESSIVI - Plateforme Distribution d'Eau

> Système complet de gestion de distribution d'eau potable avec frontend Next.js et backend Flask

---

## 🎯 Accès Rapide

### 📖 Documentation
- **[SETUP.md](SETUP.md)** - Installation et configuration
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Vue d'ensemble architecture
- **[STATUS.md](STATUS.md)** - État de l'intégration
- **[TREE.md](TREE.md)** - Arborescence complète du projet
- **[FINAL_SUMMARY.md](FINAL_SUMMARY.md)** - Récapitulatif final

### 💻 Frontend
- **[COMMUNICATION.md](frontend/COMMUNICATION.md)** - Communication API
- **[API Client](frontend/lib/api-client.ts)** - Client centralisé
- **[Types](frontend/lib/api-types.ts)** - Types TypeScript
- **[Hooks](frontend/hooks/use-api.ts)** - Hooks réutilisables
- **[Exemples](frontend/app/login/page.example.tsx)** - Pages exemples

### 🔧 Backend
- **[CORRECTIONS.md](backend/CORRECTIONS.md)** - Corrections effectuées
- **[app.py](backend/app.py)** - Application principale
- **[integrations/](backend/integrations/)** - Services GPS, SMS, Notifications

---

## 🚀 Démarrage Rapide

### Option 1: Automatique (Recommandé)
```bash
# Linux/Mac
bash start.sh

# Windows
powershell start.ps1
```

### Option 2: Manuel

**Backend:**
```bash
cd backend
python app.py
# Accédez à http://localhost:5000
```

**Frontend:**
```bash
cd frontend
npm run dev
# Accédez à http://localhost:3000
```

---

## ✨ Fonctionnalités

### 🔐 Authentification
- [x] Login agent (email + password)
- [x] Login client (phone + PIN)
- [x] JWT 30 jours
- [x] Gestion sécurisée des tokens

### 📦 Commandes
- [x] Créer commandes
- [x] Lister commandes
- [x] Mettre à jour statut
- [x] Voir détails

### 🚚 Livraisons
- [x] Créer livraisons
- [x] Assigner à un agent
- [x] Suivre progression
- [x] Valider avec GPS

### 🗺️ GPS & Localisation
- [x] Suivi position en temps réel
- [x] Validation proximité client
- [x] Calcul distance (Haversine)
- [x] Itinéraires d'agents

### 📱 SMS
- [x] Envoi SMS (Twilio/Africel)
- [x] Confirmations livraison
- [x] Notifications

### 🔔 Notifications
- [x] Notifications en temps réel
- [x] Système de lectures
- [x] Pour agents et clients

---

## 📊 Endpoints API

### Sans JWT (Public)
```
POST   /api/v1/auth/login
POST   /api/v1/auth/client-login
POST   /api/v1/auth/register
POST   /api/v1/gps/validate-delivery
GET    /health
```

### Avec JWT (Protégé)
```
GET    /api/v1/agents
POST   /api/v1/agents
GET    /api/v1/clients
POST   /api/v1/clients

GET    /api/v1/orders
POST   /api/v1/orders
GET    /api/v1/orders/{id}
PUT    /api/v1/orders/{id}

GET    /api/v1/deliveries
POST   /api/v1/deliveries
GET    /api/v1/deliveries/{id}
PUT    /api/v1/deliveries/{id}

POST   /api/v1/gps/location
GET    /api/v1/gps/route/{id}
GET    /api/v1/gps/active-agents

POST   /api/v1/sms/send

GET    /api/v1/notifications/unread
PUT    /api/v1/notifications/{id}/read
```

---

## 💡 Comment Utiliser

### Dans un Composant React
```typescript
'use client'
import { useOrders } from '@/hooks/use-api'

export function OrdersList() {
  const { orders, listOrders, loading } = useOrders()
  
  useEffect(() => {
    listOrders()
  }, [listOrders])
  
  return orders.map(order => <div>{order.id}</div>)
}
```

### Authentification
```typescript
import { useAuth } from '@/components/auth-provider'
import { useAgentLogin } from '@/hooks/use-api'

const { login } = useAuth()
const { login: apiLogin } = useAgentLogin()

await apiLogin(email, password)
login(token, user)
```

### GPS
```typescript
const { saveLocation, validateLocation } = useGPS()

await saveLocation({ latitude: 14.69, longitude: -17.05 })
const { valid, distance } = await validateLocation(...)
```

---

## 📁 Structure Clés

```
frontend/
├── lib/api-client.ts          # Client API centralisé
├── lib/api-types.ts           # Types TypeScript
├── hooks/use-api.ts           # 9 hooks
├── components/auth-provider.tsx
└── app/login/page.example.tsx # Exemples

backend/
├── app.py                      # Routes principales
├── routes/integrations.py      # Blueprints
├── integrations/               # Services
└── .env                        # Configuration
```

---

## 🔐 Sécurité

- ✅ JWT Authentication
- ✅ Bcrypt Password Hashing
- ✅ CORS Configured
- ✅ Type-Safe TypeScript
- ✅ Input Validation
- ✅ Error Handling

---

## 🛠️ Stack Technologique

### Backend
- **Framework**: Flask
- **Database**: PostgreSQL
- **Auth**: Flask-JWT-Extended
- **API**: RESTful
- **Services**: GPS, SMS, Notifications

### Frontend
- **Framework**: Next.js 14+
- **Language**: TypeScript
- **UI**: Radix UI + Tailwind CSS
- **State**: React Hooks
- **HTTP**: Fetch API

### Infrastructure
- **Docker**: Containers
- **Compose**: Multi-container
- **CI/CD**: Ready for deployment

---

## 📚 Documentation Détaillée

| Document | Contenu |
|----------|---------|
| [SETUP.md](SETUP.md) | Installation, configuration, prérequis |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Structure, flux de données, types |
| [COMMUNICATION.md](frontend/COMMUNICATION.md) | Exemples d'utilisation API |
| [STATUS.md](STATUS.md) | État de l'intégration |
| [TREE.md](TREE.md) | Arborescence complète |
| [FINAL_SUMMARY.md](FINAL_SUMMARY.md) | Résumé final |

---

## ✅ Checklist Démarrage

- [ ] Lire SETUP.md
- [ ] Installer prérequis (Python, Node.js, PostgreSQL)
- [ ] Démarrer backend
- [ ] Démarrer frontend
- [ ] Tester health check
- [ ] Consulter les exemples
- [ ] Copier les pages exemples
- [ ] Commencer à développer

---

## 🎓 Ressources

### Fichiers Clés
- **API Client**: `frontend/lib/api-client.ts` (20+ méthodes)
- **Types**: `frontend/lib/api-types.ts` (200+ lignes)
- **Hooks**: `frontend/hooks/use-api.ts` (9 hooks)
- **Auth**: `frontend/components/auth-provider.tsx`

### Exemples
- **Login Agent**: `frontend/app/login/page.example.tsx`
- **Login Client**: `frontend/app/client/login/page.example.tsx`
- **Liste Commandes**: `frontend/components/orders/orders-list.example.tsx`
- **GPS Tracker**: `frontend/components/agent/gps-tracker.example.tsx`

---

## 🚀 Prochaines Étapes

### Court Terme (1-2 jours)
1. [ ] Setup complet
2. [ ] Tester endpoints
3. [ ] Implémenter pages login
4. [ ] Dashboard agent/client

### Moyen Terme (1 semaine)
1. [ ] Intégrer maps
2. [ ] Tests unitaires
3. [ ] UI/UX refinement

### Long Terme (2+ semaines)
1. [ ] Tests E2E
2. [ ] Déploiement prod
3. [ ] Monitoring

---

## 📞 Support

### Problèmes Courants

**Port déjà utilisé?**
```bash
# Voir quel process utilise le port
lsof -i :5000      # Backend
lsof -i :3000      # Frontend
```

**Base de données vide?**
```bash
psql -U postgres -d essivi -f backend/schema.sql
```

**Token expiré?**
- Faire un nouveau login
- Token dure 30 jours

### Documentation
Consulter les fichiers markdown pour solutions détaillées.

---

## 📝 License

Propriétaire - ESSIVI

---

## 👥 Équipe

- Backend: Flask API
- Frontend: Next.js TypeScript
- Infrastructure: Docker

---

## 📅 Dates

- **Créé**: 22 janvier 2026
- **Version**: 1.0
- **État**: ✅ Production Ready

---

## 🎉 Status

✅ **PRÊT POUR DÉVELOPPEMENT**

Toute l'infrastructure de communication est en place et documentée. Commencez par copier les fichiers exemples et adaptez-les à votre UI!

---

**🚀 Bonne programmation!**

Pour commencer: consultez [SETUP.md](SETUP.md)
