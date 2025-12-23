#!/bin/bash
set -e

echo "🚀 Starting Microfinance Application..."

# Start PostgreSQL
echo "📊 Starting PostgreSQL..."
service postgresql start

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
until pg_isready -U microfinance -d microfinance_db > /dev/null 2>&1; do
  sleep 1
done
echo "✅ PostgreSQL is ready"

# Initialize database if needed
echo "🔧 Initializing database..."
PGPASSWORD=microfinance123 psql -h localhost -U microfinance -d microfinance_db -f /app/init.sql 2>/dev/null || echo "Database already initialized"

# Start the Node.js backend server
echo "🔌 Starting backend API server..."
cd /app
node --max-old-space-size=512 backend/index.js &
BACKEND_PID=$!

# Wait for backend to be ready
echo "⏳ Waiting for backend API to be ready..."
sleep 3

echo "✅ All services started successfully!"
echo "📊 Backend API: http://localhost:3000/api"
echo "🌐 Frontend: http://localhost:80"

# Start nginx in foreground
echo "🌐 Starting Nginx..."
nginx -g "daemon off;"
