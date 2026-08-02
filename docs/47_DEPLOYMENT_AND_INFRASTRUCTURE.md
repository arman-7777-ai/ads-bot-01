# METAOS Master System Architecture Specification: Deployment & Infrastructure Topology

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-47-DEPLOYMENT`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Infrastructure Architecture, Deployment Pipelines & Topology Standard  

---

## 1. Executive Summary
This document specifies the Infrastructure, Hosting, and Deployment Architecture for METAOS across Development, Staging, and Production environments. The infrastructure combines Vercel Enterprise Edge hosting for the Next.js App Router workspace, AWS RDS Multi-AZ PostgreSQL (with `pgvector`), Upstash / AWS ElastiCache Redis Cluster for background BullMQ queues, Docker/Kubernetes container pools for background workers, and Cloudflare Enterprise WAF for Edge security.

---

## 2. Global Production Deployment Topology

```mermaid
graph TD
    subgraph Edge & Network Layer [Cloudflare Enterprise]
        DNS[Global Anycast DNS]
        WAF[Cloudflare WAF / DDoS Protection]
        CDN[Edge Asset CDN & SSL 1.3]
    end

    subgraph Web Gateway Layer [Vercel Enterprise]
        AppRouter[Next.js App Router Serverless Nodes]
        EdgeMiddleware[Clerk Auth & Rate Limit Middleware]
    end

    subgraph Data & Persistence Layer [AWS Infrastructure]
        RDS[(AWS RDS PostgreSQL 16 Multi-AZ + pgvector)]
        ElastiCache[(AWS ElastiCache Redis Cluster)]
        S3[(AWS S3 Encrypted Object Store)]
    end

    subgraph Distributed Worker Cluster [AWS EKS / EC2 Pool]
        WorkerSync[Ingestion Sync Workers]
        WorkerAI[Multi-Agent Reasoning Workers]
        WorkerHooks[Webhook Processing Workers]
    end

    DNS --> WAF
    WAF --> CDN
    CDN --> AppRouter
    AppRouter --> EdgeMiddleware
    EdgeMiddleware --> RDS
    EdgeMiddleware --> ElastiCache
    AppRouter --> ElastiCache
    ElastiCache --> WorkerSync
    ElastiCache --> WorkerAI
    ElastiCache --> WorkerHooks
    WorkerSync --> RDS
    WorkerAI --> RDS
    WorkerAI --> S3
```

---

## 3. CI/CD Deployment Pipeline

```mermaid
gitGraph
    commit id: "Dev Baseline"
    branch feature/connector-enhancement
    checkout feature/connector-enhancement
    commit id: "Feature Work"
    commit id: "Add Unit Tests"
    checkout main
    merge feature/connector-enhancement id: "PR Merged"
    commit id: "Automated CI: Lint + Test + Golden Eval"
    commit id: "Deploy Staging"
    commit id: "Canary 10% Prod Rollout"
    commit id: "100% Production Launch"
```

1. **Continuous Integration**: Every PR runs automated TypeScript compilation, ESLint, Jest unit tests, integration tests, and AI evaluation benchmarks against golden datasets.
2. **Blue/Green Deployment**: Production builds deploy to isolated Vercel deployment URLs before atomic DNS alias swapping.

---

## 4. Disaster Recovery & Backup SLAs
- **Database Backups**: Point-in-Time Recovery (PITR) enabled with 35-day retention. Daily snapshots replicated cross-region to secondary AWS availability zones.
- **RPO / RTO Targets**: Recovery Point Objective (RPO) < 5 minutes; Recovery Time Objective (RTO) < 15 minutes.

---

## 5. References to Related Documents
- [02_SYSTEM_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/02_SYSTEM_ARCHITECTURE.md)
- [03_TECH_STACK.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/03_TECH_STACK.md)
- [48_TESTING_STRATEGY_AND_BENCHMARKS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/48_TESTING_STRATEGY_AND_BENCHMARKS.md)
