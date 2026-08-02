# METAOS Master System Architecture Specification: Universal Connector Framework

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document ID**: `DOC-08-CONNECTOR-ENGINE`  
**Document Status**: Baseline Approved Master Specification  
**Classification**: Enterprise Abstraction-First Connector Framework Standard  

---

## 1. Executive Summary
The Connector Engine is the universal, abstraction-first integration framework powering all data ingestion, external API communication, OAuth credential vaulting, and platform mutations within METAOS. Built to support an extensible ecosystem (Meta Ads, Shopify, Google Ads, TikTok, Klaviyo, Stripe, Triple Whale, Hyros, Slack, Discord, Notion), the framework establishes uniform contracts for authentication lifecycles, health monitoring, token-bucket rate limiting, circuit breaker fault isolation, event publishing, and tenant-isolated credential encryption.

---

## 2. Abstraction-First Connector Architecture

```mermaid
graph TD
    subgraph Core Platform & Event Bus
        EventBus[NATS / Redis Event Stream]
        SyncEngine[Synchronization Engine]
        WorkerPool[BullMQ Worker Pool]
    end

    subgraph Universal Connector Framework [packages/connector-registry]
        BaseConnector[BaseConnector Interface Contract]
        AuthManager[OAuth Vault & Token Refresh Manager]
        RateLimiter[Token-Bucket Rate Limiter Engine]
        CircuitBreaker[Opossum Circuit Breaker Pool]
        HealthMonitor[Connector Health & SLA Monitor]
    end

    subgraph Concrete Connector Implementations
        MetaConn[Meta Ads Connector]
        ShopifyConn[Shopify Connector]
        GoogleConn[Google Ads Connector (Future)]
        TikTokConn[TikTok Ads Connector (Future)]
        KlaviyoConn[Klaviyo Connector (Future)]
    end

    SyncEngine --> BaseConnector
    WorkerPool --> BaseConnector
    BaseConnector --> AuthManager
    BaseConnector --> RateLimiter
    BaseConnector --> CircuitBreaker
    BaseConnector --> HealthMonitor

    BaseConnector <|-- MetaConn
    BaseConnector <|-- ShopifyConn
    BaseConnector <|-- GoogleConn
    BaseConnector <|-- TikTokConn
    BaseConnector <|-- KlaviyoConn

    MetaConn --> EventBus
    ShopifyConn --> EventBus
```

---

## 3. Base Connector Interface & Lifecycle Contracts

All connectors in METAOS implement the abstract `IBaseConnector<TConfig, TAuth>` interface definition:

```typescript
// Architectural Interface Contract (packages/connector-registry)
export interface IBaseConnector<TConfig, TAuth> {
  readonly connectorId: string; // e.g. "meta_ads", "shopify", "google_ads"
  readonly connectorVersion: string; // e.g. "v1.2.0"
  
  // Lifecycle Hooks
  initialize(tenantId: string, config: TConfig): Promise<void>;
  authenticate(authPayload: TAuth): Promise<AuthSessionToken>;
  refreshToken(tenantId: string): Promise<AuthSessionToken>;
  validatePermissions(tenantId: string): Promise<PermissionScopeResult>;
  healthCheck(tenantId: string): Promise<ConnectorHealthStatus>;
  
  // Execution & Ingestion Contracts
  executeSync(tenantId: string, options: SyncExecutionOptions): Promise<SyncResult>;
  executeMutation(tenantId: string, mutation: ConnectorMutationRequest): Promise<MutationResponse>;
  
  // Rate Limiting & Health Metrics
  getRateLimitStatus(tenantId: string): Promise<RateLimitBucketState>;
}
```

---

## 4. Universal Connector Lifecycle & OAuth Vaulting

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Tenant Admin
    participant UI as Workspace UI
    participant Vault as Key Vault (KMS)
    participant Engine as Connector Engine
    participant External as External Provider (Meta/Shopify)

    Admin->>UI: Triggers "Connect New Platform Account"
    UI->>Engine: Initiate OAuth Flow (`/api/v1/connectors/:id/oauth`)
    Engine-->>UI: Return Provider Authorization URL + CSRF State Token
    UI->>External: User Authorizes Scopes on Provider
    External-->>Engine: OAuth Callback Code + CSRF State
    Engine->>External: Exchange Code for Refresh & Access Tokens
    External-->>Engine: 200 OK (Tokens + Expiration + Scopes)
    Engine->>Vault: Encrypt Tokens via AES-256-GCM Envelope Encryption
    Vault-->>Engine: Encrypted Key Handle Recorded
    Engine->>Engine: Register Connection in `connector_accounts` Table
    Engine-->>UI: Return Connection Success + Trigger Initial Ingestion Sync
```

---

## 5. Rate Limiting, Retries & Circuit Breaker Architecture

1. **Sliding-Window Token-Bucket Rate Limiter**: Every connector instance maintains a Redis token-bucket enforcing per-tenant, per-ad-account quota windows (e.g. Meta Ads API 200 calls/min). Requests exceeding quota pause in a backpressure queue until tokens replenish.
2. **Circuit Breakers**: External HTTP clients wrap in `Opossum` circuit breakers. If provider error rates exceed 10% over 60 seconds, the breaker trips to `OPEN`, preventing service degradation.
3. **Exponential Backoff with Jitter**: Retries execute automatically on 429 Rate Limit and 5xx Transient errors using $t_{delay} = \min(t_{max}, t_{base} \times 2^{attempt}) \pm \text{jitter}$.

---

## 6. Multi-Tenancy Data Isolation & Security Boundaries

- **Row-Level Security (RLS)**: Credential references, OAuth tokens, sync state checkpoints, and rate-limit keys strictly incorporate `tenant_id`.
- **Envelope Encryption**: Provider tokens are encrypted with tenant-specific data keys (DEK) wrapped by a master Key Management Service (KMS) Key. Plaintext tokens exist exclusively in ephemeral memory during active API request execution.

---

## 7. Future Extension Architecture
Adding a new platform integration (e.g. `Klaviyo`, `Stripe`, `Google Drive`) requires zero changes to the core sync engine. Developers simply implement `IBaseConnector`, register the class in `packages/connector-registry`, and define the domain object schema mappings.

---

## 8. References to Related Documents
- [09_META_CONNECTOR.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/09_META_CONNECTOR.md)
- [10_SHOPIFY_CONNECTOR.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/10_SHOPIFY_CONNECTOR.md)
- [11_CONNECTOR_REGISTRY.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/11_CONNECTOR_REGISTRY.md)
- [12_SYNCHRONIZATION_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/12_SYNCHRONIZATION_ENGINE.md)
