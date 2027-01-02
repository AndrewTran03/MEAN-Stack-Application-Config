# AGENTS.md

> **Keep this file current.** If any future PR makes a significant architectural, tooling, or workflow change at the repository root, in `client/`, or in `server/`, update the closest `AGENTS.md` file within that PR—and update this top-level `AGENTS.md` (and `DEVELOPMENT.md`) if shared references would otherwise become outdated.

AI Agent Context for **MEAN-Stack-Application-Config (Top-Level)** — Full-stack application template combining an **Angular 21** TypeScript SPA frontend (`client/`) and a **Node.js v26 / Express / TypeScript 6 ESM** backend (`server/`), orchestrated through a root GNU `Makefile` and `Makefile.tools`.

## Context

The repository is organized as two independent subprojects without a root `package.json`:

- `client/` — Angular 21 standalone/zoneless SPA (TypeScript ~5.9, Angular Material M3, Tailwind CSS v4, RxJS, centralized `HTTPService`, structured Pino browser logging, ESLint 9, Prettier, and Vitest). See [client/AGENTS.md](./client/AGENTS.md).
- `server/` — Node.js v26 ESM TypeScript backend (`"type": "module"`, Express with Route → Controller → Service layers, TypeScript 6 `NodeNext`, TypeORM + MySQL, Mongoose/MongoDB, SQLite, Socket.IO, Zod, structured Pino logging, standardized `api-response.ts`, `node-config`, ESLint 10, Prettier, and Jest ESM). See [server/AGENTS.md](./server/AGENTS.md).
- Root — Shared `Makefile` orchestration, tool bootstrapping (`Makefile.tools` for `.bin/gitversion`), and top-level developer documentation (`DEVELOPMENT.md`).

Both apps are formatted, linted, built, tested, and version-promoted independently (`client-*` and `server-*` Make targets).

## Key Paths

| Path             | Purpose                                                                                      |
| ---------------- | -------------------------------------------------------------------------------------------- |
| `AGENTS.md`      | Top-level AI agent instructions (`CLAUDE.md` and `GEMINI.md` symlink here)                   |
| `DEVELOPMENT.md` | Human-friendly developer setup, workflow, and contribution guide                             |
| `Makefile`       | Root orchestration (`init`, `fmt`, `fmt-check`, `lint`, `build`, `test`, `*-promote`, `clean`) |
| `Makefile.tools` | Root tool installation (`.bin/gitversion` for per-app SemVer promotion)                      |
| `.github/workflows/ci.yml` | GitHub Actions CI & release pipeline (`fmt-check`, `lint`, `test`, `build`, `promote`) |
| `renovate.json`  | Renovate automated dependency update configuration                                           |
| `README.md`      | Repository summary                                                                           |
| `client/`        | Angular 21 frontend application (`client/AGENTS.md` for FE rules)                            |
| `server/`        | Node.js v26 ESM backend API (`server/AGENTS.md` for BE rules)                                |

## Coding Conventions

- **Version Tagging**: Per-app SemVer git tags (`client-vX.Y.Z` and `server-vX.Y.Z`) computed via root GitVersion (`.bin/gitversion` via `make client-promote` / `make server-promote`).
- **Formatting & Linting**: Run `make fmt` (or `make fmt-check`), `make lint`, `make build`, and `make test` from the repository root before pushing.
- **File Naming Conventions**:
  - Frontend (`client/`): `kebab-case` file names with Angular type suffixes (`.component.ts`, `.service.ts`, `.model.ts`, `.routes.ts`, `.spec.ts`) and `app-*` element selectors, organized under `src/app/components/` (with feature child routes in `components.routes.ts` delegated from `app.routes.ts` via `loadChildren`) and `src/app/shared/`.
  - Backend (`server/`): `kebab-case` ESM TypeScript modules (`*.controller.ts`, `*.service.ts`, `*.entity.ts`, `*.model.ts`) with explicit `.js` relative import extensions (e.g., `import { LOGGER } from "./shared/logging/index.js"`) and `node:` prefixes for Node.js built-ins.
- **Frontend Dependency Injection (`client/`)**: Prefer constructor-based service class injection (`constructor(private readonly ...)`); use `inject()` instead of `@Inject()` for `InjectionToken`s, Material dialog primitives (`MatDialog`, `MatDialogRef`, `MAT_DIALOG_DATA`), and functional initializers.
- **Dependency Placement**:
  - Place runtime libraries in `dependencies` and build, lint, format, type, and test tools (`@angular/cli`, `@types/*`, `typescript`, `tsx`, `eslint*`, `prettier`, `vitest`, `jest`, `ts-jest`) in `devDependencies`.
  - Keep `package-lock.json` synchronized in each subproject (`npm install` locally; `npm ci` in CI).
- **Language & PR Expectations**:
  - Follow `fmt`/`lint` rules cleanly with zero errors.
  - Follow JS/TS best practices: prefer explicit `== null` / `!= null` over truthy/falsy checks, use `??` instead of `||` where nullish fallback is intended, avoid `any`, prefer `null` (`Optional<T>`) over `undefined`, avoid non-const TypeScript `enum`s (use `as const` objects), and declare explicit access modifiers (`private`, `protected`, or `public`) on all TypeScript class members.
  - Verify code builds cleanly (`make build`) and passes tests (`make test`) before opening a PR.
  - Work on a feature branch (never push directly to `main`), ensure all checks pass, and obtain PR approval before merging into `main`.

## AI-Specific Guidance

- Always read the nearest `AGENTS.md` (`client/AGENTS.md` or `server/AGENTS.md`) before planning edits in that subproject.
- Keep `AGENTS.md` files (root, `client/`, `server/`) and `DEVELOPMENT.md` synchronized whenever tooling, scripts, or project structure change.
- Never manually edit generated or vendor directories (`client/dist/`, `client/.angular/`, `server/dist/`, `server/tests/coverage/`, `node_modules/`, `.bin/`) or commit real `.env.*` secrets.
- Run the relevant `make <app>-fmt`, `make <app>-lint`, `make <app>-build`, and `make <app>-test` targets after edits to verify parity with CI. Note that `make fmt-check` runs Prettier followed by `git diff --exit-code` on the target directory.
- Keep `client/` and `server/` changes decoupled whenever possible so each app can be validated and promoted independently.
