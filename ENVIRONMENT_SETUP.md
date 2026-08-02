# METAOS Enterprise AI Operating System — Environment Setup Reference

This document provides a detailed reference for all environment variables used by **METAOS v1.0.0**.

---

## 1. Environment Variable Reference Matrix

| Variable Name | Required? | Default (Local Dev) | Purpose & Description |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | Yes | `development` | Environment mode (`development`, `production`, `test`). |
| `PORT` | No | `3000` | HTTP web application port. |
| `API_BASE_URL` | Yes | `http://localhost:3000` | Base URL for internal API route dispatches. |
| `NEXT_PUBLIC_APP_URL` | Yes | `http://localhost:3000` | Public application URL exposed to client browser context. |
| `JWT_SECRET` | Yes | *(Dev secret string)* | 32-byte secret used for signing and verifying JWT tokens. |
| `BETTER_AUTH_SECRET` | Yes | *(Dev secret string)* | Secret key used by `@metaos/auth` for session hashing. |
| `DATABASE_URL` | Optional | *(In-Memory DB fallback)* | PostgreSQL connection URI (`postgresql://user:pass@host:5432/dbname`). |
| `REDIS_URL` | Optional | *(In-Memory Cache fallback)* | Redis connection URI (`redis://host:6379`). |
| `OPENAI_API_KEY` | Optional | `""` *(Empty)* | OpenAI API key. Triggers `MockProvider` if empty or invalid. |
| `OPENAI_DEFAULT_MODEL` | No | `gpt-4o` | Primary LLM model identifier for AI Gateway. |
| `ANTHROPIC_API_KEY` | Optional | `""` | Anthropic Claude API key. |
| `GEMINI_API_KEY` | Optional | `""` | Google Gemini API key. |
| `SHOPIFY_API_KEY` | Optional | `""` | Shopify Partner App client ID. Gracefully handled in UI. |
| `SHOPIFY_API_SECRET` | Optional | `""` | Shopify Partner App client secret. |
| `META_APP_ID` | Optional | `""` | Meta App ID for Meta Marketing API. Gracefully handled in UI. |
| `META_APP_SECRET` | Optional | `""` | Meta App Secret for OAuth token exchange. |
| `META_SYSTEM_USER_TOKEN` | Optional | `""` | Meta System User Access Token for ad account operations. |
| `STORAGE_PROVIDER` | No | `local` | Object storage provider (`local` vs `s3`). |
| `LOCAL_STORAGE_PATH` | No | `./uploads` | Local directory for file uploads. |
| `KMS_MASTER_KEY_ID` | Yes | `kms_key_metaos_master_dev_01` | KMS Key identifier for connector token envelope encryption. |
| `DATA_ENCRYPTION_KEY` | Yes | *(32-byte hex string)* | AES-256 GCM encryption key for sensitive database fields. |

---

## 2. Default Fallback Architecture

METAOS is designed so that missing optional keys **never throw uncaught runtime exceptions**:

1. **AI Gateway Fallback**:
   When `OPENAI_API_KEY` is not present, `AIGatewayRouter` detects missing credentials and automatically delegates prompt completions to `MockProvider`. This produces simulated campaign analysis output with realistic token usage and latency metrics.

2. **Database Fallback**:
   If `DATABASE_URL` is unconfigured or PostgreSQL is unreachable, `@metaos/database` routes entity queries and mutations to `dbV2Store` (the in-memory schema store). All tenant, workspace, project, chat, and message data is preserved in memory with sub-5ms latency.

3. **Connector Fallback**:
   If Shopify or Meta API credentials are omitted, the Workspace UI renders the integrations in "Unconnected" status with clear call-to-action buttons for future integration setup.

---

## 3. Production Environment Overrides

When deploying to production (e.g. Docker or Vercel Enterprise):

- Set `NODE_ENV=production`.
- Ensure `JWT_SECRET`, `BETTER_AUTH_SECRET`, and `DATA_ENCRYPTION_KEY` are replaced with cryptographically random 256-bit keys.
- Supply a production `DATABASE_URL` with `sslmode=require`.
- Supply live `OPENAI_API_KEY`, `SHOPIFY_API_KEY`, and `META_SYSTEM_USER_TOKEN` secrets in your secret manager.
