# AGENTS.md

> **Keep this file current.** If any future PR makes a significant architectural, tooling, or convention change in `client/`, update this `AGENTS.md` within that PR—and also update the top-level [AGENTS.md](../AGENTS.md) (and [DEVELOPMENT.md](../DEVELOPMENT.md)) if shared references would otherwise become outdated.

AI Agent Context for **MEAN-Stack-Application-Config (Client)** — Browser SPA built with **Angular 21**, **TypeScript (~5.9)**, **Angular Material (M3)**, **Tailwind CSS v4**, **RxJS**, **Pino browser logging**, **ESLint 9**, **Prettier**, and **Vitest**.

## Context

The frontend is a standalone-component, zoneless Angular 21 application under `client/src/app/`:

- `components/`: Routed feature views, modal dialogs, and UI components (`home/`, `header/`, `footer/`, `card/`, `error-modal/`) alongside the feature route table (`components.routes.ts`).
- `shared/`: Cross-cutting client infrastructure organized by role:
  - `services/`: Centralized HTTP transport (`api.service.ts` exporting `HTTPService`), modal display (`display.service.ts`), and feature services (`alien.service.ts`).
  - `models/`: Shared Zod schemas (`alien.schema.ts`).
  - `logging/`: Structured browser Pino logger (`LoggerService`, `LogField`, `provideLoggingInitializer`, `pino.factory.ts`).
  - `utils/`: Shared configuration and dialog helpers (`server.ts`, `dialog-properties.types.ts`).
  - `types.ts`: Shared utility types (`Prettify<T>`, `Optional<T>`, `ApiSuccessResponse<T>`, `ApiResponse<T>`) and entity DTO types (`Alien`, `AlienWire`, `AlienBase`).
- Top-level `app.*` files configure root lazy routing (`app.routes.ts` delegating `"components"` to `components.routes.ts`), application providers (`app.config.ts`), root shell layout (`app.component.*`), and Vitest specs (`app.component.spec.ts`).

## Key Paths

