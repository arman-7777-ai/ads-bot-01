# METAOS Universal Definition of Done (DoD)

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document Status**: Baseline Approved Operational Control File  
**Classification**: Universal Quality Assurance & Milestone Verification Standard  

---

## 1. Executive Summary
This document establishes the Universal Definition of Done (DoD) for METAOS. Every feature, package, pull request, and milestone contract MUST satisfy all criteria documented herein before code can be merged or signed off as complete.

---

## 2. Universal Definition of Done Criteria

### 2.1 Code Quality & Static Analysis
- [ ] 100% strict TypeScript compilation with zero `any` types and zero implicit returns.
- [ ] ESLint and Prettier run cleanly with 0 errors and 0 warnings.
- [ ] Code passes duplication checks (`jscpd` < 3% duplication).

### 2.2 Architectural Compliance
- [ ] Code strictly implements the design specifications in `docs/` with zero deviation.
- [ ] Model provider calls route exclusively through `ILLMProviderAdapter`.
- [ ] External API calls route through token-bucket rate limiters and circuit breakers.

### 2.3 Security & Multi-Tenancy
- [ ] All database queries enforce `tenant_id` Row-Level Security (RLS).
- [ ] API keys and OAuth tokens use AES-256-GCM envelope encryption.
- [ ] Automated PII redactor scrubs sensitive customer data before LLM prompt assembly.
- [ ] Automated mutation requests > $250 or > 25% budget jump require HITL approval modals.

### 2.4 Testing & Performance
- [ ] Unit test line coverage > 85% across all modified packages.
- [ ] Integration tests verify database RLS isolation and Redis queue handlers.
- [ ] Edge API Gateway response P95 < 45ms; LLM streaming TTFT < 600ms.

---

## 3. References to Related Documents
- [ENGINEERING_STANDARDS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/ENGINEERING_STANDARDS.md)
- [CODE_REVIEW_CHECKLIST.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/CODE_REVIEW_CHECKLIST.md)
- [TESTING_CHECKLIST.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/TESTING_CHECKLIST.md)
