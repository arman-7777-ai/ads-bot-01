# METAOS Engineering Milestone Contract: Milestone 04

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Milestone ID**: `MILESTONE_04`  
**Milestone Title**: Connector Engine, Shopify & Meta API Integrations  
**Contract Status**: Baseline Approved Implementation Contract  
**Estimated Complexity**: 7 / 10  

---

## 1. Executive Summary
Milestone 04 delivers the Universal Connector Engine (`@metaos/connector-registry`), Shopify Connector (`@metaos/connector-shopify`), and Meta Ads Connector (`@metaos/connector-meta`). It establishes the abstract `IBaseConnector` interface, OAuth access token exchange flows, KMS envelope encryption, token-bucket rate limiters, and external API client adapters.

---

## 2. Implementation Scope & Deliverables
- Universal Connector interface `IBaseConnector` in `@metaos/connector-registry`.
- Shopify OAuth 2.0 and GraphQL client adapter (`2024-07`).
- Meta Graph API `v20.0` client adapter with system user OAuth exchange.
- Token-bucket rate limiter and Opossum circuit breaker wrappers.

---

## 3. Required Architecture References
- [08_CONNECTOR_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/08_CONNECTOR_ENGINE.md)
- [09_META_CONNECTOR.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/09_META_CONNECTOR.md)
- [10_SHOPIFY_CONNECTOR.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/10_SHOPIFY_CONNECTOR.md)

---

## 4. Acceptance Criteria & Definition of Done
1. Shopify OAuth flow completes, saving envelope-encrypted access tokens in DB.
2. Meta Graph API client successfully queries ad account insights across campaigns, ad sets, and ads.
3. Token-bucket rate limiter pauses execution when API rate limit headers exceed 80%.

---

## 5. References to Related Documents
- [MILESTONE_03.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/MILESTONE_03.md)
- [08_CONNECTOR_ENGINE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/08_CONNECTOR_ENGINE.md)
