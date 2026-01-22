#!/bin/bash

set -e

echo "ESSIVI Deployment Script"
echo "======================="

# Check environment
if [ ! -f .env ]; then
    echo "Creating .env from .env.example..."
    cp deployment/.env.example .env
    echo "Please edit .env with your configuration"
    exit 1
fi

echo "Building Docker images..."
docker-compose -f deployment/docker-compose.prod.yml build

echo "Starting services..."
docker-compose -f deployment/docker-compose.prod.yml up -d

echo "Running migrations..."
docker-compose -f deployment/docker-compose.prod.yml exec -T api python -c "
import psycopg2
import os

conn = psycopg2.connect(
    host=os.getenv('DB_HOST'),
    database=os.getenv('DB_NAME'),
    user=os.getenv('DB_USER'),
    password=os.getenv('DB_PASSWORD')
)

with open('backend/migrations/add_integrations.sql', 'r') as f:
    cur = conn.cursor()
    cur.execute(f.read())
    conn.commit()

cur.close()
conn.close()
"

echo "Deployment complete!"
echo "Web: http://localhost:3000"
echo "API: http://localhost:5000"
