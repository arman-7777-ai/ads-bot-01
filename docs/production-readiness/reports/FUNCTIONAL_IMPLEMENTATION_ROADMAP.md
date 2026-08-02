# METAOS Platform — Prioritized Functional Implementation Roadmap

**Document ID**: `docs/production-readiness/reports/FUNCTIONAL_IMPLEMENTATION_ROADMAP.md`  
**Classification**: Engine Execution Roadmap  
**Target Release**: METAOS Enterprise Engine v1.0 Operational Release  
**Guiding Principle**: **NO NEW FEATURES. NO NEW MODULES. NO UI REDESIGN.** Complete existing backend engine logic only.  

---

## 1. Executive Strategy

The functional implementation roadmap is structured into 3 tightly focused phases. Every work package is strictly dedicated to connecting existing UI components to real backend APIs, database persistence, and external connector feeds (`ShopifyConnector`, `MetaConnector`, `MemoryEngine`).

---

## 2. Execution Phases & Milestones

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                ENGINE IMPLEMENTATION ROADMAP                                    │
├─────────────────────┼───────────────────────────────────────┼─────────────────────────┼──────────┤
│ Phase ID            │ Operational Goal                      │ Key Tasks               │ Effort   │
├─────────────────────┼───────────────────────────────────────┼─────────────────────────┼──────────┤
│ PHASE-1-MUTATIONS   │ Real Campaign & Order Mutations       │ GAP-META-01, GAP-SHOPIFY-01, GAP-CREATIVE-01 │ 1.5 Days │
│ PHASE-2-DATA-FLOWS  │ Cursor Pagination & File Storage      │ GAP-SHOPIFY-02, GAP-CREATIVE-02               │ 1.0 Days │
│ PHASE-3-VAULT-PING  │ Live Integration Handshake            │ GAP-VAULT-01                                  │ 0.25 Days│
└─────────────────────┴───────────────────────────────────────┴─────────────────────────┴──────────┘
```

---

## 3. Phase Details

### Phase 1: High-Priority Campaign & Order Mutations (`PHASE-1-MUTATIONS`)

#### Task 1.1: Connect Inline Campaign Budget Updates (`GAP-META-01`)
- **Action**: Update `apps/web/components/meta-intel/campaigns-tab.tsx` to handle daily budget input blur/submit and dispatch `POST /api/meta/campaigns` with `action: 'updateBudget'`.
- **Target Backend**: `MetaConnector.updateCampaign(campaignId, { daily_budget })`.

#### Task 1.2: Connect Inventory Reorder Draft Orders (`GAP-SHOPIFY-01`)
- **Action**: Add `POST /api/shopify/reorder` endpoint and wire `InventoryTab` "Reorder Stock →" button to create Draft Orders in Shopify Admin API.
- **Target Backend**: `ShopifyConnector`.

#### Task 1.3: Connect Meta Ad Deployment Queue (`GAP-CREATIVE-01`)
- **Action**: Wire `PublishingTab` "Deploy to Meta Ads →" button to dispatch `POST /api/meta/campaigns` with `action: 'createAd'`.
- **Target Backend**: `MetaConnector.createAdCreative` and `createAd`.

---

### Phase 2: Medium-Priority Data Flows & Storage (`PHASE-2-DATA-FLOWS`)

#### Task 2.1: Implement Cursor-Based Order Pagination (`GAP-SHOPIFY-02`)
- **Action**: Add `page_info` cursor pagination support to `/api/shopify/intelligence` and update `OrdersTab` page controls.
- **Target Backend**: `ShopifyConnector.fetchOrders`.

#### Task 2.2: Implement Asset File Upload Persistence (`GAP-CREATIVE-02`)
- **Action**: Connect `AssetsTab` drag & drop upload zone to `POST /api/creative/assets` using `FormData` stream upload.
- **Target Backend**: `packages/storage`.

---

### Phase 3: Vault Live Validation (`PHASE-3-VAULT-PING`)

#### Task 3.1: Live Handshake Key Verification (`GAP-VAULT-01`)
- **Action**: Add live API handshake check to `ShopifyModal` and `MetaModal` token submission.
- **Target Backend**: `ShopifyConnector.fetchLiveTelemetry`, `MetaConnector.fetchLiveTelemetry`.
