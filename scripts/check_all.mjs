#!/usr/bin/env node
/**
 * Lingua unified reliability gate.
 *
 * Runs the same steps CI runs, in a deterministic order:
 *   TypeScript → production build → dataset builders → schema validator
 *   → content references → provenance → curriculum alignment → P0 review report
 *   → objective/function gaps → vocabulary quality audit → secret scan
 *   → regression tests.
 *
 * Usage: node scripts/check_all.mjs
 */
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const node = process.execPath;

const steps = [
  ['TypeScript', ['node_modules/typescript/bin/tsc', '-b']],
  ['Production build', ['node_modules/vite/bin/vite.js', 'build']],
  ['P9 curriculum build', ['scripts/expand_curriculum_p9.mjs']],
  ['Writing/Listening dataset', ['scripts/build_writing_listening_datasets.mjs']],
  ['Themes dataset', ['scripts/build_themes_dataset.mjs']],
  ['Can-do dataset', ['scripts/build_cando_dataset.mjs']],
  ['Dataset schema', ['scripts/build_and_validate_dataset.mjs']],
  ['Content references', ['scripts/validate_content_references.mjs']],
  ['Content provenance', ['scripts/validate_content_provenance.mjs']],
  ['Curriculum alignment', ['scripts/analyze_curriculum_gaps.mjs']],
  ['P0 review report', ['scripts/generate_level_review_report.mjs']],
  ['Objective/function gaps', ['scripts/audit_learning_objectives.mjs']],
  ['Curriculum', ['scripts/validate_curriculum.mjs']],
  ['Vocabulary quality', ['scripts/audit_vocab_quality.mjs']],
  ['Secret scan', ['scripts/scan_secrets.mjs']],
  ['Regression tests', ['scripts/run_tests.mjs']],
];

for (const [label, args] of steps) {
  process.stdout.write(`\n── ${label} ─────────────────────────────\n`);
  const result = spawnSync(node, args, { cwd: root, stdio: 'inherit' });
  if (result.error) {
    console.error(`✖ ${label}: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`✖ ${label} failed with exit code ${result.status}`);
    process.exit(result.status ?? 1);
  }
  console.log(`✓ ${label}`);
}

console.log('\n✅ Lingua check completed successfully.\n');
