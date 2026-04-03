---
description: 'Use when creating files or moving code in hao-core. Enforces directory structure and naming conventions for common, base, threejs, stage, and tests folders.'
name: 'Hao Core Directory Structure Rules'
applyTo: 'packages/**'
---

# Directory Structure Rules

## General

- Keep source code under `src`, demos under `stage`, and tests under `tests`.
- Prefer feature-local files over large utility dumping grounds.
- Keep file names lowercase with semantic suffixes already used in the project:
  - `*.interface.ts`
  - `*.constant.ts`
  - `*.utils.ts`
  - `*.primitive.ts`
  - `*.object.ts`
  - `*.manager.ts`

## hao-gl Structure

- `src/common/constants`: shared enums/constants only.
- `src/common/interfaces`: pure type contracts.
- `src/common/utils`: renderer-independent helpers.
- `src/core/base`: abstract contracts and base models.
- `src/core/threejs`: concrete Three.js implementation.
- `src/core/threejs/utils/devTools`: development tooling only.

## API Surface Discipline

- Add exports in the nearest `index.ts` for each folder.
- Re-export publicly only from `src/index.ts`.
- Avoid introducing circular re-export chains.

## Import Paths

- Use alias `@/*` for `hao-gl/src/*` imports where configured.
- Keep relative imports short and local when referencing sibling files.
