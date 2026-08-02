# METAOS Production Database Schema Reference

**Document ID**: `docs/production-readiness/reports/DATABASE_SCHEMA.md`  
**Prisma File**: `packages/database/prisma/schema.prisma`  

---

## 1. Core Models Summary

- **`Tenant`**: Root multi-tenant entity (`id`, `name`, `slug`, `tier`).
- **`User`**: User accounts with bcrypt hashed passwords (`tenantId`, `email`, `passwordHash`).
- **`Session`**: Authenticated session tokens (`tenantId`, `userId`, `token`, `expiresAt`).
- **`Chat` & `Message`**: AI Workspace conversation records & JSON metadata.
- **`FileRecord`**: Persistent multi-media asset library records (`storagePath`, `sizeBytes`).
- **`Integration`**: Connected Shopify & Meta OAuth/KMS encrypted credentials.
- **`MemoryRecord`**: AI Memory Engine vector search records & tags.
- **`CreativeProject`**: Creative OS Kanban board projects & script JSON.
- **`AuditLog`**: Tenant security audit trail records.
- **`ApiKey`**: Developer API authentication keys.
