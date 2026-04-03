---
description: 'Use when planning features, refactoring modules, or deciding where code should live in hao-core monorepo. Covers architecture boundaries, package ownership, and directory placement.'
name: 'Hao Core Monorepo Architecture'
---

# Hao Core Monorepo Architecture

## Workspace Shape

- Package manager: pnpm workspaces.
- Task orchestration: Turbo (`turbo run build`).
- Main workspace packages under `packages/*`.

## Package Ownership

- `packages/hao-config`: shared lint, format, commit, and tsconfig presets consumed by other packages.
- `packages/hao-gl`: rendering library package with reusable runtime code in `src` and demo/stage app in `stage`.
- `packages/hao-math`: math-focused package built separately.

## hao-gl Internal Layering

- `src/common`: cross-renderer constants, interfaces, and utilities.
- `src/core/base`: renderer-agnostic abstractions (canvas, material, model, object, primitive interfaces).
- `src/core/threejs`: Three.js implementation details (canvas, geometry, material, object, primitive, utilities).
- `stage`: app/demo playground and integration usage, not the public library API surface.
- `tests`: unit tests and math/logic verification.

## Placement Rules

- Add renderer-independent types/contracts in `src/common` or `src/core/base` first.
- Put Three.js-only logic under `src/core/threejs/**`.
- Export public APIs through `src/index.ts` and layer indexes, avoid deep-path exports in app code.
- Keep demo-only wiring, route UI, and experiments in `stage/**`.

## Submodule Workflow

- `packages/hao-config` and `packages/hao-gl` are maintained as submodules in this workspace.
- For cross-repo changes: commit inside submodule first, then update pointer in superproject.
- Do not mix superproject-only file edits with submodule source edits in one commit unless intentional.
