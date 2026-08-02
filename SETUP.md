# METAOS Enterprise AI Operating System — Complete Setup Guide

Welcome to **METAOS**, the Enterprise AI Operating System for Meta Ads & Shopify. This guide will walk you step-by-step from cloning the repository to launching a fully operational production-grade local environment.

---

## 1. Prerequisites & System Requirements

Ensure your development machine has the following tools installed:

| Tool | Minimum Version | Recommended Version | Verification Command |
| :--- | :--- | :--- | :--- |
| **Node.js** | `>= 20.0.0` | `20.14.0 LTS` | `node -v` |
| **npm** | `>= 10.0.0` | `10.8.1` | `npm -v` |
| **pnpm** (optional) | `>= 9.0.0` | `9.4.0` | `pnpm -v` |
| **Git** | `>= 2.40.0` | `2.45.0` | `git --version` |
| **Docker Desktop** (optional) | `>= 4.25.0` | `4.30.0` | `docker --version` |

---

## 2. Quickstart Sequence (Sub-2 Minute Setup)

Follow these 5 simple steps to get METAOS running on your machine:

```bash
# Step 1: Clone the repository
git clone https://github.com/metaos-ai/metaos-monorepo.git
cd metaos-monorepo

# Step 2: Install dependencies across monorepo packages
npm install

# Step 3: Copy the environment configuration template
cp .env.example .env

# Step 4: (Optional) Add your OPENAI_API_KEY to .env
# Note: If no API key is provided, METAOS automatically falls back to MockProvider.

# Step 5: Start the local development server
npm run dev
```

Open your browser and navigate to **`http://localhost:3000`**. You will immediately land on the METAOS launching screen and be routed to sign up or log in.

---

## 3. Environment Variable Configuration

METAOS is engineered with **Zero-Crash Graceful Fallbacks**. You do not need to configure third-party services to start using the system.

- **Authentication**: Powered out-of-the-box by Better Auth (`@metaos/auth`) with in-memory & persistent session validation.
- **Database & Persistence**: Defaults to high-performance sub-5ms in-memory schema store (`dbV2Store`) if PostgreSQL is not connected.
- **AI LLM Gateway**: If `OPENAI_API_KEY` is set in `.env`, METAOS routes prompts to OpenAI `gpt-4o`. If empty or invalid, it gracefully routes to `MockProvider` so chat streaming and title generation continue working seamlessly.
- **Shopify & Meta Ads Connectors**: Displayed in "Unconnected" status until API keys are added.

---

## 4. Running with Docker Desktop (Optional)

If you prefer to run PostgreSQL 16 and Redis 7 in containers alongside METAOS:

```bash
# Start PostgreSQL & Redis background services
docker-compose up -d postgres redis

# Run METAOS web application
npm run dev
```

---

## 5. Verification Checklist

To verify your installation is 100% operational, execute:

```bash
# 1. Verify TypeScript compilation across all 42 monorepo packages
npx tsc --noEmit

# 2. Run Vertical Delivery End-to-End Test Suite
npx tsx --test packages/testing-suite/src/__tests__/vertical-delivery.test.ts

# 3. Verify Next.js production build compilation
npx next build apps/web
```

All 3 commands should pass with `0 errors`.

---

## 6. Troubleshooting & Common Questions

- **Q: Do I need a live PostgreSQL database to run local dev?**  
  *A: No. METAOS includes an in-memory schema store (`@metaos/database`) that automatically handles user accounts, sessions, chats, and messages.*

- **Q: Do I need an OpenAI API Key to test chat streaming?**  
  *A: No. The AI Gateway automatically detects missing keys and activates `MockProvider` to stream realistic campaign analysis responses.*

- **Q: How do I reset local test data?**  
  *A: Simply restart `npm run dev`. The in-memory schema store will re-initialize.*
