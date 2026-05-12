#!/usr/bin/env node
/**
 * Cursor afterFileEdit hook: run ESLint --fix on paths matching lint-staged JS/TS/Vue globs.
 * Always exits 0 so edits are not blocked when ESLint reports remaining issues.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Align with root package.json lint-staged *.{vue,js,jsx,cjs,mjs,ts,tsx,cts,mts} */
const ESLINT_EXT = /\.(?:vue|jsx?|tsx?|[cm][jt]s)$/i;

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

function main() {
  let input = '';
  try {
    input = readFileSync(0, 'utf8');
  } catch {
    process.exit(0);
  }

  let payload;
  try {
    payload = JSON.parse(input || '{}');
  } catch {
    process.exit(0);
  }

  const filePath = typeof payload.file_path === 'string' ? payload.file_path : '';
  if (!filePath || !ESLINT_EXT.test(filePath)) {
    process.exit(0);
  }

  const shell = process.platform === 'win32';
  const result = spawnSync(
    'pnpm',
    ['exec', 'eslint', '--fix', filePath],
    {
      cwd: repoRoot,
      shell,
      stdio: 'ignore',
      windowsHide: true,
    },
  );

  if (result.error) {
    // Optional: Cursor Hooks channel will not show this; hook still must not block edits.
    process.exit(0);
  }

  process.exit(0);
}

main();
