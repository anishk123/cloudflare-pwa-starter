# Cloudflare PWA Starter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a cloneable Cloudflare-native monorepo starter demonstrating SSR, PWA offline sync, D1, R2, Queues, service bindings, JSON-LD, Markdown and JSON.

**Architecture:** A React Router Worker proxies browser API requests over a Cloudflare service binding to a standalone Hono API Worker. The API persists notes and idempotency records in D1, objects in R2, and produces jobs to a Queue consumed by a third Worker.

**Tech Stack:** pnpm, Turborepo, TypeScript, React Router, Vite, Hono, Drizzle ORM, Cloudflare Workers, D1, R2, Queues, Dexie, Vitest.

## Global Constraints

- Three independently deployable Workers: web, api, jobs.
- One canonical note model rendered as HTML, Markdown, and JSON.
- Queue payloads contain IDs, not large content.
- Offline mutations use client operation IDs and server idempotency.
- The example must run locally without external AI credentials.

---

### Task 1: Workspace and shared contracts

- [ ] Create pnpm/Turborepo workspace and TypeScript configuration.
- [ ] Add shared note, sync, and queue schemas with failing then passing tests.

### Task 2: Database package and API Worker

- [ ] Define Drizzle D1 schema and migrations.
- [ ] Add Hono routes for health, notes, sync, publish, attachments, and representations.
- [ ] Test canonical Markdown serialization and idempotent sync behavior.

### Task 3: Jobs Worker

- [ ] Implement Queue consumer with deterministic summary generation.
- [ ] Test message validation and summary behavior.

### Task 4: React Router web Worker and PWA

- [ ] Add SSR routes for dashboard and public note pages.
- [ ] Proxy `/api/*` through a service binding.
- [ ] Add manifest, service worker, offline fallback, Dexie outbox, and update handling.
- [ ] Test HTML metadata and JSON-LD generation helpers.

### Task 5: Cloudflare configuration and documentation

- [ ] Configure D1, R2, Queue, dead-letter Queue, and service bindings.
- [ ] Add local setup, migration, development, testing, and deployment documentation.
- [ ] Run install, typecheck, tests, and builds; package a zip.
