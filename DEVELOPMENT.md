# Development Guide (`MEAN-Stack-Application-Config`)

Welcome to **MEAN-Stack-Application-Config**! This guide summarizes repository structure, local environment setup, day-to-day commands, coding standards, and our Git/PR workflow for developers.

> **Note for AI Agents & Maintainers:** Detailed machine-focused instructions live in [AGENTS.md](AGENTS.md), [client/AGENTS.md](client/AGENTS.md), and [server/AGENTS.md](server/AGENTS.md) (with `CLAUDE.md` and `GEMINI.md` symlinked to each). Keep those files—and this guide—up to date whenever a PR introduces major tooling or architectural changes.

---

## Architecture Overview

The repository is split into two decoupled subprojects orchestrated from a singular root `Makefile`:

- **Frontend (`client/`)**: Angular 21 standalone/zoneless SPA using TypeScript (~5.9), Angular Material (M3 theming), Tailwind CSS v4, RxJS, centralized `HTTPService`, structured Pino browser logging, ESLint 9 flat config, Prettier, and Vitest (`@angular/build:unit-test`).
- **Backend (`server/`)**: Node.js v26 ESModules (`"type": "module"`) REST & Socket.IO server using Express (Route → Controller → Service layers), TypeScript 6 (`NodeNext`), TypeORM + MySQL2, Mongoose/MongoDB, SQLite, Zod, structured Pino logging, standardized `api-response.ts`, `node-config`, ESLint 10 flat config, Prettier, and Jest ESM (`ts-jest`).

### Key Directories

| Path                              | What lives here                                                                                                                                         |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Makefile` / `Makefile.tools`     | Root task runner (`init`, `fmt`, `lint`, `build`, `test`, `*-promote`, `clean`) and `.bin/gitversion`                                                   |
| `client/src/app/components/`      | Routed and reusable Angular components (`home/`, `header/`, `footer/`, `card/`, `error-modal/`) and feature routes (`components.routes.ts`)                                                                  |
| `client/src/app/shared/services/` | Centralized `HTTPService` (`api.service.ts`), Material modal `DisplayService` (`display.service.ts`), and feature services (`alien.service.ts`) |
| `client/src/app/shared/models/`   | Shared frontend Zod schemas (`alien.schema.ts`)                                                                                                       |
| `client/src/app/shared/logging/`  | Structured browser Pino logger (`LoggerService`, `LogField`, `provideLoggingInitializer`)                                                               |
| `client/src/app/`                 | Root app shell, top-level lazy routes (`app.routes.ts` delegating to `components.routes.ts`), root providers (`app.config.ts`), and Vitest specs (`*.spec.ts`) |
| `server/config/`                  | Environment-specific `node-config` files (`default.ts`, `development.ts`, `staging.ts`, `production.ts`)                                                |
| `server/src/`                     | Server entrypoint (`backend.ts`), env resolution/validation, Express `routes/`, `controllers/`, `services/`, `database/`, `entities/`, `migrations/`, `models/`, and `shared/` (`logging/`, `api-response.ts`, `request-validation.ts`, `dto-mappers.ts`, `types.ts`) |
| `server/tests/`                   | Jest ESM unit tests (`first-jest.test.ts`, `sqlite-transaction.test.ts`) and test runner script (`run-jest-tests.sh`)                                   |

---

## Prerequisites & Local Setup

### 1. Required Tools

- **Node.js `v26+`** and **npm** (used by both `client/` and `server/`)
- **GNU Make** and **curl** (for root `Makefile` and `.bin/gitversion` installation)
- **MySQL** (for running `make server` against TypeORM; builds and unit tests run without live external database connections)
- Optional MongoDB / SQLite for MongoDB and raw SQLite example routes

### 2. Initial Setup

From the repository root, install `.bin/gitversion` and dependencies for both `client/` and `server/`:

```bash
make init
```

To initialize only one side:

```bash
make client-init
make server-init
```

### 3. Backend Setup (`server/`)

1. Copy `.env.sample` to `.env.development` (and `.env.staging` / `.env.production` as needed) and fill in your local configuration, including your MySQL `DB_*` credentials:
   ```bash
   cd server
   cp .env.sample .env.development
   ```
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USERNAME=root
   DB_PASSWORD="<your_mysql_password>"
   DB_NAME=DB
   ```
2. Ensure your MySQL database exists (TypeORM runs with `synchronize: true` in `development`, so entity tables are created automatically on startup):
   ```sql
   CREATE DATABASE IF NOT EXISTS DB;
   ```
3. Start the server in watch mode (via `tsx` and ESM TypeScript):
   ```bash
   make server
   ```
4. To run the compiled production bundle:
   ```bash
   make server-build
   cd server && npm run production
   ```

### 4. Frontend Setup (`client/`)

Start the Angular 21 dev server (`http://localhost:4200`):

```bash
make client
```

---

## Common Commands

### Repository Root (`Makefile`)

| Command                                                              | Purpose                                                                                |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `make init`                                                          | Install `.bin/gitversion` and npm dependencies for both `client/` and `server/`        |
| `make client` / `make server`                                        | Initialize and start the client (`ng serve`) or server (`tsx watch`) dev server        |
| `make fmt` / `make client-fmt` / `make server-fmt`                   | Format files with Prettier                                                             |
| `make fmt-check` / `make client-fmt-check` / `make server-fmt-check` | Format and assert clean `git diff` (matches CI)                                        |
| `make lint` / `make client-lint` / `make server-lint`                | Run ESLint across `client/` and/or `server/`                                           |
| `make build` / `make client-build` / `make server-build`             | Build production Angular bundle and compiled ESM server JS (`server/dist/`)            |
| `make test` / `make client-test` / `make server-test`                | Run Vitest client tests and Jest ESM server tests                                      |
| `make client-promote` / `make server-promote`                        | Compute/bump `client-v*` or `server-v*` SemVer tag via `.bin/gitversion`               |
| `make clean` / `make client-clean` / `make server-clean`             | Remove build outputs, `node_modules/`, and `.bin/`                                     |

