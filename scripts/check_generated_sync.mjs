#!/usr/bin/env node
/**
 * Lingua — generated artifact sync gate.
 *
 * After the builders and validators have run, compare tracked generated files
 * against the committed state:
 *   • every tracked file under public/datasets/ must be byte-identical to HEAD;
 *   • tracked JSON files under data/ may differ only in volatile timestamp keys
 *     (timestamp, generatedAt, checkedAt), stripped recursively before comparison;
 *   • other tracked text files under data/ must match HEAD (CRLF/LF checkout
 *     normalization is ignored, since git normalizes them on commit).
 *
 * Dependency-free and deterministic. Uses `git show HEAD:<path>` via spawnSync
 * without a shell.
 *
 * Local authoring escape hatch: LINGUA_ALLOW_DIRTY_GENERATED=1 skips the check
 * with a loud notice. CI must never set it.
 *
 * Usage: node scripts/check_generated_sync.mjs
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATASETS_PREFIX = 'public/datasets/';
const DATA_PREFIX = 'data/';
const VOLATILE_KEYS = new Set(['timestamp', 'generatedAt', 'checkedAt']);
const MAX_BUFFER = 256 * 1024 * 1024;

if (process.env.LINGUA_ALLOW_DIRTY_GENERATED === '1') {
  console.log(
    '[check_generated_sync] NOTICE: LINGUA_ALLOW_DIRTY_GENERATED=1 — generated sync check SKIPPED. ' +
    'This is only for local authoring sessions with intentional generated-file edits; CI must not set it.',
  );
  process.exit(0);
}

function git(args) {
  const result = spawnSync('git', args, { cwd: root, maxBuffer: MAX_BUFFER });
  if (result.error) throw new Error(`git ${args[0]} failed: ${result.error.message}`);
  if (result.status !== 0) {
    const detail = String(result.stderr ?? '').trim() || `exit code ${result.status}`;
    throw new Error(`git ${args[0]} failed: ${detail}`);
  }
  return result.stdout;
}

function stripVolatile(value) {
  if (Array.isArray(value)) return value.map(stripVolatile);
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const out = {};
    for (const key of Object.keys(value).sort()) {
      if (!VOLATILE_KEYS.has(key)) out[key] = stripVolatile(value[key]);
    }
    return out;
  }
  return value;
}

function equivalent(rel, head, current) {
  if (rel.startsWith(DATASETS_PREFIX)) return head.equals(current);
  if (rel.startsWith(DATA_PREFIX)) {
    if (rel.toLowerCase().endsWith('.json')) {
      try {
        const a = stripVolatile(JSON.parse(head.toString('utf8')));
        const b = stripVolatile(JSON.parse(current.toString('utf8')));
        return JSON.stringify(a) === JSON.stringify(b);
      } catch {
        return false;
      }
    }
    if (head.equals(current)) return true;
    // git's autocrlf may check out text files with CRLF while HEAD stores LF.
    if (!head.includes(0) && !current.includes(0)) {
      const normalize = (buf) => buf.toString('utf8').replace(/\r\n/g, '\n');
      return normalize(head) === normalize(current);
    }
    return false;
  }
  return head.equals(current);
}

let tracked;
try {
  tracked = git(['ls-files', '-z', '--', DATASETS_PREFIX, DATA_PREFIX])
    .toString('utf8')
    .split('\0')
    .filter((p) => p.startsWith(DATASETS_PREFIX) || p.startsWith(DATA_PREFIX))
    .sort();
} catch (e) {
  console.error(`[check_generated_sync] ✖ ${e.message}`);
  process.exit(1);
}

const mismatches = [];
for (const rel of tracked) {
  let head;
  try {
    head = git(['show', `HEAD:${rel}`]);
  } catch (e) {
    mismatches.push(`${rel} (cannot read from HEAD: ${e.message})`);
    continue;
  }
  let current;
  try {
    current = readFileSync(join(root, rel));
  } catch {
    mismatches.push(`${rel} (missing in working tree)`);
    continue;
  }
  if (!equivalent(rel, head, current)) mismatches.push(rel);
}

console.log(`[check_generated_sync] compared ${tracked.length} tracked generated file(s) to HEAD.`);
if (mismatches.length > 0) {
  console.error(`[check_generated_sync] ✖ ${mismatches.length} generated file(s) out of sync with HEAD:`);
  for (const path of mismatches.slice(0, 50)) console.error(`  • ${path}`);
  if (mismatches.length > 50) console.error(`  ... and ${mismatches.length - 50} more`);
  console.error('Commit the regenerated files, or use LINGUA_ALLOW_DIRTY_GENERATED=1 for local authoring only.');
  process.exit(1);
}
console.log('[check_generated_sync] ✅ all tracked generated files agree with HEAD.');
