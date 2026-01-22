# Déploiement ESSIVI-Sarl

## Architecture

Le système ESSIVI-Sarl est composé de:

- **Web Admin (React.js)** - Port 3000
- **API Backend (Python/Flask)** - Port 5000
- **Base de données (PostgreSQL)** - Port 5432
- **Cache (Redis)** - Port 6379

## Déploiement Local (Docker Compose)

### Prérequis
- Docker et Docker Compose
- 4GB RAM minimum
- 2GB espace disque

### Installation

1. Cloner le repository
\`\`\`bash
git clone https://github.com/essivi/essivi-sarl.git
cd essivi-sarl
\`\`\`

2. Configurer les variables d'environnement
\`\`\`bash
cp deployment/.env.example .env
# Éditer .env avec vos valeurs
\`\`\`

3. Lancer le déploiement
\`\`\`bash
cd deployment
chmod +x deploy.sh
./deploy.sh
\`\`\`

4. Accéder aux services
- Web: http://localhost:3000
- API: http://localhost:5000
- Documentation API: http://localhost:5000/docs

## Déploiement Production

### Option 1: Vercel (Web Frontend)

\`\`\`bash
vercel deploy
\`\`\`

### Option 2: AWS, Azure, Google Cloud

\`\`\`bash
docker push essivi/api:latest
docker push essivi/web:latest

# Kubernetes deployment
kubectl apply -f deployment/k8s-deployment.yaml
\`\`\`

### Option 3: Heroku

\`\`\`bash
heroku create essivi-app
heroku addons:create heroku-postgresql:hobby-dev
git push heroku main
\`\`\`

## Configuration SMS

### Twilio
1. Créer un compte Twilio
2. Obtenir API Key et Auth Token
3. Configurer dans .env:
\`\`\`
SMS_PROVIDER=twilio
SMS_API_KEY=your_account_sid
SMS_AUTH_TOKEN=your_auth_token
SMS_FROM_NUMBER=+1XXXXX
\`\`\`

### Africel/Orange
1. S'inscrire à l'API SMS
2. Configurer dans .env:
\`\`\`
SMS_PROVIDER=africel
SMS_API_KEY=your_api_key
SMS_API_URL=https://api.orange-senegal.com/sms
\`\`\`

## Monitoring

- **Logs**: `docker-compose logs -f api`
- **Health Check**: `curl http://localhost:5000/health`
- **Prometheus Metrics**: http://localhost:5000/metrics

## Backup & Restore

### Backup
\`\`\`bash
docker-compose exec postgres pg_dump -U essivi_user essivi_db > backup.sql
\`\`\`

### Restore
\`\`\`bash
docker-compose exec -T postgres psql -U essivi_user essivi_db < backup.sql
\`\`\`

## Support

- Documentation: https://docs.essivi.com
- Email: support@essivi.com
- Phone: +221 XX XX XX XX
\`\`\`

```json file="" isHidden
