# METAOS Production Audit — Shopify Integration

**Document ID**: `docs/production-readiness/02_SHOPIFY_AUDIT.md`  
**Target Package**: `@metaos/connector-shopify` (`packages/connector-shopify`)  
**Status**: Audit Complete — Remediation Required  

---

## 1. Source Code Inspection Findings

Inspection of [packages/connector-shopify/src/shopify-connector.ts](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/packages/connector-shopify/src/shopify-connector.ts) reveals:

### Fully Working:
- `ShopifyConnector` interface adherence to `IBaseConnector`.
- Clean domain normalization (`replace(/^https?:\/\//, '')`).
- Top products calculation and revenue aggregation over orders arrays.

### Broken / Mocked / Hardcoded Logic:
- **Hardcoded Mock Fallback Payload** (Lines 101–110 and 114–123): When direct API request fails or store returns 0 orders, `fetchLiveTelemetry()` falls back to hardcoded mock numbers:
  ```typescript
  return {
    totalRevenue: 28450.00,
    totalOrders: 196,
    aov: 145.15,
    currency: 'USD',
    topProducts: [
      { title: 'Enterprise Growth Pass', quantity: 84 },
      { title: 'Meta Ads Scaling Suite', quantity: 62 },
      { title: 'Shopify Telemetry Core', quantity: 50 }
    ]
  };
  ```
- **Unpipelined Webhooks**: Webhook HMAC validation helper exists, but incoming webhooks (`products/create`, `products/update`, `orders/create`) are not updating `products` and `orders` PostgreSQL tables in real time.

---

## 2. Production Backlog Items

### ISSUE-SHOP-01: Remove Hardcoded Mock Store Fallback
- **Priority**: P0
- **Severity**: Critical
- **Root Cause**: `fetchLiveTelemetry()` returns hardcoded $28,450.00 revenue when API calls fail or order count is zero.
- **Files Affected**: [packages/connector-shopify/src/shopify-connector.ts](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/packages/connector-shopify/src/shopify-connector.ts)
- **Dependencies**: `@metaos/core`
- **Risk**: Renders fake financial data to enterprise merchants when offline.
- **Estimated Complexity**: Low (1 Day)
- **Implementation Strategy**: Remove hardcoded object return; return actual zeroed metric object or throw typed `ConnectorRateLimitError` / `AuthenticationError`.
- **Acceptance Criteria**: Zero mock store titles ('Enterprise Growth Pass') in codebase.
- **Testing Strategy**: Unit tests asserting clean error propagation and empty state handling.

### ISSUE-SHOP-02: Implement Live Shopify Product Catalog & Order Webhook Sync
- **Priority**: P0
- **Severity**: High
- **Root Cause**: Webhook receiver enqueues events, but delta sync worker is unpipelined to PostgreSQL database tables (`products`, `orders`, `variants`).
- **Files Affected**: [packages/connector-shopify/src/shopify-connector.ts](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/packages/connector-shopify/src/shopify-connector.ts), `packages/webhook-engine/src/sync-engine.ts`
- **Dependencies**: `@metaos/database`, `@metaos/webhook-engine`
- **Risk**: Product catalog and inventory levels desynchronize between Shopify and METAOS.
- **Estimated Complexity**: High (3 Days)
- **Implementation Strategy**: Wire `ShopifySyncWorker` to process webhook payloads and execute upsert queries into `products` and `orders` tables.
- **Acceptance Criteria**: Live Shopify webhook events update PostgreSQL records in < 100ms.
- **Testing Strategy**: End-to-end webhook ingestion integration test with database assertion.
