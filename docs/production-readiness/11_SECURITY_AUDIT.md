# METAOS Production Audit — Security & Governance

**Document ID**: `docs/production-readiness/11_SECURITY_AUDIT.md`  
**Target Package**: `@metaos/auth`, `@metaos/security-audit`, `@metaos/ai-safety`  
**Status**: Audit Complete — Remediation Required  

---

## 1. Source Code Inspection Findings

Inspection of `@metaos/auth`, `@metaos/security-audit`, and `@metaos/ai-safety` reveals:

### Fully Working:
- Multi-tenant role authorization matrix (`ROLE_PERMISSIONS_MATRIX`) in `packages/auth/src/permissions.ts`.
- Default-deny RBAC policy functions (`hasPermission`, `authorize`, `assertRole`).
- Audit logging writer in `@metaos/security-audit`.
- PII redaction and ad policy interceptors in `@metaos/ai-safety`.

### Security Gaps:
- **KMS Secret Key Rotation**: OAuth tokens stored in `integrations` table require dynamic envelope encryption rotation scripts.

---

## 2. Production Backlog Items

### ISSUE-SEC-01: Automated AES-256-GCM Envelope Encryption Key Rotation Script
- **Priority**: P1
- **Severity**: High
- **Root Cause**: Cryptographic key rotation manager lacks automated CLI script for rotating tenant KMS data encryption keys (DEKs).
- **Files Affected**: `packages/security-audit/src/kms-manager.ts`
- **Dependencies**: `@metaos/core`
- **Risk**: Key compromise without rotation capability violates SOC2 / GDPR compliance.
- **Estimated Complexity**: Medium (2 Days)
- **Implementation Strategy**: Build automated key rotation worker re-encrypting DEKs with newly generated master key.
- **Acceptance Criteria**: Key rotation re-encrypts all stored integration tokens without downtime.
- **Testing Strategy**: Integration test asserting decryption success after DEK rotation.
