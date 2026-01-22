# Script de vérification de l'intégration Frontend-Backend (Windows)

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "🔍 Vérification Intégration ESSIVI" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Vérifier Backend
Write-Host "📦 Vérification Backend..." -ForegroundColor Yellow

$backendFiles = @(
    "backend/app.py",
    "backend/.env",
    "backend/requirements.txt",
    "backend/routes/integrations.py",
    "backend/integrations/gps_service.py",
    "backend/integrations/sms_service.py",
    "backend/integrations/notification_service.py"
)

foreach ($file in $backendFiles) {
    if (Test-Path $file) {
        Write-Host "✅ $file trouvé" -ForegroundColor Green
    } else {
        Write-Host "❌ $file manquant" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "📦 Vérification Frontend..." -ForegroundColor Yellow

$frontendFiles = @(
    "frontend/lib/api-client.ts",
    "frontend/lib/api-types.ts",
    "frontend/hooks/use-api.ts",
    "frontend/.env.local",
    "frontend/components/auth-provider.tsx",
    "frontend/app/layout.tsx"
)

foreach ($file in $frontendFiles) {
    if (Test-Path $file) {
        Write-Host "✅ $file trouvé" -ForegroundColor Green
    } else {
        Write-Host "❌ $file manquant" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "📚 Vérification Documentation..." -ForegroundColor Yellow

$docFiles = @(
    "SETUP.md",
    "ARCHITECTURE.md",
    "README_INTEGRATION.md",
    "frontend/COMMUNICATION.md",
    "backend/CORRECTIONS.md"
)

foreach ($file in $docFiles) {
    if (Test-Path $file) {
        Write-Host "✅ $file trouvé" -ForegroundColor Green
    } else {
        Write-Host "❌ $file manquant" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "📋 Vérification Exemples..." -ForegroundColor Yellow

$exampleFiles = @(
    "frontend/app/login/page.example.tsx",
    "frontend/app/client/login/page.example.tsx",
    "frontend/components/orders/orders-list.example.tsx",
    "frontend/components/agent/gps-tracker.example.tsx"
)

foreach ($file in $exampleFiles) {
    if (Test-Path $file) {
        Write-Host "✅ $file trouvé" -ForegroundColor Green
    } else {
        Write-Host "❌ $file manquant" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "✅ Vérification complète!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Prochaines étapes:" -ForegroundColor Yellow
Write-Host "1. Démarrer le backend: cd backend && python app.py" -ForegroundColor White
Write-Host "2. Démarrer le frontend: cd frontend && npm run dev" -ForegroundColor White
Write-Host "3. Consulter SETUP.md pour les instructions détaillées" -ForegroundColor White
Write-Host "4. Consulter COMMUNICATION.md pour les exemples d'utilisation" -ForegroundColor White
