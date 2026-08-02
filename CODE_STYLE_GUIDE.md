# METAOS Code Style & Conventions Guide

**System Name**: METAOS — Enterprise AI Operating System for Meta Ads & Shopify  
**Document Status**: Baseline Approved Operational Control File  
**Classification**: Code Conventions & Style Guide Standard  

---

## 1. Executive Summary
This document establishes coding conventions for TypeScript, React, Next.js, and Node.js code written for METAOS.

---

## 2. Coding Conventions

1. **TypeScript**: Strict mode enabled (`"strict": true`). No `any`. Use `unknown` with Zod type guards.
2. **React Server Components (RSC)**: Pages in `app/` are Server Components by default. Add `'use client'` strictly at the top of leaf interactive components.
3. **File Naming**: Lowercase kebab-case for utilities (`context-assembler.ts`); PascalCase for React components (`AdFatigueCard.tsx`).
4. **Imports Order**: 1) External packages, 2) Monorepo packages (`@metaos/*`), 3) Local relative imports.

---

## 3. References to Related Documents
- [ENGINEERING_STANDARDS.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/ENGINEERING_STANDARDS.md)
- [CODE_REVIEW_CHECKLIST.md](file:///c:/Users/noora/OneDrive/Desktop/ads-bot-01/CODE_REVIEW_CHECKLIST.md)
