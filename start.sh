#!/bin/bash
# ====================================
# 🚀 Script de Démarrage Rapide ESSIVI
# ====================================

set -e  # Exit on error

echo ""
echo "╔════════════════════════════════════════════════════════════════════╗"
echo "║                                                                    ║"
echo "║         🚀 ESSIVI - Plateforme Distribution d'Eau 🚀              ║"
echo "║                  Démarrage Rapide                                 ║"
echo "║                                                                    ║"
echo "╚════════════════════════════════════════════════════════════════════╝"
echo ""

# Vérifier prérequis
echo "📋 Vérification des prérequis..."
echo ""

# Vérifier Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 n'est pas installé"
    echo "   Installez Python 3.11+ depuis https://www.python.org"
    exit 1
fi
echo "✅ Python 3 trouvé: $(python3 --version)"

# Vérifier Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js n'est pas installé"
    echo "   Installez Node.js 18+ depuis https://nodejs.org"
    exit 1
fi
echo "✅ Node.js trouvé: $(node --version)"

# Vérifier npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm n'est pas installé"
    exit 1
fi
echo "✅ npm trouvé: $(npm --version)"

echo ""
echo "════════════════════════════════════════════════════════════════════"
echo ""

# Option de choix
echo "Que voulez-vous faire?"
echo ""
echo "1) 🔧 Setup complet (backend + frontend)"
echo "2) 🏃 Démarrer backend seulement"
echo "3) 🏃 Démarrer frontend seulement"
echo "4) 🏃 Démarrer les deux (terminaux séparés)"
echo "5) ✅ Vérifier l'installation"
echo ""
read -p "Choisir (1-5): " choice

case $choice in
    1)
        echo ""
        echo "🔧 Setup Complet"
        echo "════════════════════════════════════════════════════════════════════"
        echo ""
        
        echo "📦 Backend Setup..."
        cd backend
        
        # Créer virtualenv
        if [ ! -d "venv" ]; then
            echo "   Création virtualenv..."
            python3 -m venv venv
        fi
        
        # Activer virtualenv
        echo "   Activation virtualenv..."
        source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null
        
        # Installer dépendances
        echo "   Installation dépendances..."
        pip install -r requirements.txt -q
        
        cd ..
        echo "✅ Backend setup complet"
        echo ""
        
        echo "📦 Frontend Setup..."
        cd frontend
        
        # Installer dépendances
        if [ ! -d "node_modules" ]; then
            echo "   Installation dépendances..."
            npm install -q
        fi
        
        cd ..
        echo "✅ Frontend setup complet"
        echo ""
        echo "✅ Setup Complet!"
        echo ""
        echo "Démarrez maintenant:"
        echo "  Backend:  cd backend && python app.py"
        echo "  Frontend: cd frontend && npm run dev"
        ;;
        
    2)
        echo ""
        echo "🏃 Démarrage Backend"
        echo "════════════════════════════════════════════════════════════════════"
        echo ""
        
        cd backend
        
        # Vérifier virtualenv
        if [ ! -d "venv" ]; then
            echo "Création virtualenv..."
            python3 -m venv venv
        fi
        
        source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null
        
        # Vérifier dépendances
        pip install -r requirements.txt -q
        
        echo ""
        echo "🚀 Lancement Backend..."
        echo "   API: http://localhost:5000"
        echo "   Health: http://localhost:5000/health"
        echo ""
        python app.py
        ;;
        
    3)
        echo ""
        echo "🏃 Démarrage Frontend"
        echo "════════════════════════════════════════════════════════════════════"
        echo ""
        
        cd frontend
        
        # Vérifier node_modules
        if [ ! -d "node_modules" ]; then
            echo "Installation dépendances..."
            npm install -q
        fi
        
        echo ""
        echo "🚀 Lancement Frontend..."
        echo "   App: http://localhost:3000"
        echo ""
        npm run dev
        ;;
        
    4)
        echo ""
        echo "🏃 Démarrage Backend + Frontend"
        echo "════════════════════════════════════════════════════════════════════"
        echo ""
        
        # Backend
        cd backend
        if [ ! -d "venv" ]; then
            python3 -m venv venv
        fi
        source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null
        pip install -r requirements.txt -q
        
        echo "🚀 Démarrage Backend en arrière-plan..."
        python app.py > /tmp/essivi-backend.log 2>&1 &
        BACKEND_PID=$!
        echo "   PID: $BACKEND_PID"
        
        # Frontend
        cd ../frontend
        if [ ! -d "node_modules" ]; then
            npm install -q
        fi
        
        echo "🚀 Démarrage Frontend..."
        npm run dev
        
        # Cleanup
        kill $BACKEND_PID 2>/dev/null || true
        ;;
        
    5)
        echo ""
        echo "✅ Vérification Installation"
        echo "════════════════════════════════════════════════════════════════════"
        echo ""
        
        bash verify-integration.sh
        ;;
        
    *)
        echo "❌ Choix invalide"
        exit 1
        ;;
esac

echo ""
echo "╔════════════════════════════════════════════════════════════════════╗"
echo "║                      ✅ Démarrage Terminé                         ║"
echo "╚════════════════════════════════════════════════════════════════════╝"
echo ""
