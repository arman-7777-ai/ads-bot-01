# Multi-stage Enterprise Production Dockerfile for METAOS SaaS
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-libc6-compat libc6-compat

FROM base AS installer
COPY package*.json ./
COPY turbo.json ./
COPY apps/web/package.json ./apps/web/
COPY packages/core/package.json ./packages/core/
COPY packages/database/package.json ./packages/database/
COPY packages/storage/package.json ./packages/storage/
COPY packages/auth/package.json ./packages/auth/
COPY packages/context-engine/package.json ./packages/context-engine/
COPY packages/memory-engine/package.json ./packages/memory-engine/
COPY packages/connector-shopify/package.json ./packages/connector-shopify/
COPY packages/connector-meta/package.json ./packages/connector-meta/
COPY packages/ui-widgets/package.json ./packages/ui-widgets/
COPY packages/ai-gateway/package.json ./packages/ai-gateway/
COPY packages/agent-orchestrator/package.json ./packages/agent-orchestrator/
COPY packages/workflow-engine/package.json ./packages/workflow-engine/
COPY packages/testing-suite/package.json ./packages/testing-suite/
COPY packages/deployment/package.json ./packages/deployment/

RUN npm ci

COPY . .
ENV NODE_ENV=production
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3000

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=installer /app/apps/web/public ./apps/web/public
COPY --from=installer --chown=nextjs:nodejs /app/apps/web/.next ./apps/web/.next
COPY --from=installer /app/node_modules ./node_modules
COPY --from=installer /app/package.json ./package.json

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

CMD ["npm", "--prefix", "apps/web", "run", "start"]