| Path                                         | Purpose                                                                                                        |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md`                                  | Client AI agent rules (`CLAUDE.md` and `GEMINI.md` symlink here)                                               |
| `package.json`                               | Dependencies, devDependencies, and `npm` scripts (`start`, `build`, `lint`, `format`, `format:check`, `test:ci`) |
| `angular.json`                               | Angular 21 `@angular/build:application` / `dev-server` / `unit-test` configuration and schematic defaults      |
| `tsconfig.json` / `tsconfig.*.json`          | Strict TypeScript compiler (`tsconfig.app.json`, `tsconfig.spec.json`, `tsconfig.editor.json`)                 |
| `eslint.config.mjs`                          | ESLint 9 flat config using `@andrewt03/eslint-typescript-rules`, Unicorn, import-sort, and Angular plugins     |
| `.prettierrc.json` / `.prettierignore`       | Prettier formatting rules (`doubleQuote`, `trailingComma: "none"`, `printWidth: 80`)                           |
| `.postcssrc.json`                            | PostCSS configuration for Tailwind CSS v4 (`@tailwindcss/postcss`)                                             |
| `src/main.ts`                                | Angular browser bootstrap entry point                                                                          |
| `src/mat-custom-theme.scss` / `styles.css`   | Angular Material M3 theme and Tailwind CSS v4 entry point                                                      |
| `src/app/app.config.ts`                      | Root providers (`provideBrowserGlobalErrorListeners`, `provideHttpClient`, `provideRouter`, logger init)       |
| `src/app/app.routes.ts`                      | Top-level route table (`routes`) delegating feature prefixes via `loadChildren` (`"components"` → `ComponentsRoutes`) |
| `src/app/components/components.routes.ts`    | Feature child route table (`ComponentsRoutes`) lazily loading standalone views via `loadComponent`              |
| `src/app/components/`                        | Feature and reusable UI components (`home/`, `header/`, `footer/`, `card/`, `error-modal/`)                   |
| `src/app/shared/services/api.service.ts`     | Centralized `HTTPService` wrapping `HttpClient` with response normalization, logging, and error modals         |
| `src/app/shared/services/display.service.ts` | Angular Material dialog helper (`showErrorModal`)                                                              |
| `src/app/shared/models/`                     | Shared Zod schemas (`alien.schema.ts`)                                                                         |
| `src/app/shared/logging/`                    | Structured Pino browser logging (`LoggerService`, `LogField`, `provideLoggingInitializer`)                     |

## Coding Conventions

### Version Tagging

Releases follow per-app SemVer git tags (`client-vX.Y.Z`) computed via root GitVersion (`.bin/gitversion` via `make client-promote`), with `package.json` `"version"` kept in sync on release bumps.

### Formatting & Linting

- Format with `make client-fmt` (or `npm run format` in `client/`) and verify with `npm run format:check` / `make client-fmt-check`.
- Lint with `make client-lint` (or `npm run lint` / `npm run lint:fix` in `client/`). Fix issues cleanly rather than adding `eslint-disable` comments without justification.
- Component selectors must be `kebab-case` using the `app` prefix; directives use `app` in `camelCase`.

### File Naming Conventions

- Use `kebab-case` file names with Angular type suffixes (`.component.ts`, `.component.html`, `.component.css`, `.component.spec.ts`, `.service.ts`, `.model.ts`, `.routes.ts`).

### Dependency Placement (`package.json`)

- Put browser/runtime libraries (`@angular/*`, `rxjs`, `pino`, `d3`, `socket.io-client`, `zod`, `tslib`) in `dependencies`.
- Put CLI tooling, compilers, type definitions, linters, formatters, and test runners (`@angular/cli`, `@angular/build`, `typescript`, `eslint*`, `prettier`, `tailwindcss`, `vitest`, `jsdom`, `@types/*`) in `devDependencies`.

### TypeScript & Angular Best Practices

- Use strict `== null` / `!= null` checks rather than truthy/falsy checks (including in Angular templates: avoid truthy `@if (expr; as val)` shorthands and use `@let val = expr;` + `@if (val != null)` instead).
- Prefer `??` over `||` for nullish fallbacks; avoid `any`; prefer `null` (`Optional<T>`) over `undefined`.
- Avoid non-const TypeScript `enum` declarations; use `as const` objects instead.
- Always declare an explicit access modifier (`private`, `protected`, or `public`) on all TypeScript class members:
  - `private`: `.component.ts`-only internals (`subscriptions`, injected services, private helpers).
  - `protected`: state and handlers referenced by `.component.html` or `.component.css`.
  - `public` (or `input()` / `output()`): API intentionally exposed outside the class/component.
- **Lazy Route Loading & Bundle Budgets**: Follow the two-tier lazy-routing pattern: keep `src/app/app.routes.ts` (`routes`) as a thin root table that delegates feature prefixes via `loadChildren` (e.g., `path: "components"` → `ComponentsRoutes` in `src/app/components/components.routes.ts`), and define child views inside feature `*.routes.ts` files using `loadComponent` (e.g., `HomeComponent`). This keeps feature chunks lazy-loaded and the initial bundle well under `angular.json` budgets (`500 kB` warning / `1 MB` error).
- **Dependency Injection**: Prefer constructor-based parameter injection (`constructor(private readonly service: MyService) {}`) for standard service classes and Angular providers (e.g., `HTTPService`, `AlienService`, `HomeComponent`). Use Angular's `inject()` function instead of `@Inject()` parameter decorators when injecting `InjectionToken`s or Material dialog primitives (such as `MatDialog`, `MatDialogRef`, and `MAT_DIALOG_DATA` in `DisplayService` and `ErrorModalComponent`), as well as inside functional initializers (`provideLoggingInitializer`).
- **Observable Subscriptions & Manual Cleanup**: Whenever subscribing to an `Observable` in a component, store the `Subscription` in `private readonly subscriptions: Subscription[] = []` and unsubscribe every entry in `ngOnDestroy()`.
- **CommonJS Dependencies**: Prefer ESM browser packages; acknowledge unavoidable CommonJS dependencies (such as `pino`) in `angular.json` under `architect.build.options.allowedCommonJsDependencies`.

### Testing

- Unit tests run via **Vitest** through Angular's `@angular/build:unit-test` builder (`npm test` / `npm run test:ci` / `make client-test`). Place specs alongside components/services as `*.spec.ts`.

### PR Expectations

- Passes `make client-fmt-check` (or `npm run format:check`), `make client-lint`, `make client-build`, and `make client-test`.
- Developed on a feature branch (never push directly to `main`), with all checks passing and PR approval before merging.

## AI-Specific Guidance

- Register new routed views under `src/app/components/` in `src/app/components/components.routes.ts` (`ComponentsRoutes`) via `loadComponent`, and mount any new top-level feature route groups in `src/app/app.routes.ts` (`routes`) via `loadChildren`.
- Keep all HTTP calls centralized in `HTTPService` (`src/app/shared/services/api.service.ts`) using its `{ response } | { error }` normalization, `LoggerService`, and `DisplayService` modal patterns — do not introduce `axios` or call `HttpClient` directly in feature components.
- Use `LoggerService` (`src/app/shared/logging/logging.service.ts`) rather than `console.*` calls in application and service code.
- Use `matDialogStyleProperties` (`src/app/shared/utils/dialog-properties.types.ts`) and `DisplayService` when opening dialogs or error modals.
- Run `npm run format:check`, `npm run lint`, `npm run build`, and `npm run test:ci` after TypeScript/HTML/CSS edits.
