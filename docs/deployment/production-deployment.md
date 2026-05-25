# FuelTracks Production Deployment Guide

## Recommended first production setup
Use **Docker Compose on a VPS** for the first release.

## Suggested server size
- 2 to 4 vCPU
- 4 to 8 GB RAM
- SSD storage
- Ubuntu 22.04 or later

## Install dependencies on the server
```bash
sudo apt update
sudo apt install -y docker.io docker-compose-plugin git
sudo systemctl enable docker
sudo systemctl start docker
```

## Deploy steps
```bash
git clone <your-repo-url>
cd fueltracks
cp .env.example .env
nano .env
docker compose up -d --build
```

## Reverse proxy and SSL
Recommended options:
- Nginx + Certbot
- Cloudflare in front of the VPS

## Required production changes before go-live
- Replace all default secrets in `.env`
- Move PostgreSQL to managed service if possible
- Restrict backend and DB firewall access
- Add automated DB backups
- Add log rotation / centralized logs
- Add uptime monitoring and alerting

## Scale triggers
Move beyond VPS + Compose when:
- device count grows rapidly
- multiple TCP server replicas are required
- analytics queries impact ingestion performance
- your team needs zero-downtime rollout and autoscaling
