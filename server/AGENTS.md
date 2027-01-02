# AGENTS.md

> **Keep this file current.** If any future PR makes a significant change inside `server/` (new directories, database/API architecture, config/env handling, or build/lint/test changes), update this `AGENTS.md` within that PR—and update the root [AGENTS.md](../AGENTS.md) (and [DEVELOPMENT.md](../DEVELOPMENT.md)) if any top-level references are affected.

AI Agent Context for **MEAN-Stack-Application-Config (Server)** — Backend API server built with **Node.js v26**, **ESModules (`"type": "module"`)**, **Express**, **TypeScript 6**, **TypeORM (MySQL2)**, **Mongoose / MongoDB**, **SQLite (`better-sqlite3`)**, **Socket.IO**, **Zod**, **Pino**, `node-config`, **ESLint 10**, **Prettier**, and **Jest ESM**.

## Context

The backend lives under `server/` as a native ESM TypeScript application (`"type": "module"`, Node.js `>=26.0.0`):

- **Entry & Environment**: `src/backend.ts` imports `reflect-metadata` and `src/env-resolution.ts` (which loads `.env.<NODE_ENV>` via `dotenv` and validates variables via `src/env-validation.ts`), then runs `await main()` using top-level `await` to initialize TypeORM (`startDBConnection`), Express (`express.json()`, `cors`, routers), Socket.IO, and graceful shutdown (`SIGINT`, `SIGTERM`, HTTP server errors via `closeDBConnection`). Environment-specific settings live in `config/` (`default.ts`, `development.ts`, `staging.ts`, `production.ts`) and are typed via `env.d.ts`.
- **Routes, Controllers, Services & Data**:
  - `src/routes/` defines thin Express routers with no inline arrow handlers (`index.ts`, `alien.ts`, `human.ts`, `authentication.ts`, `sql-authentication.ts`, `user.ts`, `example.ts`).
  - `src/controllers/` handles Express HTTP request parsing and responses via `createExpressResponse` (`*.controller.ts`).
  - `src/services/` encapsulates domain, DTO mapping, and data-access logic (`alien.service.ts`, `human.service.ts`, `authentication.service.ts`, `sql-authentication.service.ts`, `user.service.ts`). `GET/POST/PUT/DELETE /api/user/:id` hits TypeORM `User` (`Users2`); SQLite auth user CRUD lives at `/api/sql-users` (`:id`); Mongoose auth user listing lives at `GET /api/auth/users`.
  - `src/database/` manages TypeORM configuration and lifecycle (`typeorm-data-source.ts` reading `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`, `typeorm-connection-helper.ts`, `typeorm-types.ts`), MongoDB (`mongodb-connection.ts`), and SQLite (`sqlite-connection.ts` with `WAL`, `busy_timeout`, and `runInSQLTransaction`).
  - `src/entities/` defines TypeORM entities (`user.entity.ts`, `index.ts` exporting `ENTITIES`); `src/migrations/` houses TypeORM migrations (`index.ts` exporting `MIGRATIONS`); `src/models/` defines Mongoose schemas and localized domain/DTO types (`alien.model.ts`, `human.model.ts`, `user-auth.model.ts`, `user.model.ts`, `sql-auth.model.ts`).
- **Shared Utilities**: `src/shared/` provides standardized Express response/error helpers (`api-response.ts`), Zod/ID request validation (`request-validation.ts`), DTO serialization mappers (`dto-mappers.ts`), structured Pino logging (`logging/index.ts` exporting `LOGGER`, `LogField`, `LoggerService`), and shared TypeScript utility types (`types.ts` with `Prettify`, `Optional`, `EntityTimestamps`, `isValidUnionTypeValueChecker`).
- **Tests**: `tests/` contains Jest ESM tests (`first-jest.test.ts`, `sqlite-transaction.test.ts`) executed via `ts-jest` (`jest.config.js` + `tsconfig.spec.json`).

## Key Paths

| Path                                                         | Purpose                                                                                             |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `AGENTS.md`                                                  | Server AI agent rules (`CLAUDE.md` and `GEMINI.md` symlink here)                                    |
| `package.json`                                               | Server `"type": "module"`, Node `>=26`, dependencies, `allowScripts`, and npm/`migration:*` scripts |
| `tsconfig.json` / `tsconfig.app.json` / `tsconfig.spec.json` | Strict TypeScript 6 `NodeNext` ESM compiler configurations with project references                  |
| `eslint.config.js` / `.prettierrc` / `.prettierignore`       | ESLint 10 flat config (`@andrewt03/eslint-typescript-rules`, import-sort, Prettier)                 |
| `jest.config.js`                                             | Jest ESM (`ts-jest/presets/default-esm`) configuration mapping `.js` specifiers to `.ts` sources    |
| `config/`                                                    | Environment configs (`default.ts`, `development.ts`, `staging.ts`, `production.ts`)                 |
| `env.d.ts` / `.env.sample`                                   | Global `NodeJS.ProcessEnv` typing and sample environment template (including MySQL `DB_*` keys)     |
| `src/env-resolution.ts` / `src/env-validation.ts`            | Runtime `.env.<NODE_ENV>` loading and Zod schema validation                                         |
| `src/backend.ts`                                             | Server entrypoint (`await main()`, Express, Socket.IO, TypeORM startup, graceful shutdown)          |
| `src/routes/`                                                | Thin Express route declarations wired to controllers                                                |
| `src/controllers/`                                           | Express HTTP request/response handlers (`*.controller.ts`)                                          |
| `src/services/`                                              | Domain and data-access services (`*.service.ts`)                                                    |
| `src/database/`                                              | TypeORM data source/helpers (`typeorm-*.ts`), MongoDB and SQLite connection utilities               |
| `src/entities/` / `src/migrations/`                          | TypeORM entities (`*.entity.ts`, `ENTITIES`) and database migrations (`MIGRATIONS`)                 |
| `src/models/`                                                | Mongoose schemas and localized domain/DTO types (`*.model.ts`)                                    |
| `src/shared/`                                                | Standardized Express `api-response.ts`, `request-validation.ts`, `dto-mappers.ts`, Pino `logging/`, and `types.ts` |
| `tests/`                                                     | Jest ESM unit tests (`first-jest.test.ts`, `sqlite-transaction.test.ts`) and runner (`run-jest-tests.sh`) |

