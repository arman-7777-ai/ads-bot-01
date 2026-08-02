# METAOS Master System Architecture Specification: Centralized Connector Registry

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-11-CONNECTOR-REGISTRY`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Connector Discovery, Versioning & Ecosystem Catalog Standard  

---

## 1. Executive Summary
This document specifies the architecture for the Centralized Connector Registry (`@metaos/connector-registry`). Serving as the dynamic service discovery, versioning, credential lookup, and capability negotiation framework for METAOS, the Connector Registry manages the lifecycle of all connected external systems. It allows the platform to dynamically discover, instantiate, inspect health, and route API calls to connected platforms across e-commerce, advertising networks, analytics engines, and productivity tools.

---

## 2. Connector Registry Ecosystem Architecture

```mermaid
graph TD
    subgraph Core Platform Consumers
        SyncEngine[Synchronization Engine]
        AgentOrchestrator[Multi-Agent Orchestrator]
        WebhookRouter[Webhook Engine Router]
    end

    subgraph Connector Registry Service [@metaos/connector-registry]
        Discovery[Connector Discovery & Factory]
        CredentialVault[Encrypted KMS Credential Vault]
        HealthMonitor[Health & SLA Monitor]
        CapabilityMatrix[Capability & Scope Matrix]
    end

    subgraph Active Connector Manifests
        MetaManifest[Meta Ads Manifest - v20.0]
        ShopifyManifest[Shopify Manifest - 2024-07]
        GoogleManifest[Google Ads Manifest (Future)]
        TikTokManifest[TikTok Ads Manifest (Future)]
        KlaviyoManifest[Klaviyo Manifest (Future)]
    end

    SyncEngine --> Discovery
    AgentOrchestrator --> Discovery
    WebhookRouter --> Discovery

    Discovery --> CredentialVault
    Discovery --> HealthMonitor
    Discovery --> CapabilityMatrix

    Discovery --> MetaManifest
    Discovery --> ShopifyManifest
    Discovery --> GoogleManifest
    Discovery --> TikTokManifest
    Discovery --> KlaviyoManifest
```

---

## 3. Registered Connector Catalog & Capability Specs

| Connector Key | Platform Category | Primary Protocol | Authentication Mode | Active Status |
| :--- | :--- | :--- | :--- | :---: |
| `meta_ads` | Advertising Platform | Meta Graph API `v20.0` | System User OAuth 2.0 | **CORE** |
| `shopify` | E-Commerce Engine | GraphQL / Bulk JSONL | Offline Access OAuth 2.0 | **CORE** |
| `google_ads` | Advertising Platform | gRPC / REST API | OAuth 2.0 Client Credentials | *PLANNED* |
| `google_analytics`| Web Analytics | GA4 Data API | OAuth 2.0 Service Account | *PLANNED* |
| `tiktok_ads` | Advertising Platform | TikTok Marketing API | OAuth 2.0 Authorization Code| *PLANNED* |
| `klaviyo` | Email & SMS Marketing| REST API `v3` | API Private Key Vault | *PLANNED* |
| `stripe` | Payment Processor | Stripe REST API | OAuth / Secret Key Vault | *PLANNED* |
| `triple_whale` | Attribution Engine | GraphQL / REST | API Key Authentication | *PLANNED* |
| `hyros` | Tracking Engine | REST API | API Key Authentication | *PLANNED* |
| `slack` / `discord`| Messaging Alerting | Webhooks / Bot Token | OAuth 2.0 / Bot Token | *PLANNED* |

---

## 4. Connector Metadata Manifest Contract

Every connector registered in the system provides a static metadata manifest defining its capabilities, supported entity types, and required permission scopes:

```typescript
// Shared Registry Contract (packages/connector-registry)
export interface IConnectorManifest {
  connectorId: string;
  name: string;
  category: "ADVERTISING" | "ECOMMERCE" | "ANALYTICS" | "MESSAGING" | "ATTRIBUTION";
  supportedVersion: string;
  authType: "OAUTH2_AUTHORIZATION_CODE" | "API_KEY" | "CLIENT_CREDENTIALS";
  requiredScopes: string[];
  supportedEntities: Array<{
    entityType: string; // e.g. "campaign", "product", "order"
    canRead: boolean;
    canWrite: boolean;
    supportsWebhooks: boolean;
  }>;
  rateLimitSpecs: {
    maxRequestsPerWindow: number;
    windowSeconds: number;
  };
}
```

---

## 5. Connection State & Health Verification Engine

1. **State Tracking**: Stores connections are tracked in `connector_accounts` table with statuses: `CONNECTED`, `DEGRADED`, `EXPIRED_TOKEN`, `DISCONNECTED`.
2. **Automated Probe**: A synthetic health check executes every 15 minutes per connection (`healthCheck()`). If an invalid token or revoked scope is detected, the status transitions to `EXPIRED_TOKEN` and triggers an in-app and email alert to the tenant admin.

---

## 6. References to Related Documents
- [08_CONNECTOR_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/08_CONNECTOR_ENGINE.md)
- [09_META_CONNECTOR.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/09_META_CONNECTOR.md)
- [10_SHOPIFY_CONNECTOR.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/10_SHOPIFY_CONNECTOR.md)
