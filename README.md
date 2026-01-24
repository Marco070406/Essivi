# Système de Gestion Essivi (SGE)

Plateforme complète de gestion pour la distribution d'eau, développée avec **Next.js 13+** (Frontend) et **Python Flask** (Backend).

## 🚀 Fonctionnalités Clés

### 1. 📊 Dashboard & Rapports
-   Vue d'ensemble des KPIs (Revenus, Livraisons, Performance).
-   Rapports détaillés : Ventes vs Année précédente, Prévisions IA, Classement Agents.
-   Export PDF/Excel et envoi par Email.

### 2. 🗺️ Cartographie Avancée (`/map`)
-   Suivi temps réel des agents (Simulation GPS).
-   Visualisation des clients et zones de chalandise.
-   Carte de chaleur (Heatmap) des livraisons.
-   Simulation d'optimisation de tournées.

### 3. 👥 CRM & Gestion
-   **Clients** : Historique, géolocalisation, gestion du crédit.
-   **Agents** : Profils, historique de livraisons, attribution de tricycles.
-   **Commandes** : Cycle de vie complet (En attente -> Livré).

### 4. ⚙️ Administration (`/settings`)
-   **Utilisateurs** : Gestion des rôles (Admin, Manager, Agent) et permissions.
-   **Audit** : Logs de connexion et journal d'activité détaillé.
-   **Configuration** : Seuils d'alerte, frais de livraison, notifications.

## 🛠️ Installation & Démarrage

### Prérequis
-   Node.js 18+
-   Python 3.9+
-   PostgreSQL (ou Docker)

### Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
# Accès : http://localhost:3000
```

### Backend (Flask)
```bash
cd backend
python -m venv venv
source venv/bin/activate  # ou venv\Scripts\activate sur Windows
pip install -r requirements.txt
python app.py
# API : http://localhost:5000/api/v1
```

## 🔐 Sécurité
-   Authentification par Token JWT.
-   Mots de passe hachés avec Bcrypt.
-   Protection des routes par Rôles.

## 📱 Mobile
L'interface est entièrement **responsive** et adaptée aux tablettes et smartphones pour les agents sur le terrain.