## Coding Conventions

- **Version Tagging**: Managed via root `make server-promote` (`.bin/gitversion --prefix server-v bump auto`).
- **ESModules & Import Extensions**:
  - The package uses `"type": "module"` with `"module": "NodeNext"` and `"moduleResolution": "NodeNext"`.
  - Always include explicit `.js` extensions on all relative TypeScript imports (e.g., `import { LogField, LOGGER } from "./shared/logging/index.js";`), and prefer `node:` prefixes for built-in Node.js modules (e.g., `import http from "node:http";`).
- **File Naming & Directory Placement**: Use `kebab-case` across all server files, with role suffixes placed in their dedicated directories (`*.controller.ts` in `src/controllers/`, `*.service.ts` in `src/services/`, `*.entity.ts` in `src/entities/`, `*.model.ts` in `src/models/`).
- **Formatting & Linting**:
  - Format: `make server-fmt` (or `npm run format` in `server/`).
  - Format check: `make server-fmt-check` (or `npm run format:check` in `server/`).
  - Lint: `make server-lint` (or `npm run lint` / `npm run lint:fix` in `server/`).
- **Dependency Placement (`package.json`)**:
  - Put runtime packages (`express`, `config`, `dotenv`, `pino`, `typeorm`, `mysql2`, `mongoose`, `better-sqlite3`, `bcrypt`, `socket.io`, `zod`, etc.) in `dependencies`. Use Express's built-in `express.json()` instead of adding `body-parser`.
  - Put build, type, lint, and test packages (`typescript`, `tsx`, `cross-env`, `eslint*`, `prettier`, `jest`, `ts-jest`, `@types/*`) in `devDependencies`.
  - Keep `allowScripts` updated for native packages requiring install/rebuild scripts under npm 12 (such as `better-sqlite3` and `esbuild`).
- **TypeScript Best Practices**:
  - Follow strict `tsconfig.json` compiler flags (`strict`, `exactOptionalPropertyTypes`, `noPropertyAccessFromIndexSignature`, `useUnknownInCatchVariables`, `noUnusedLocals`, `noUnusedParameters`).
  - Use shared utility types and helpers from `src/shared/types.ts` (`Prettify`, `Optional`, `isValidUnionTypeValueChecker`).
  - Prefer `== null` / `!= null` over loose truthy/falsy checks, `??` over `||` for nullish fallbacks, avoid `any`, declare explicit access modifiers on class members, and follow `@typescript-eslint/naming-convention` (boolean variables prefixed with `is`, `should`, `has`, `can`, etc.).
- **Build & Execution**:
  - Development: `make server` or `npm run dev` (runs `tsx watch --tsconfig tsconfig.app.json src/backend.ts`).
  - Production build: `make server-build` or `npm run build` (`rm -rf dist/ && tsc -p tsconfig.app.json`, emitting ESM JS to `dist/server/`).
  - Production run: `npm run production` (sets `NODE_ENV=production` and `NODE_CONFIG_DIR=./dist/server/config`).
  - TypeORM migrations: `npm run migration:create`, `migration:generate`, `migration:run`, `migration:revert`, `migration:show`.
- **Testing**:
  - Run `make server-test` or `npm run test:ci` (`cross-env NODE_OPTIONS=--experimental-vm-modules jest --verbose --coverage --color`).

## AI-Specific Guidance

- Keep route files in `src/routes/` thin and declarative (no inline handler arrow functions); put HTTP handling in `src/controllers/` and data/business logic in `src/services/`.
- Use the structured Pino logger (`LOGGER` and `LogField` from `src/shared/logging/index.js`) instead of `console.log` / `console.error`.
- Use `createExpressResponse`, `handleControllerError`, `AppError`, and `HTTP_STATUS_CODE` from `src/shared/api-response.js` (alongside `request-validation.ts` and `dto-mappers.ts`) for consistent `{ response } | { error }` HTTP payloads and `:id` routes across controllers.
- Wrap `better-sqlite3` queries and mutations in `runInSQLTransaction` from `src/database/sqlite-connection.js` (`SQL_TRANSACTION_MODE.DEFERRED` for reads, default `SQL_TRANSACTION_MODE.IMMEDIATE` for writes and multi-statement batches) instead of manually calling `openSQLDatabase` / `closeSQLDatabase`.
- Register new TypeORM entities in `src/entities/index.ts` (`ENTITIES`) and migrations in `src/migrations/index.ts` (`MIGRATIONS`).
- Never manually edit `server/dist/`, `server/node_modules/`, `server/tests/coverage/`, or commit real `.env.*` secrets; document required environment keys in `.env.sample`, `src/env-validation.ts`, `env.d.ts`, and `config/`.
- Run `make server-fmt` (or `npm run format:check`), `make server-lint`, `make server-build`, and `make server-test` before finishing server changes.
