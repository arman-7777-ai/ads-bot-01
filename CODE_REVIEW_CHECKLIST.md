# METAOS Code Review & Pull Request Verification Checklist

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document Status**: Baseline Approved Operational Control File  
**Classification**: Code Review & Pull Request Quality Standard  

---

## 1. Executive Summary
This checklist governs code reviews for all pull requests submitted to METAOS. Peer reviewers and automated CI bots must verify every check item before merging.

---

## 2. Review Checklist Items

- [ ] **Architecture Alignment**: Code matches specifications in `docs/` with zero unapproved deviations.
- [ ] **Multi-Tenant Isolation**: Queries enforce PostgreSQL `tenant_id` Row-Level Security (RLS).
- [ ] **AI Safety Bounds**: External ad mutations > $250 or > 25% budget jump enforce HITL approval modals.
- [ ] **Performance**: Zero synchronous blocking calls in API routes; heavy jobs offloaded to BullMQ.
- [ ] **Test Coverage**: Unit and integration test coverage meets or exceeds 85% lines.

---

## 3. References to Related Documents
- [DEFINITION_OF_DONE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/DEFINITION_OF_DONE.md)
- [CODE_STYLE_GUIDE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/CODE_STYLE_GUIDE.md)
