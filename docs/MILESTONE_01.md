# METAOS Engineering Milestone Contract: Milestone 01

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Milestone ID**: `MILESTONE_01`  
**Milestone Title**: Project Foundation, Monorepo Setup & Tooling Configuration  
**Contract Status**: Baseline Approved Implementation Contract  
**Estimated Complexity**: 2 / 10  

---

## 1. Executive Summary
Milestone 01 establishes the foundational monorepo repository architecture, workspace dependencies, build tooling, linting configurations, environment variable validation schemas, and TypeScript compiler settings for METAOS. This contract establishes the physical workspace code structure (`apps/web`, `packages/*`) governed by TurboRepo and `pnpm`.

---

## 2. Business Value & Objectives
- **Business Value**: Eliminates dependency conflicts, secures environment configuration, and establishes strict static type checking across all software packages before implementation begins.
- **Objectives**:
  1. Initialize TurboRepo monorepo workspace with `pnpm`.
  2. Configure root TypeScript `tsconfig.json` with strict type checking enabled.
  3. Create baseline package boundaries for 16 core packages under `packages/*`.
  4. Configure ESLint, Prettier, and Husky Git pre-commit hooks enforcing zero-warning standards.

---

## 3. Required Prerequisites & System References
- **Prerequisites**: Node.js v20 LTS, `pnpm` v9.0, TurboRepo v2.0.
- **Required Architecture Specs**: [03_TECH_STACK.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/03_TECH_STACK.md), [04_FOLDER_STRUCTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/04_FOLDER_STRUCTURE.md).

---

## 4. Implementation Scope & Deliverables

### In Scope
- Monorepo package manifests (`package.json`, `turbo.json`, `pnpm-workspace.yaml`).
- Package setup for `@metaos/core`, `@metaos/database`, `@metaos/auth`, etc.
- Environment variable validation schema via `zod` in `@metaos/core`.

### Out of Scope
- React UI components, API endpoints, or database migration scripts.

---

## 5. Directory & File Blueprint

```
ads-bot-01/
├── turbo.json
├── pnpm-workspace.yaml
├── package.json
├── tsconfig.json
├── packages/
│   ├── core/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/index.ts
```

---

## 6. Testing & Quality Requirements
- **Unit Tests**: Verify environment variable parser schema (`@metaos/core`).
- **Quality Gate**: `pnpm build` and `pnpm lint` pass with 0 errors and 0 warnings.

---

## 7. Acceptance Criteria & Definition of Done
1. Running `pnpm install` cleanly installs all monorepo dependencies.
2. Running `pnpm build` builds all package targets without TypeScript errors.
3. Environment variable schema throws typed exception when required variables (`DATABASE_URL`, `OPENAI_API_KEY`) are missing.

---

## 8. References to Related Documents
- [IMPLEMENTATION_PLAN.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/IMPLEMENTATION_PLAN.md)
- [04_FOLDER_STRUCTURE.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/docs/04_FOLDER_STRUCTURE.md)
