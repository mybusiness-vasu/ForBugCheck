# Microfinance App - All-in-One Container Management

## Quick Start

### Build and start the container:
```powershell
docker-compose up -d --build
```

### View logs:
```powershell
docker-compose logs -f
```

### Stop the container:
```powershell
docker-compose down
```

### Restart the container:
```powershell
docker-compose restart
```

### Access the application:
- Frontend & API: http://localhost:8080
- API Endpoint: http://localhost:8080/api

### Check container status:
```powershell
docker ps
```

### Execute commands inside the container:
```powershell
# Access PostgreSQL
docker exec -it microfinance-all-in-one su - postgres -c "psql -U microfinance -d microfinance_db"

# View backend logs
docker exec microfinance-all-in-one tail -f /var/log/postgresql.log

# Restart backend server
docker exec microfinance-all-in-one pkill node
```

### Clean up (removes data):
```powershell
docker-compose down -v
```

## Architecture

This is an all-in-one container that includes:
- **Frontend**: React app served by Nginx on port 80
- **Backend**: Node.js Express API on port 3000
- **Database**: PostgreSQL 13

All services run inside a single Docker container, with Nginx reverse-proxying API calls to the Node.js backend.

## Data Persistence

Data is stored in a Docker volume named `postgres_data`. The data persists even after stopping the container. To completely reset:
```powershell
docker-compose down -v
docker-compose up -d --build
```
