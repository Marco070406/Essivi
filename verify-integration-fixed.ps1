# Script de vÃ©rification de l'intÃ©gration Frontend-Backend (Windows)

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "ðŸ” VÃ©rification IntÃ©gration ESSIVI" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# VÃ©rifier Backend
Write-Host "ðŸ“¦ VÃ©rification Backend..." -ForegroundColor Yellow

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
        Write-Host "âœ… $file trouvÃ©" -ForegroundColor Green
    } else {
        Write-Host "âŒ $file manquant" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "ðŸ“¦ VÃ©rification Frontend..." -ForegroundColor Yellow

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
        Write-Host "âœ… $file trouvÃ©" -ForegroundColor Green
    } else {
        Write-Host "âŒ $file manquant" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "ðŸ“š VÃ©rification Documentation..." -ForegroundColor Yellow

$docFiles = @(
    "SETUP.md",
    "ARCHITECTURE.md",
    "README_INTEGRATION.md",
    "frontend/COMMUNICATION.md",
    "backend/CORRECTIONS.md"
)

foreach ($file in $docFiles) {
    if (Test-Path $file) {
        Write-Host "âœ… $file trouvÃ©" -ForegroundColor Green
    } else {
        Write-Host "âŒ $file manquant" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "ðŸ“‹ VÃ©rification Exemples..." -ForegroundColor Yellow

$exampleFiles = @(
    "frontend/app/login/page.example.tsx",
    "frontend/app/client/login/page.example.tsx",
    "frontend/components/orders/orders-list.example.tsx",
    "frontend/components/agent/gps-tracker.example.tsx"
)

foreach ($file in $exampleFiles) {
    if (Test-Path $file) {
        Write-Host "âœ… $file trouvÃ©" -ForegroundColor Green
    } else {
        Write-Host "âŒ $file manquant" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "âœ… VÃ©rification complÃ¨te!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Prochaines Ã©tapes:" -ForegroundColor Yellow
Write-Host "1. DÃ©marrer le backend: cd backend && python app.py" -ForegroundColor White
Write-Host "2. DÃ©marrer le frontend: cd frontend && npm run dev" -ForegroundColor White
Write-Host "3. Consulter SETUP.md pour les instructions dÃ©taillÃ©es" -ForegroundColor White
Write-Host "4. Consulter COMMUNICATION.md pour les exemples d'utilisation" -ForegroundColor White

