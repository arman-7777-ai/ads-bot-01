# METAOS Production Audit — UI & Workspace Application

**Document ID**: `docs/production-readiness/10_UI_AUDIT.md`  
**Target Package**: `apps/web`  
**Status**: Audit Complete — Remediation Required  

---

## 1. Source Code Inspection Findings

Inspection of [apps/web/app/workspace/page.tsx](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/apps/web/app/workspace/page.tsx) reveals:

### Fully Working:
- Single-page Next.js App Router workspace shell with sidebar navigation.
- Chat interface with Markdown message rendering, code block formatting, and auto-scroll.
- Framer Motion animation effects across tab switches and modals.

### Broken / Mocked / Hardcoded Logic:
- **Hardcoded Integration Credentials**: Lines 91-92 in `apps/web/app/workspace/page.tsx` contain hardcoded shop domain and access token strings in state initializers:
  ```typescript
  const [shopifyStoreUrl, setShopifyStoreUrl] = useState('production-store.myshopify.com');
  const [shopifyAccessToken, setShopifyAccessToken] = useState('shpss_xxxxxxxxxxxxxxxxxxxxxxxx');
  ```
- **Single Mode Constraints**: Hardcoded orange theme variables without CSS custom variable support for mode switching.

---

## 2. Production Backlog Items

### ISSUE-UI-01: Remove Hardcoded Credentials & Connect Vaulted Integrations Store
- **Priority**: P0
- **Severity**: Critical
- **Root Cause**: Workspace state initializes with hardcoded Shopify store domain and token string.
- **Files Affected**: [apps/web/app/workspace/page.tsx](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/apps/web/app/workspace/page.tsx)
- **Dependencies**: `@metaos/auth`, `@metaos/database`
- **Risk**: Exposes mock credential strings in client UI bundle; overwrites user store preferences.
- **Estimated Complexity**: Medium (2 Days)
- **Implementation Strategy**: Fetch integration status dynamically from `/api/integrations` backed by PostgreSQL KMS encrypted vault.
- **Acceptance Criteria**: Zero hardcoded token or domain strings in UI component state.
- **Testing Strategy**: React component render test asserting empty integration state prior to user authorization.
