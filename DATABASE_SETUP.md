# Microfinance Software - Database Setup Guide

## 🎯 Overview

Your application now uses a **real PostgreSQL database** running in Docker for data persistence. Data will no longer vanish on browser refresh!

## 📦 Architecture

```
React App (localhost:5173) → Express API (localhost:3000) → PostgreSQL (Docker :5432)
```

## 🚀 Getting Started

### Step 1: Install Dependencies

```powershell
npm install
```

This installs both frontend and backend dependencies including:
- `axios` - HTTP client
- `express` - Backend API server
- `pg` - PostgreSQL client
- `cors` - Cross-origin resource sharing
- `dotenv` - Environment variables
- `concurrently` - Run multiple commands

### Step 2: Start PostgreSQL Database

```powershell
npm run db:up
```

This command:
- Starts a PostgreSQL 16 container
- Creates the `microfinance_db` database
- Runs `init.sql` to create all tables
- Loads demo data (borrowers, loans, collections, etc.)

**Wait for**: `✓ Connected to PostgreSQL database` message

### Step 3: Start the Application

```powershell
npm run dev
```

This starts:
- **Express API server** on port 3000
- **Vite dev server** on port 5173

### Step 4: Access the App

Open your browser to: **http://localhost:5173**

## 📝 Available Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start both frontend and backend servers |
| `npm run client` | Start only Vite (frontend) |
| `npm run server` | Start only Express (backend) |
| `npm run db:up` | Start PostgreSQL container |
| `npm run db:down` | Stop PostgreSQL container |
| `npm run db:reset` | Reset database (delete all data and recreate) |

## 🗄️ Database Schema

### Tables Created:
- **borrowers** - Customer information
- **loan_types** - Loan product configurations
- **loans** - Active and closed loans
- **collections** - Payment records
- **staff** - Employee management
- **repayment_methods** - Payment method configurations

### Demo Data:
- 3 borrowers
- 3 loan types (Business, Daily, Weekly)
- 5 staff members
- 4 repayment methods
- 2 active loans
- 3 collections

## 🔧 Configuration

### Environment Variables (`.env`):

```env
VITE_API_URL=http://localhost:3000/api
DB_HOST=localhost
DB_PORT=5432
DB_NAME=microfinance_db
DB_USER=microfinance
DB_PASSWORD=microfinance123
```

## 🎨 What Changed?

### 1. **DataContext.tsx**
- Replaced `useState` with API calls
- All CRUD operations now interact with PostgreSQL
- Added loading state while fetching data
- Added toast notifications for success/error

### 2. **API Client** (`src/lib/api.ts`)
- Axios-based HTTP client
- Organized API endpoints by entity
- Consistent error handling

### 3. **Express Server** (`server/`)
- REST API endpoints for all entities
- PostgreSQL connection pooling
- Transaction support for collections
- Proper error handling

## 🛠️ Troubleshooting

### Database Not Starting?
```powershell
# Check if Docker is running
docker ps

# Check logs
docker logs microfinance-db

# Restart container
npm run db:down
npm run db:up
```

### Port Already in Use?
- **5173 (Frontend)**: Another Vite app is running
- **3000 (Backend)**: Another server is running
- **5432 (Database)**: Another PostgreSQL instance is running

Stop the conflicting service or change ports in `.env`

### Data Not Loading?
1. Ensure database is running: `docker ps | Select-String microfinance-db`
2. Check backend server logs for errors
3. Open browser console (F12) to see API errors

## 📊 Testing Data Persistence

1. Add a new borrower/loan/collection
2. Refresh the browser (F5)
3. ✅ Data should still be there!
4. Stop and restart the app: `Ctrl+C` then `npm run dev`
5. ✅ Data persists across restarts

## 🔄 Resetting to Demo Data

```powershell
npm run db:reset
```

This will:
- Delete all existing data
- Recreate tables
- Load fresh demo data

## 📝 Next Steps

- [ ] Add user authentication
- [ ] Implement backup/restore functionality
- [ ] Add data validation middleware
- [ ] Create database migrations
- [ ] Set up production deployment

## 🆘 Need Help?

- Check `server/` logs for backend errors
- Check browser console for frontend errors
- Verify `.env` configuration
- Ensure Docker is running

---

**Enjoy your persistent microfinance application! 🎉**
