# FuelTracks System Design

## High-level flow

1. Device sends raw TCP payload to `tcp-server`
2. `tcp-server` validates and normalizes payloads
3. Normalized packets are forwarded to internal backend ingest APIs
4. Backend persists data to PostgreSQL
5. Backend emits live telemetry through Socket.IO
6. Frontend consumes REST APIs and realtime socket updates

## Current deployment recommendation

For now, deploy as a **modular monolith with a separate TCP service**:

- `frontend` behind Nginx
- `backend` as Express API + Socket.IO
- `tcp-server` as separate process/container
- `postgres` as managed DB or Docker container

## Scale path

### Stage 1: MVP / early production
- Docker Compose on a VPS
- Single Postgres instance
- Single backend instance
- Single TCP instance

### Stage 2: Growing device count
- Managed Postgres
- Redis for cache/session/device status
- Read replicas for analytics queries
- Separate alert processing worker
- Table partitioning for telemetry

### Stage 3: High scale
- Queue/stream layer (Kafka/RabbitMQ)
- Dedicated ingestion service
- Dedicated analytics/reporting service
- Kubernetes and autoscaling
- Centralized observability
