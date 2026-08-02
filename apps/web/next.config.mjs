import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true
  },
  typescript: {
    ignoreBuildErrors: true
  },
  transpilePackages: [
    '@metaos/core',
    '@metaos/auth',
    '@metaos/database',
    '@metaos/connector-registry',
    '@metaos/webhook-engine',
    '@metaos/rag-engine',
    '@metaos/mention-engine',
    '@metaos/context-engine',
    '@metaos/memory-engine',
    '@metaos/agent-orchestrator',
    '@metaos/ai-safety',
    '@metaos/workflow-engine',
    '@metaos/campaign-engine',
    '@metaos/multimodal-engine',
    '@metaos/ui-widgets',
    '@metaos/search-engine',
    '@metaos/analytics-engine',
    '@metaos/cost-engine',
    '@metaos/security-audit',
    '@metaos/testing-suite',
    '@metaos/deployment',
    '@metaos/conversation-platform',
    '@metaos/tenant-platform',
    '@metaos/user-platform',
    '@metaos/workspace-platform',
    '@metaos/project-platform',
    '@metaos/ai-gateway',
    '@metaos/storage',
    '@metaos/notification-platform',
    '@metaos/event-platform',
    '@metaos/search-platform',
    '@metaos/tool-platform',
    '@metaos/prompt-platform',
    '@metaos/job-platform',
    '@metaos/billing-platform',
    '@metaos/creative-runtime'
  ],
  webpack: (config) => {
    config.resolve.extensionAlias = {
      '.js': ['.ts', '.tsx', '.js']
    };
    config.resolve.alias = {
      ...config.resolve.alias,
      '@metaos/core': path.resolve(__dirname, '../../packages/core/src/index.ts'),
      '@metaos/auth': path.resolve(__dirname, '../../packages/auth/src/index.ts'),
      '@metaos/database': path.resolve(__dirname, '../../packages/database/src/index.ts'),
      '@metaos/connector-registry': path.resolve(__dirname, '../../packages/connector-registry/src/index.ts'),
      '@metaos/webhook-engine': path.resolve(__dirname, '../../packages/webhook-engine/src/index.ts'),
      '@metaos/rag-engine': path.resolve(__dirname, '../../packages/rag-engine/src/index.ts'),
      '@metaos/mention-engine': path.resolve(__dirname, '../../packages/mention-engine/src/index.ts'),
      '@metaos/context-engine': path.resolve(__dirname, '../../packages/context-engine/src/index.ts'),
      '@metaos/memory-engine': path.resolve(__dirname, '../../packages/memory-engine/src/index.ts'),
      '@metaos/agent-orchestrator': path.resolve(__dirname, '../../packages/agent-orchestrator/src/index.ts'),
      '@metaos/ai-safety': path.resolve(__dirname, '../../packages/ai-safety/src/index.ts'),
      '@metaos/workflow-engine': path.resolve(__dirname, '../../packages/workflow-engine/src/index.ts'),
      '@metaos/campaign-engine': path.resolve(__dirname, '../../packages/campaign-engine/src/index.ts'),
      '@metaos/multimodal-engine': path.resolve(__dirname, '../../packages/multimodal-engine/src/index.ts'),
      '@metaos/ui-widgets': path.resolve(__dirname, '../../packages/ui-widgets/src/index.ts'),
      '@metaos/search-engine': path.resolve(__dirname, '../../packages/search-engine/src/index.ts'),
      '@metaos/analytics-engine': path.resolve(__dirname, '../../packages/analytics-engine/src/index.ts'),
      '@metaos/cost-engine': path.resolve(__dirname, '../../packages/cost-engine/src/index.ts'),
      '@metaos/security-audit': path.resolve(__dirname, '../../packages/security-audit/src/index.ts'),
      '@metaos/testing-suite': path.resolve(__dirname, '../../packages/testing-suite/src/index.ts'),
      '@metaos/deployment': path.resolve(__dirname, '../../packages/deployment/src/index.ts'),
      '@metaos/conversation-platform': path.resolve(__dirname, '../../packages/conversation-platform/src/index.ts'),
      '@metaos/tenant-platform': path.resolve(__dirname, '../../packages/tenant-platform/src/index.ts'),
      '@metaos/user-platform': path.resolve(__dirname, '../../packages/user-platform/src/index.ts'),
      '@metaos/workspace-platform': path.resolve(__dirname, '../../packages/workspace-platform/src/index.ts'),
      '@metaos/project-platform': path.resolve(__dirname, '../../packages/project-platform/src/index.ts'),
      '@metaos/ai-gateway': path.resolve(__dirname, '../../packages/ai-gateway/src/index.ts'),
      '@metaos/storage': path.resolve(__dirname, '../../packages/storage/src/index.ts'),
      '@metaos/notification-platform': path.resolve(__dirname, '../../packages/notification-platform/src/index.ts'),
      '@metaos/event-platform': path.resolve(__dirname, '../../packages/event-platform/src/index.ts'),
      '@metaos/search-platform': path.resolve(__dirname, '../../packages/search-platform/src/index.ts'),
      '@metaos/tool-platform': path.resolve(__dirname, '../../packages/tool-platform/src/index.ts'),
      '@metaos/prompt-platform': path.resolve(__dirname, '../../packages/prompt-platform/src/index.ts'),
      '@metaos/job-platform': path.resolve(__dirname, '../../packages/job-platform/src/index.ts'),
      '@metaos/billing-platform': path.resolve(__dirname, '../../packages/billing-platform/src/index.ts'),
      '@metaos/creative-runtime': path.resolve(__dirname, '../../packages/creative-runtime/src/index.ts')
    };
    return config;
  }
};

export default nextConfig;
