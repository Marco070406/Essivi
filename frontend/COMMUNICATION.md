# Architecture de Communication Frontend-Backend

## 📋 Vue d'ensemble

Le système ESSIVI utilise une architecture client-serveur avec :
- **Backend** : Flask (Python) sur `http://localhost:5000`
- **Frontend** : Next.js (TypeScript) sur `http://localhost:3000`
- **Communication** : REST API avec JWT Authentication

## 🏗️ Structure de Communication

### 1. **Couche Client API** (`lib/api-client.ts`)
```typescript
- Singleton centralisé pour tous les appels API
- Gestion automatique du JWT token
- Gestion des erreurs et logs
- Méthodes typées pour chaque endpoint
```

**Utilisation directe :**
```typescript
import { apiClient } from '@/lib/api-client'

const agents = await apiClient.listAgents()
const order = await apiClient.createOrder(data)
```

### 2. **Types API** (`lib/api-types.ts`)
```typescript
- Définition de tous les types TypeScript
- Interfaces pour les requêtes/réponses
- Énumérations des statuts
- Types d'erreurs API
```

**Exemple :**
```typescript
import type { Agent, Order, CreateOrderRequest } from '@/lib/api-types'
```

### 3. **Hooks API** (`hooks/use-api.ts`)
```typescript
- Hooks React réutilisables pour chaque fonctionnalité
- Gestion automatique du loading/error
- Intégration toast notifications
- État local pour les collections
```

**Utilisation dans les composants :**
```typescript
'use client'
import { useOrders } from '@/hooks/use-api'

export function OrdersList() {
  const { orders, listOrders, createOrder, loading } = useOrders()
  
  useEffect(() => {
    listOrders()
  }, [])
  
  // Utiliser orders, loading...
}
```

### 4. **Auth Provider** (`components/auth-provider.tsx`)
```typescript
- Contexte d'authentification global
- Gestion du JWT token
- Détermination du type d'utilisateur (Agent/Client)
- Redirection automatique après login
```

**Utilisation :**
```typescript
import { useAuth } from '@/components/auth-provider'

export function Profile() {
  const { user, isAgent, logout } = useAuth()
  
  return (
    <div>
      {isAgent && <AgentProfile user={user} />}
    </div>
  )
}
```

## 🔄 Flux de Communication

### Login Agent
```
1. Formulaire Login
   ↓
2. useAgentLogin hook
   ↓
3. apiClient.agentLogin(email, password)
   ↓
4. POST /api/v1/auth/login → Backend
   ↓
5. Response: { access_token, agent }
   ↓
6. AuthProvider.login(token, user)
   ↓
7. Redirection /agent
```

### Login Client
```
1. Formulaire Client Login
   ↓
2. useClientLogin hook
   ↓
3. apiClient.clientLogin(phone, pin)
   ↓
4. POST /api/v1/auth/client-login → Backend
   ↓
5. Response: { access_token, client }
   ↓
6. AuthProvider.login(token, user)
   ↓
7. Redirection /client
```

### Créer une Commande
```
1. Formulaire Commande
   ↓
2. useOrders hook → createOrder()
   ↓
3. apiClient.createOrder(data)
   ↓
4. POST /api/v1/orders → Backend (avec JWT)
   ↓
5. Response: { id, client_id, items, ... }
   ↓
6. Mise à jour état local (orders)
   ↓
7. Toast notification succès
```

### Sauvegarder Position GPS
```
1. useGPS hook → saveLocation(lat, lon)
   ↓
2. apiClient.saveGPSLocation(location)
   ↓
3. POST /api/v1/gps/location → Backend (avec JWT)
   ↓
4. Response: { id, timestamp }
```

### Valider Livraison
```
1. useGPS hook → validateLocation()
   ↓
2. apiClient.validateDeliveryLocation()
   ↓
3. POST /api/v1/gps/validate-delivery → Backend
   ↓
4. Response: { valid, distance_meters }
   ↓
5. Si valide → Marquer livraison complétée
```

## 🔐 Authentification

### Gestion du JWT Token

**Stockage :**
```typescript
// Dans localStorage
localStorage.setItem("token", token)
localStorage.setItem("user", JSON.stringify(user))
```

**Utilisation dans les requêtes :**
```typescript
// Automatique dans apiClient.request()
headers['Authorization'] = `Bearer ${token}`
```

**Durée de vie :**
- Backend : 30 jours (configuré dans app.py)
- Frontend : Persistant jusqu'à logout

### Protection des Routes

**Utiliser protected-route.tsx :**
```typescript
import { ProtectedRoute } from '@/components/protected-route'

export function AgentDashboard() {
  return (
    <ProtectedRoute requiredRole="agent">
      <DashboardContent />
    </ProtectedRoute>
  )
}
```

## 🌐 Configuration Environnement

**`.env.local` (Frontend) :**
```bash
NEXT_PUBLIC_API_URL=http://localhost:5000
BACKEND_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**`app.py` (Backend) :**
```python
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET", "...")
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(days=30)
```

**En production :**
- `NEXT_PUBLIC_API_URL=https://api.essivi.com`
- `JWT_SECRET` secret fort
- HTTPS obligatoire

## 📊 Endpoints Disponibles

