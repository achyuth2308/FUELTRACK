# FuelTracks

FuelTracks is a starter monorepo for a fuel monitoring and live vehicle tracking platform.

## Services

- **tcp-server**: receives device packets over TCP, parses them, and forwards valid data
- **backend**: Express API for auth, vehicles, telemetry, fuel, and alerts
- **frontend**: React dashboard for operations teams
- **database**: PostgreSQL schema and seeds
- **simulators**: test clients for device packet simulation

## Quick start

### Option 1: Docker Compose

```bash
cp .env.example .env
docker compose up --build
```

Open:
- Frontend: http://localhost:3000
- Backend: http://localhost:4000/health
- TCP server: localhost:5000

### Option 2: Local development

```bash
npm install
npm run install:all
npm run dev
```

## Default demo login

- Email: `admin@fueltracks.local`
- Password: `password123`

## Recommended production path

For your current size, start with **Docker on a VPS**.

1. Put PostgreSQL on a managed service if budget allows
2. Deploy backend and TCP server as separate containers
3. Serve frontend through Nginx
4. Add SSL, backups, metrics, and log aggregation
5. Move to Kubernetes only when scale and team size justify it

## Next upgrades for real scale

- Move from technical-layer folders to domain modules in backend
- Add Redis for caching and device session state
- Add a queue (RabbitMQ/Kafka) between TCP ingestion and analytics workflows
- Partition telemetry tables by date/device volume
- Add tests, CI/CD, and central observability
