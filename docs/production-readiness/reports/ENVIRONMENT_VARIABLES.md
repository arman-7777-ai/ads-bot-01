# METAOS Environment Variables Reference

**Document ID**: `docs/production-readiness/reports/ENVIRONMENT_VARIABLES.md`  

---

```env
NODE_ENV=production
NEXTAUTH_URL=https://app.metaos.ai
NEXTAUTH_SECRET=prod_super_secret_session_jwt_key_32chars

DATABASE_URL=postgresql://metaos_user:prod_password@db.metaos.ai:5432/metaos_production?sslmode=require
REDIS_URL=rediss://default:prod_redis_password@redis.metaos.ai:6379

KMS_SECRET_KEY=kms_prod_aes256_master_key_908123749812

OPENAI_API_KEY=sk-proj-prod-openai-key-xxxxx
GEMINI_API_KEY=AIzaSy-prod-gemini-key-xxxxx

SHOPIFY_CLIENT_ID=sh_app_prod_client_id_123
SHOPIFY_CLIENT_SECRET=sh_app_prod_client_secret_456

META_APP_ID=109283746501
META_APP_SECRET=meta_prod_app_secret_789

STORAGE_BUCKET_NAME=metaos-production-r2-bucket
STORAGE_ENDPOINT_URL=https://r2.cloudflare.com
```
