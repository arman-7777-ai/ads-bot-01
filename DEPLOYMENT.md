# METAOS Production Deployment Guide

**Document ID**: `DEPLOYMENT.md`  
**Classification**: Infrastructure Deployment Guide  

---

## 1. Prerequisites & Container Environment

- **Docker**: Engine version `24.0+`
- **Docker Compose**: `v2.20+`
- **PostgreSQL Database**: PostgreSQL `v15+` (Supabase / Neon / Managed Postgres)
- **Redis Cache**: Redis `v7+` (Upstash / Managed Redis)

---

## 2. Docker & Container Deployment

### Building & Running with Docker Compose

```bash
# 1. Clone repository
git clone https://github.com/your-org/metaos.git
cd metaos

# 2. Configure environment variables
cp .env.example .env

# 3. Build and launch container stack in detached mode
docker-compose up -d --build

# 4. Check running containers
docker-compose ps

# 5. Check application health
curl http://localhost:3000/api/health
```

---

## 3. Recommended Production Hosting Topology

```
                  ┌─────────────────────────────────────────┐
                  │          Cloudflare CDN / DNS           │
                  └────────────────────┬────────────────────┘
                                       │
                ┌──────────────────────┴──────────────────────┐
                ▼                                             ▼
    ┌───────────────────────┐                     ┌───────────────────────┐
    │ Vercel / Railway      │                     │ Railway / Render      │
    │ Frontend App Router   │                     │ Backend Engine Nodes  │
    └───────────┬───────────┘                     └───────────┬───────────┘
                │                                             │
                └──────────────────────┬──────────────────────┘
                                       │
      ┌──────────────────────┬─────────┴────────────┬──────────────────────┐
      ▼                      ▼                      ▼                      ▼
┌──────────────┐      ┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│ Neon DB      │      │ Upstash      │       │ Cloudflare   │       │ OpenAI /     │
│ PostgreSQL   │      │ Redis Cache  │       │ R2 Bucket    │       │ Anthropic    │
└──────────────┘      └──────────────┘       └──────────────┘       └──────────────┘
```

---

## 4. Environment Variables Checklist for Production

Ensure these environment variables are populated in your hosting provider configuration:

```env
NODE_ENV=production
PORT=3000
API_BASE_URL=https://metaos-api.yourdomain.com
NEXT_PUBLIC_APP_URL=https://metaos.yourdomain.com

JWT_SECRET=super_secret_jwt_encryption_key_32bytes_min!
BETTER_AUTH_SECRET=better_auth_production_secret_32bytes!

DATABASE_URL=postgresql://metaos_user:password@pg.neon.tech/metaos?sslmode=require
REDIS_URL=rediss://default:password@upstash.io:6379

OPENAI_API_KEY=sk-proj-your_production_openai_key
META_SYSTEM_USER_TOKEN=EAAG_your_production_meta_system_token
SHOPIFY_ACCESS_TOKEN=shpat_your_production_shopify_access_token
```

---

## 5. Production Health Verification Command

```bash
# Verify application health
curl -s http://localhost:3000/api/health | json_pp
```
Expected output:
```json
{
  "status": "healthy",
  "timestamp": "2026-08-02T14:20:00.000Z",
  "uptime": 3600,
  "services": {
    "database": "connected",
    "storage": "operational",
    "businessOrchestrator": "active"
  }
}
```
