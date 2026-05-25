# FuelTracks API Docs

## Health
- `GET /health`

## Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

## Vehicles
- `GET /api/vehicles`
- `GET /api/vehicles/:id`
- `POST /api/vehicles`

## Fuel
- `GET /api/fuel/:vehicleId`
- `POST /api/fuel/ingest` *(internal)*

## Alerts
- `GET /api/alerts?vehicleId=1`
- `POST /api/alerts/ingest` *(internal)*

## Telemetry
- `GET /api/telemetry/latest/:vehicleId`
- `GET /api/telemetry/history/:vehicleId`
- `POST /api/telemetry/ingest` *(internal)*

## Internal headers
For ingest endpoints, send:

```http
x-internal-token: <INTERNAL_API_TOKEN>
```
