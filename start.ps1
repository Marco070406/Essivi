# ====================================
# 🚀 Script de Démarrage Rapide ESSIVI (Windows)
# ====================================

Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                                    ║" -ForegroundColor Cyan
Write-Host "║         🚀 ESSIVI - Plateforme Distribution d'Eau 🚀              ║" -ForegroundColor Cyan
Write-Host "║                  Démarrage Rapide                                 ║" -ForegroundColor Cyan
Write-Host "║                                                                    ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Vérifier prérequis
Write-Host "📋 Vérification des prérequis..." -ForegroundColor Yellow
Write-Host ""

# Vérifier Python
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✅ Python trouvé: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python n'est pas installé" -ForegroundColor Red
    Write-Host "   Installez Python 3.11+ depuis https://www.python.org" -ForegroundColor Red
    exit 1
}

# Vérifier Node.js
try {
    $nodeVersion = node --version 2>&1
    Write-Host "✅ Node.js trouvé: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js n'est pas installé" -ForegroundColor Red
    Write-Host "   Installez Node.js 18+ depuis https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Vérifier npm
try {
    $npmVersion = npm --version 2>&1
    Write-Host "✅ npm trouvé: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm n'est pas installé" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Menu
Write-Host "Que voulez-vous faire?" -ForegroundColor Yellow
Write-Host ""
Write-Host "1) 🔧 Setup complet (backend + frontend)" -ForegroundColor White
Write-Host "2) 🏃 Démarrer backend seulement" -ForegroundColor White
Write-Host "3) 🏃 Démarrer frontend seulement" -ForegroundColor White
Write-Host "4) ✅ Vérifier l'installation" -ForegroundColor White
Write-Host ""
$choice = Read-Host "Choisir (1-4)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "🔧 Setup Complet" -ForegroundColor Cyan
        Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""
        
        # Backend
        Write-Host "📦 Backend Setup..." -ForegroundColor Yellow
        Set-Location backend
        
        if (-not (Test-Path "venv")) {
            Write-Host "   Création virtualenv..." -ForegroundColor Gray
            python -m venv venv
        }
        
        Write-Host "   Activation virtualenv..." -ForegroundColor Gray
        & .\venv\Scripts\Activate.ps1
        
        Write-Host "   Installation dépendances..." -ForegroundColor Gray
        pip install -r requirements.txt -q
        
        Set-Location ..
        Write-Host "✅ Backend setup complet" -ForegroundColor Green
        Write-Host ""
        
        # Frontend
        Write-Host "📦 Frontend Setup..." -ForegroundColor Yellow
        Set-Location frontend
        
        if (-not (Test-Path "node_modules")) {
            Write-Host "   Installation dépendances..." -ForegroundColor Gray
            npm install -q
        }
        
        Set-Location ..
        Write-Host "✅ Frontend setup complet" -ForegroundColor Green
        Write-Host ""
        Write-Host "✅ Setup Complet!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Démarrez maintenant:" -ForegroundColor Cyan
        Write-Host "  Backend:  cd backend && python app.py" -ForegroundColor White
        Write-Host "  Frontend: cd frontend && npm run dev" -ForegroundColor White
    }
    
    "2" {
        Write-Host ""
        Write-Host "🏃 Démarrage Backend" -ForegroundColor Cyan
        Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""
        
        Set-Location backend
        
        if (-not (Test-Path "venv")) {
            Write-Host "Création virtualenv..." -ForegroundColor Gray
            python -m venv venv
        }
        
        & .\venv\Scripts\Activate.ps1
        pip install -r requirements.txt -q
        
        Write-Host ""
        Write-Host "🚀 Lancement Backend..." -ForegroundColor Green
        Write-Host "   API: http://localhost:5000" -ForegroundColor Gray
        Write-Host "   Health: http://localhost:5000/health" -ForegroundColor Gray
        Write-Host ""
        
        python app.py
    }
    
    "3" {
        Write-Host ""
        Write-Host "🏃 Démarrage Frontend" -ForegroundColor Cyan
        Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""
        
        Set-Location frontend
        
        if (-not (Test-Path "node_modules")) {
            Write-Host "Installation dépendances..." -ForegroundColor Gray
            npm install -q
        }
        
        Write-Host ""
        Write-Host "🚀 Lancement Frontend..." -ForegroundColor Green
        Write-Host "   App: http://localhost:3000" -ForegroundColor Gray
        Write-Host ""
        
        npm run dev
    }
    
    "4" {
        Write-Host ""
        Write-Host "✅ Vérification Installation" -ForegroundColor Cyan
        Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""
        
        & powershell -File verify-integration.ps1
    }
    
    default {
        Write-Host "❌ Choix invalide" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                      ✅ Démarrage Terminé                         ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""
