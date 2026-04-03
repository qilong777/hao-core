---
description: 'Use when changing scripts, build config, Turbo tasks, Vite, d.ts generation, or test setup in hao-core. Includes build/test commands and known toolchain constraints.'
name: 'Hao Core Tooling Build and Test'
applyTo:
  [
    'package.json',
    'turbo.json',
    'packages/**/package.json',
    'packages/**/vite.config*.ts',
    'packages/**/vitest.config.ts',
    'packages/**/tsconfig*.json',
  ]
---

# Tooling, Build, and Test

## Workspace Commands

- Install dependencies from workspace root: `pnpm i`.
- Build all packages from root: `pnpm build` (delegates to Turbo).
- Build a single package: `pnpm --filter <pkg-name> build`.

## Turbo Conventions

- Keep task definitions in `turbo.json` under `tasks`.
- `build` should depend on `^build` and declare outputs (`dist/**`) for cache effectiveness.
- Keep long-running tasks (`dev`) non-cached and persistent.

## Vite and Declarations

- `hao-gl` library build uses Vite lib mode with declaration generation via `vite-plugin-dts`.
- In current toolchain, `rollupTypes: true` may fail on Three.js type export analysis (`LightShadow`) through API Extractor.
- Prefer stable declaration generation settings that keep CI/build green unless compatibility is revalidated.

## Test Conventions

- Vitest is used for unit tests.
- Use `jsdom` test environment where configured.
- Keep test files under `src/**` or `tests/**` using `*.spec.*` or `*.test.*` naming.

## Commit and Quality Gates

- Commit message convention follows `@commitlint/config-conventional`.
- Shared lint/format standards come from `@hao/config`.
- Prefer fixing lint/type issues at source instead of suppressing rules.