### Authentification
| Méthode | Endpoint | Requête | Réponse |
|---------|----------|---------|---------|
| POST | `/api/v1/auth/login` | `{ email, password }` | `{ access_token, agent }` |
| POST | `/api/v1/auth/client-login` | `{ phone, pin }` | `{ access_token, client }` |
| POST | `/api/v1/auth/register` | `{ name, email, phone, password }` | `{ access_token, agent }` |

### Agents
| Méthode | Endpoint | Autorisation | Réponse |
|---------|----------|-------------|---------|
| GET | `/api/v1/agents` | JWT | `Agent[]` |
| POST | `/api/v1/agents` | JWT | `Agent` |

### Clients
| Méthode | Endpoint | Autorisation | Réponse |
|---------|----------|-------------|---------|
| GET | `/api/v1/clients` | JWT | `Client[]` |
| POST | `/api/v1/clients` | JWT | `Client` |

### Commandes
| Méthode | Endpoint | Autorisation | Réponse |
|---------|----------|-------------|---------|
| GET | `/api/v1/orders` | JWT | `Order[]` |
| POST | `/api/v1/orders` | JWT | `Order` |
| PUT | `/api/v1/orders/{id}` | JWT | `Order` |

### Livraisons
| Méthode | Endpoint | Autorisation | Réponse |
|---------|----------|-------------|---------|
| GET | `/api/v1/deliveries` | JWT | `Delivery[]` |
| POST | `/api/v1/deliveries` | JWT | `Delivery` |
| PUT | `/api/v1/deliveries/{id}` | JWT | `Delivery` |

### GPS
| Méthode | Endpoint | Autorisation | Requête | Réponse |
|---------|----------|-------------|---------|---------|
| POST | `/api/v1/gps/location` | JWT | `{ lat, lon, accuracy, speed }` | `{ id, timestamp }` |
| POST | `/api/v1/gps/validate-delivery` | - | `{ agent_lat, agent_lon, client_lat, client_lon }` | `{ valid, distance_meters }` |
| GET | `/api/v1/gps/route/{id}` | JWT | - | `AgentRoute[]` |
| GET | `/api/v1/gps/active-agents` | JWT | - | `Agent[]` |

### SMS
| Méthode | Endpoint | Autorisation | Requête | Réponse |
|---------|----------|-------------|---------|---------|
| POST | `/api/v1/sms/send` | JWT | `{ phone, message }` | `{ status, message_id, timestamp }` |

### Notifications
| Méthode | Endpoint | Autorisation | Requête | Réponse |
|---------|----------|-------------|---------|---------|
| GET | `/api/v1/notifications/unread` | JWT | `?type=agent` | `Notification[]` |
| PUT | `/api/v1/notifications/{id}/read` | JWT | - | `Notification` |

## 🛠️ Exemple d'Intégration

### Créer un composant Agent

```typescript
'use client'
import { useAgents } from '@/hooks/use-api'
import { useAuth } from '@/components/auth-provider'
import { useEffect } from 'react'

export function AgentsList() {
  const { user } = useAuth()
  const { agents, listAgents, loading, error } = useAgents()

  useEffect(() => {
    listAgents()
  }, [listAgents])

  if (loading) return <div>Chargement...</div>
  if (error) return <div>Erreur: {error}</div>

  return (
    <div>
      <h2>Agents ({agents.length})</h2>
      {agents.map(agent => (
        <div key={agent.id}>
          <h3>{agent.name}</h3>
          <p>{agent.email} - {agent.phone}</p>
          <p>Status: {agent.status}</p>
        </div>
      ))}
    </div>
  )
}
```

### Créer un formulaire de commande

```typescript
'use client'
import { useOrders } from '@/hooks/use-api'
import { useAuth } from '@/components/auth-provider'
import { useForm } from 'react-hook-form'

export function OrderForm() {
  const { user } = useAuth()
  const { createOrder, loading } = useOrders()
  const { register, handleSubmit } = useForm()

  const onSubmit = async (data) => {
    try {
      await createOrder({
        client_id: user?.id,
        items: data.items.split(','),
        total_amount: parseFloat(data.amount),
        delivery_date: data.date,
      })
    } catch (err) {
      console.error('Erreur:', err)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('items')} placeholder="Items (séparés par virgules)" />
      <input {...register('amount')} type="number" placeholder="Montant" />
      <input {...register('date')} type="datetime-local" />
      <button type="submit" disabled={loading}>
        {loading ? 'Création...' : 'Créer'}
      </button>
    </form>
  )
}
```

## 🐛 Débogage

### Vérifier le token
```typescript
const token = localStorage.getItem('token')
console.log('Token:', token)
```

### Vérifier la communication API
```typescript
import { apiClient } from '@/lib/api-client'

// Test health check
const health = await apiClient.health()
console.log('Backend:', health)
```

### Activer les logs
```typescript
// Dans api-client.ts, décommenter console.error dans le catch
console.error(`API Error: ${endpoint}`, error)
```

## 📚 Ressources

- **Backend Docs** : [Backend CORRECTIONS.md](../../backend/CORRECTIONS.md)
- **Frontend Config** : `.env.local`
- **Types** : `lib/api-types.ts`
- **Client** : `lib/api-client.ts`
- **Hooks** : `hooks/use-api.ts`
