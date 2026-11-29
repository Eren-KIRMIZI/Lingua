#!/usr/bin/env node
/**
 * Small zero-dependency test runner for Lingua regression tests.
 *
 * TypeScript test files are bundled with the esbuild copy already installed
 * by Vite, then executed with Node's built-in test runner. Plain .mjs tests
 * are executed directly. No new package or test framework is required.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const testsDir = join(root, 'tests');
const outDir = join(root, 'node_modules', '.cache', 'lingua-tests');

if (!existsSync(testsDir)) {
  console.error('No tests/ directory found.');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
for (const file of readdirSync(outDir)) {
  if (file.endsWith('.mjs')) rmSync(join(outDir, file), { force: true });
}

const files = readdirSync(testsDir).filter((f) => /\.test\.(ts|mjs)$/.test(f)).sort();
if (files.length === 0) {
  console.error('No *.test.ts or *.test.mjs files found.');
  process.exit(1);
}

const targets = [];
for (const file of files) {
  if (file.endsWith('.test.mjs')) {
    targets.push(join(testsDir, file));
    continue;
  }
  const outfile = join(outDir, file.replace(/\.ts$/, '.mjs'));
  await build({
    entryPoints: [join(testsDir, file)],
    outfile,
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: 'node20',
    logLevel: 'error',
  });
  targets.push(outfile);
}

console.log(`Running ${targets.length} Lingua regression suite(s)…\n`);
const result = spawnSync(process.execPath, ['--test', ...targets], {
  cwd: root,
  stdio: 'inherit',
});
process.exit(result.status ?? 1);
