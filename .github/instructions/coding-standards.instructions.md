---
description: 'Use when writing or refactoring TypeScript/Vue code in hao-core packages. Covers coding style, strict typing, lint expectations, decorators, and dependency injection conventions.'
name: 'Hao Core Coding Standards'
applyTo: ['packages/**/*.ts', 'packages/**/*.tsx', 'packages/**/*.vue', 'packages/**/*.js']
---

# Coding Standards

## Language and Typing

- Prefer TypeScript for package source files.
- Keep strict typing behavior compatible with shared tsconfig presets from `@hao/config/tsconfig`.
- Prefer explicit interfaces/types for public APIs.
- Avoid `any`; if unavoidable, isolate and document why.

## Imports and Modules

- Use `import type` for type-only imports.
- Keep imports grouped: external packages first, internal aliases next, relative paths last.
- Reuse existing alias conventions (`@/*`, `stage/*`) where available.

## Formatting and Lint

- Prettier style baseline:
  - `semi: true`
  - `singleQuote: true`
  - `printWidth: 100`
  - `trailingComma: all`
- ESLint baseline includes Vue + TypeScript + Prettier integration.
- Stylelint baseline includes SCSS and Vue style standards.

## Vue and Frontend

- Follow existing Vue 3 composition-style patterns used in stage app.
- Keep component behavior and rendering logic separate from reusable library logic.

## Inversify Decorator Convention

- Prefer property injection for Inversify in this codebase, especially in `hao-gl` dev tools.
- Avoid constructor parameter decorators in runtime library code paths where parser/toolchain compatibility is sensitive.
- Keep `reflect-metadata` initialization in startup/composition boundaries.
