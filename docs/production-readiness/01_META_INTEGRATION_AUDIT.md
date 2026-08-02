# METAOS Production Audit — Meta Integration

**Document ID**: `docs/production-readiness/01_META_INTEGRATION_AUDIT.md`  
**Target Package**: `@metaos/connector-meta` (`packages/connector-meta`)  
**Status**: Audit Complete — Remediation Required  

---

## 1. Source Code Inspection Findings

Inspection of [packages/connector-meta/src/meta-connector.ts](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/packages/connector-meta/src/meta-connector.ts) and `graph-api-client.ts` reveals:

### Fully Working:
- `MetaConnector` interface adherence to `IBaseConnector`.
- Ad account ID formatting (`act_*` prefixing).
- Initial token assignment and basic health check heartbeat.

### Partially Working:
- `fetchLiveTelemetry()` calls Meta Graph API v20.0 `insights` endpoint with parameters (`spend`, `impressions`, `clicks`, `ctr`, `purchase_roas`, `cost_per_conversion`).

### Broken / Mocked / Hardcoded Logic:
- **Silent Error Swallowing**: When direct Graph API request fails or access token is invalid, `fetchLiveTelemetry()` catches the exception with `console.warn` and returns a dummy zeroed payload (`spend: 0, roas: 0, cpa: 0, impressions: 0, clicks: 0, ctr: 0`).
- **Missing Action Endpoints**: No implementation for Meta Ad Creative creation (`POST /act_<AD_ACCOUNT_ID>/adcreatives`), Campaign budget scaling mutations (`POST /<CAMPAIGN_ID>`), Ad set pausing, or Ad set creation.
- **Missing KMS Vaulting**: Tokens are stored in plain memory strings rather than being envelope-encrypted via KMS AES-256-GCM.

---

## 2. Production Backlog Items

### ISSUE-META-01: Remove Zeroed Metric Fallback & Add Resilient Graph API Retry
- **Priority**: P0
- **Severity**: Critical
- **Root Cause**: `fetchLiveTelemetry()` catches API errors and returns `{ spend: 0, roas: 0 }` instead of throwing a typed `ConnectorRateLimitError` or triggering backoff retry.
- **Files Affected**: [packages/connector-meta/src/meta-connector.ts](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/packages/connector-meta/src/meta-connector.ts), `graph-api-client.ts`
- **Dependencies**: `@metaos/connector-registry`
- **Risk**: Financial dashboards show 0 spend when token expires instead of alerting user.
- **Estimated Complexity**: Medium (2 Days)
- **Implementation Strategy**: Wrap Graph API calls with `@metaos/connector-registry` token bucket rate limiter, exponential backoff with jitter, and typed exception propagation.
- **Acceptance Criteria**: Graph API 429 / 5xx errors trigger automatic retry; expired tokens throw `AuthenticationError`.
- **Testing Strategy**: Integration test with Nock HTTP mocking for 429 rate-limit and 500 server error retries.

### ISSUE-META-02: Implement Ad Creative Publishing & Budget Mutation Endpoints
- **Priority**: P0
- **Severity**: High
- **Root Cause**: Missing Graph API POST endpoints for ad creative publishing and campaign budget mutation.
- **Files Affected**: [packages/connector-meta/src/meta-connector.ts](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/packages/connector-meta/src/meta-connector.ts)
- **Dependencies**: `@metaos/core`
- **Risk**: Unable to publish generated ad creatives or execute automated campaign budget scaling.
- **Estimated Complexity**: High (3 Days)
- **Implementation Strategy**: Add `createAdCreative()`, `scaleCampaignBudget()`, `pauseAdSet()` methods.
- **Acceptance Criteria**: Valid Graph API payload assembly matching Meta Marketing API v20.0 specs.
- **Testing Strategy**: Unit and integration test suite with payload schema assertions.
