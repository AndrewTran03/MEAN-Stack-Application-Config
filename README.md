# MEAN-Stack-Application-Config

> A full-stack **M**ongoDB/MySQL + **E**xpress + **A**ngular 21 + **N**ode.js v26 (`MEAN`) application template combining a standalone/zoneless Angular 21 SPA frontend, a native ESM TypeScript 6 backend, and ready-to-use formatting, linting, testing, and SemVer release workflows.

## Goals

- **Primary Goal:** Provide a modern, batteries-included full-stack foundation (`client/` + `server/`) with strict TypeScript configurations, structured Pino logging, standardized API response handling, and automated quality gates out of the box.
- **Secondary Goal:** Demonstrate clean client/server architecture patterns—centralized Angular HTTP/modal/logging services, Express Route → Controller → Service layering, TypeORM/Mongoose/SQLite persistence, Socket.IO real-time messaging, and independent per-app SemVer promotion via GNU Make.

## Overview

- **Tech Stack:**
  - **`Client` (`client/`):** Angular 21 (standalone/zoneless), TypeScript (~5.9), Angular Material (M3), Tailwind CSS v4, RxJS, Pino browser logging, Zod, ESLint 9, Prettier, Vitest.
  - **`Server` (`server/`):** Node.js v26, ESModules (`"type": "module"`), Express, TypeScript 6 (`NodeNext`), TypeORM + MySQL2, Mongoose/MongoDB, SQLite (`better-sqlite3`), Socket.IO, Zod, Pino, `node-config`, `tsx`, ESLint 10, Prettier, Jest ESM (`ts-jest`).
  - **`Tooling & Automation`:** Root GNU `Makefile` + `Makefile.tools` (`.bin/gitversion` for independent `client-v*` / `server-v*` SemVer tagging) and scoped AI/developer documentation.
- **Included Patterns & Examples:**
  - **Frontend Architecture (`client/src/app/`):** Lazy-loaded routed components (`components/header`, `components/footer`), reusable Material/Tailwind components (`components/card`, `components/error-modal`), centralized `HTTPService` (`shared/services/api.service.ts`) with `{ response } | { error }` handling, `DisplayService` error modals, `shared/models/` schemas/models, and `LoggerService` (Pino).
  - **Backend Architecture (`server/src/`):** Layered `routes/` → `controllers/` → `services/` structure with standardized Express responses (`shared/api-response.ts`), structured logging (`shared/logging/`), TypeORM MySQL persistence (`/api/user` backed by `entities/user.entity.ts` and `database/typeorm-data-source.ts`), Mongoose CRUD/auth routes (`/api/alien`, `/api/human`, `/api/register`, `/api/login`, `/api/auth/users`), SQLite utilities, Socket.IO setup, and top-level `await` bootstrap with graceful shutdown.
  - **Quality Gates & Testing:** Vitest (`@angular/build:unit-test`) for `client/`, Jest ESM for `server/`, strict TypeScript project references (`tsconfig*.json`), Prettier formatting, and ESLint flat configs (`@andrewt03/eslint-typescript-rules`).
- **Developer Guide:** See [DEVELOPMENT.md](./DEVELOPMENT.md) and the scoped [AGENTS.md](./AGENTS.md) files ([client/AGENTS.md](./client/AGENTS.md), [server/AGENTS.md](./server/AGENTS.md), with `CLAUDE.md` and `GEMINI.md` symlinked to each) for setup, `Makefile` targets, coding standards, and PR conventions.

## Getting Started

```bash
# Install client & server npm dependencies and .bin/gitversion
make init

# Configure local environment variables (including MySQL DB_* credentials)
cp server/.env.sample server/.env.development
# Ensure your MySQL database exists (e.g., CREATE DATABASE IF NOT EXISTS DB;)
# TypeORM automatically syncs entity tables in development mode

# Start client (http://localhost:4200) and server (http://localhost:3000)
make client
make server
```

### Common Checks

```bash
make fmt        # Format client and server with Prettier
make lint       # Run ESLint across client and server
make build      # Build production Angular bundle and ESM server output
make test       # Run client Vitest and server Jest ESM test suites
```

For full setup instructions, TypeORM migration commands, coding standards, and contribution guidelines, please see [DEVELOPMENT.md](./DEVELOPMENT.md).
