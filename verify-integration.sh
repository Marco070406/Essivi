#!/bin/bash
# Script de vérification de l'intégration Frontend-Backend

echo "=========================================="
echo "🔍 Vérification Intégration ESSIVI"
echo "=========================================="
echo ""

# Vérifier Backend
echo "📦 Vérification Backend..."
if [ -f "backend/app.py" ]; then
    echo "✅ backend/app.py trouvé"
else
    echo "❌ backend/app.py manquant"
fi

if [ -f "backend/.env" ]; then
    echo "✅ backend/.env trouvé"
else
    echo "❌ backend/.env manquant"
fi

if [ -f "backend/requirements.txt" ]; then
    echo "✅ backend/requirements.txt trouvé"
else
    echo "❌ backend/requirements.txt manquant"
fi

if [ -f "backend/routes/integrations.py" ]; then
    echo "✅ backend/routes/integrations.py trouvé"
else
    echo "❌ backend/routes/integrations.py manquant"
fi

echo ""
echo "📦 Vérification Frontend..."

# Vérifier Frontend
if [ -f "frontend/lib/api-client.ts" ]; then
    echo "✅ frontend/lib/api-client.ts trouvé"
else
    echo "❌ frontend/lib/api-client.ts manquant"
fi

if [ -f "frontend/lib/api-types.ts" ]; then
    echo "✅ frontend/lib/api-types.ts trouvé"
else
    echo "❌ frontend/lib/api-types.ts manquant"
fi

if [ -f "frontend/hooks/use-api.ts" ]; then
    echo "✅ frontend/hooks/use-api.ts trouvé"
else
    echo "❌ frontend/hooks/use-api.ts manquant"
fi

if [ -f "frontend/.env.local" ]; then
    echo "✅ frontend/.env.local trouvé"
else
    echo "❌ frontend/.env.local manquant"
fi

echo ""
echo "📚 Vérification Documentation..."

if [ -f "SETUP.md" ]; then
    echo "✅ SETUP.md trouvé"
else
    echo "❌ SETUP.md manquant"
fi

if [ -f "ARCHITECTURE.md" ]; then
    echo "✅ ARCHITECTURE.md trouvé"
else
    echo "❌ ARCHITECTURE.md manquant"
fi

if [ -f "frontend/COMMUNICATION.md" ]; then
    echo "✅ frontend/COMMUNICATION.md trouvé"
else
    echo "❌ frontend/COMMUNICATION.md manquant"
fi

if [ -f "README_INTEGRATION.md" ]; then
    echo "✅ README_INTEGRATION.md trouvé"
else
    echo "❌ README_INTEGRATION.md manquant"
fi

echo ""
echo "=========================================="
echo "✅ Vérification complète!"
echo "=========================================="
echo ""
echo "Prochaines étapes:"
echo "1. Lancer le backend: cd backend && python app.py"
echo "2. Lancer le frontend: cd frontend && npm run dev"
echo "3. Consulter SETUP.md pour les instructions détaillées"
echo "4. Consulter COMMUNICATION.md pour les exemples d'utilisation"
