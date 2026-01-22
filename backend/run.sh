#!/bin/bash

# Install dependencies
pip install -r requirements.txt

# Initialize database
python -c "
import psycopg2
from psycopg2 import sql
import os

conn = psycopg2.connect(
    host=os.getenv('DB_HOST', 'localhost'),
    user=os.getenv('DB_USER', 'essivi_user'),
    password=os.getenv('DB_PASSWORD', 'essivi_password')
)
conn.autocommit = True
cur = conn.cursor()

try:
    cur.execute('CREATE DATABASE essivi_db')
except psycopg2.Error:
    pass

cur.close()
conn.close()
"

# Run migrations
python -c "
import psycopg2
import os

conn = psycopg2.connect(
    host=os.getenv('DB_HOST', 'localhost'),
    database=os.getenv('DB_NAME', 'essivi_db'),
    user=os.getenv('DB_USER', 'essivi_user'),
    password=os.getenv('DB_PASSWORD', 'essivi_password')
)

with open('schema.sql', 'r') as f:
    cur = conn.cursor()
    cur.execute(f.read())
    conn.commit()

cur.close()
conn.close()
"

# Run the application
python app.py
