# METAOS Enterprise Production Deployment Guide

**Document ID**: `docs/production-readiness/reports/DEPLOYMENT_GUIDE.md`  
**Classification**: System Administration & Deployment Manual  
**Version**: 1.0.0-production  

---

## 1. Overview & Architecture

METAOS is packaged as a high-performance Next.js 14 monorepo designed for cloud containerization (Docker, AWS ECS, GCP Cloud Run) or Edge serverless hosting (Vercel Enterprise).

---

## 2. Prerequisites

- **Node.js**: v20.x LTS or higher
- **Docker & Docker Compose**: v24.x+
- **PostgreSQL**: v16.x (Multi-AZ)
- **Redis**: v7.x Cluster

---

## 3. Quickstart Deployment via Docker Compose

```bash
# 1. Clone repository and navigate to workspace
git clone https://github.com/metaos-ai/ads-bot-01.git
cd ads-bot-01

# 2. Configure environment file
cp .env.example .env.production

# 3. Build and launch containerized production cluster
docker-compose up -d --build

# 4. Verify cluster status and readiness probe
curl http://localhost:3000/api/health
```

---

## 4. Vercel & AWS Production Deployment

1. **Deploy to Vercel**:
   - Import workspace root directory into Vercel.
   - Set Build Command: `npx turbo run build`.
   - Set Output Directory: `apps/web/.next`.
   - Inject environment variables listed in `ENVIRONMENT_VARIABLES.md`.
2. **Database Provisioning**:
   - Set `DATABASE_URL` pointing to AWS RDS or Supabase.
   - Run `npx prisma migrate deploy --schema packages/database/prisma/schema.prisma`.
