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

# Check if database is already initialized by looking for a marker table
echo "🔧 Checking database initialization status..."
DB_INITIALIZED=$(PGPASSWORD=microfinance123 psql -h localhost -U microfinance -d microfinance_db -tAc "SELECT EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name='borrowers');" 2>/dev/null || echo "false")

if [ "$DB_INITIALIZED" = "t" ] || [ "$DB_INITIALIZED" = "true" ]; then
  echo "✅ Database already initialized - preserving existing data (including audit logs)"
  
  # Show audit log count for verification
  AUDIT_COUNT=$(PGPASSWORD=microfinance123 psql -h localhost -U microfinance -d microfinance_db -tAc "SELECT COUNT(*) FROM audit_logs;" 2>/dev/null || echo "0")
  echo "📊 Current audit log count: $AUDIT_COUNT"
else
  echo "🔧 First-time initialization - running init.sql..."
  PGPASSWORD=microfinance123 psql -h localhost -U microfinance -d microfinance_db -f /app/init.sql
  echo "✅ Database initialized successfully"
fi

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