### Frontend (`client/`)

| Command                                   | Purpose                                         |
| ----------------------------------------- | ----------------------------------------------- |
| `npm start`                               | Start Angular 21 dev server (`ng serve`)        |
| `npm run build`                           | Production Angular bundle build (`ng build`)    |
| `npm run lint` / `npm run lint:fix`       | Run ESLint across TypeScript and HTML templates |
| `npm run format` / `npm run format:check` | Format or check files with Prettier             |
| `npm test` / `npm run test:ci`            | Run Vitest unit tests (watch or single CI run)  |

### Backend (`server/`)

| Command                                                                        | Purpose                                                                     |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| `npm run dev` (or `npm start`)                                                 | Start Express server in watch mode using `tsx`                              |
| `npm run build`                                                                | Compile TypeScript to ESM JS (`rm -rf dist/ && tsc -p tsconfig.app.json`)   |
| `npm run stage` / `npm run production`                                         | Run compiled ESM bundle from `dist/server/src/backend.js`                   |
| `npm run lint` / `npm run lint:fix`                                            | Run ESLint 10 flat config across server sources                             |
| `npm run format` / `npm run format:check`                                      | Format or check files with Prettier                                         |
| `npm run test:ci` / `npm test`                                                 | Run Jest ESM unit tests (CI headless or local with HTML coverage report)    |
| `npm run migration:create` / `generate` / `run` / `revert` / `show`            | Manage TypeORM database migrations against `src/database/typeorm-data-source.ts` |

---

## Coding Standards & Conventions

### Versioning

- Releases use **per-app SemVer git tags (`client-vX.Y.Z` and `server-vX.Y.Z`)** managed by **GitVersion** (`.bin/gitversion` via `make client-promote` / `make server-promote`).

### TypeScript & Angular (`client/`)

- Use strict `== null` / `!= null` comparisons rather than loose truthy/falsy checks (including in Angular templates: use `@let val = expr;` + `@if (val != null)` instead of truthy `@if (expr; as val)`).
- Prefer `??` over `||` for nullish defaults, avoid `any`, prefer `null` (`Optional<T>`) over `undefined`, and use `as const` objects instead of non-const TypeScript `enum`s.
- Always declare explicit access modifiers (`private`, `protected`, `public`) on class members.
- Follow the two-tier lazy-routing pattern: mount feature route modules in `src/app/app.routes.ts` (`routes`) via `loadChildren` (e.g., `"components"` delegates to `ComponentsRoutes` in `src/app/components/components.routes.ts`), and lazy-load standalone view components inside `*.routes.ts` via `loadComponent` to keep the initial bundle under `angular.json` budgets (`500 kB` / `1 MB`).
- Prefer constructor-based parameter injection (`constructor(private readonly ...)`) for standard service classes; use Angular's `inject()` function instead of `@Inject()` parameter decorators for `InjectionToken`s, Material dialog primitives (`MatDialog`, `MatDialogRef`, `MAT_DIALOG_DATA`), and functional initializers (`provideLoggingInitializer`).
- Route all HTTP requests through `HTTPService` (`src/app/shared/services/api.service.ts`), show user-facing errors through `DisplayService`, and log with `LoggerService` instead of `console.*`.
- Manually collect and unsubscribe from RxJS `Subscription`s in `ngOnDestroy()`.

### TypeScript & Node.js v26 ESM (`server/`)

- `server/` runs in native ESM mode (`"type": "module"`, `tsconfig` `"module": "NodeNext"`, `"moduleResolution": "NodeNext"`) with top-level `await` in `src/backend.ts`.
- Always use explicit `.js` extensions on relative imports (e.g., `import router from "./routes/index.js";`) and `node:` prefixes for built-in Node modules (`import http from "node:http";`).
- Keep `tsconfig.json` (base + project references), `tsconfig.app.json` (app build to `dist/server`), and `tsconfig.spec.json` (Jest ESM specs) cleanly separated.
- Use `kebab-case` across all `server/` files (`*.controller.ts`, `*.service.ts`, `*.entity.ts`, `*.model.ts`).
- Keep `src/routes/` thin and declarative (no inline arrow handlers); put HTTP handling in `src/controllers/` and data/business logic in `src/services/`.
- Log using `LOGGER` and `LogField` from `src/shared/logging/index.js`, and format Express responses with `createExpressResponse` and `HTTP_STATUS_CODE` from `src/shared/api-response.js`.
- Execute `better-sqlite3` reads and writes through `runInSQLTransaction` (`src/database/sqlite-connection.ts`, configured with `WAL` + `busy_timeout`, using `DEFERRED` for reads and `IMMEDIATE` by default for writes/batches) so transactions, rollbacks, and connection lifecycles are handled consistently.
- Keep runtime libraries in `dependencies` and dev/build/lint/test packages in `devDependencies`.

---

## Git & Pull Request Workflow

1. Create a feature branch from `main` (never push directly to `main`).
2. Keep `client/` and `server/` changes focused and decoupled where possible.
3. Before opening a PR, verify from the repository root:
   ```bash
   make fmt-check
   make lint
   make build
   make test
   ```
4. Update the relevant `AGENTS.md` file(s) and `DEVELOPMENT.md` if your PR changes tooling, scripts, or architecture.
5. Obtain PR review/approval before merging into `main`.
