# METAOS Master System Architecture Specification: Auth & Multi-Tenancy Architecture

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-41-AUTH-TENANCY`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Authentication, Authorization, RBAC & Multi-Tenancy Standard  

---

## 1. Executive Summary
The Auth & Multi-Tenancy System (`@metaos/auth`) defines the security architecture governing identity, session management, organization isolation, fine-grained Role-Based Access Control (RBAC), and API authentication within METAOS. Built on Clerk Auth (`@clerk/nextjs`) integrated natively with PostgreSQL Row-Level Security (RLS), the architecture guarantees strict data isolation across enterprise tenants.

---

## 2. Multi-Tenant Authorization & Security Topology

```mermaid
graph TD
    ClientReq[Incoming HTTP Request + Authorization Bearer JWT] --> Gateway[Next.js Edge Middleware]
    Gateway --> JWTVerifier[Clerk JWT Session Verifier]
    JWTVerifier --> OrgExtractor[Extract Organization ID & User Role]

    OrgExtractor --> DBContext[Set PostgreSQL Session Setting: app.current_tenant_id]
    DBContext --> RLSCheck{PostgreSQL Row-Level Security Policy Check}

    RLSCheck -- "tenant_id Matches" --> DBExecute[Execute Query / Mutation]
    RLSCheck -- "tenant_id Mismatch" --> SecurityBlock[403 Forbidden - Security Alert Logged]
```

---

## 3. Role-Based Access Control (RBAC) Permission Matrix

| Organization Role | View Analytics | Prompt AI Agents | Execute Ad Mutations | HITL Budget Approvals | Manage API Connections |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Owner / Admin** | YES | YES | YES | YES | YES |
| **Senior Media Buyer**| YES | YES | YES | YES (Up to $1,000) | NO |
| **Junior Media Buyer**| YES | YES | NO (Draft Only) | NO | NO |
| **Financial Auditor** | YES | NO | NO | NO | NO |
| **API Service Bot** | NO | YES (Scoped) | YES (Scoped) | NO | NO |

---

## 4. PostgreSQL Row-Level Security (RLS) Policy Contract
All database tables enforce strict RLS policies bound to session parameters:

```sql
-- Architectural Reference Pattern (packages/database/rls)
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON campaigns
  FOR ALL
  USING (tenant_id = current_setting('app.current_tenant_id', true));
```

---

## 5. References to Related Documents
- [02_SYSTEM_ARCHITECTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/02_SYSTEM_ARCHITECTURE.md)
- [05_DATABASE_SCHEMA.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/05_DATABASE_SCHEMA.md)
- [42_SECURITY_AND_COMPLIANCE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/42_SECURITY_AND_COMPLIANCE.md)
