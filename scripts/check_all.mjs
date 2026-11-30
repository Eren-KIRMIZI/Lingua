#!/usr/bin/env node
/**
 * Lingua unified reliability gate.
 *
 * Deterministic order:
 *   blocking steps: TypeScript → dataset builders → dataset validators
 *     (including P9 themes/cando) → production build (from freshly generated
 *     data) → secret scan → regression tests → generated sync with HEAD.
 *
 *   report-only steps (explicitly non-blocking): curriculum gap analysis, P0
 *     level review, objective/function audit, vocabulary quality audit. A
 *     nonzero exit prints a warning but never fails the gate; they run after
 *     generated sync so their report files cannot dirty the gate.
 *
 * Usage: node scripts/check_all.mjs
 */
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const node = process.execPath;

// Blocking: any nonzero exit stops the gate.
const steps = [
  ['TypeScript', ['node_modules/typescript/bin/tsc', '-b']],
  ['P9 curriculum build', ['scripts/expand_curriculum_p9.mjs']],
  ['Writing/Listening dataset', ['scripts/build_writing_listening_datasets.mjs']],
  ['Themes dataset', ['scripts/build_themes_dataset.mjs']],
  ['Can-do dataset', ['scripts/build_cando_dataset.mjs']],
  ['Dataset schema', ['scripts/build_and_validate_dataset.mjs']],
  ['Content references', ['scripts/validate_content_references.mjs']],
  ['Content provenance', ['scripts/validate_content_provenance.mjs']],
  ['P9 dataset validation', ['scripts/validate_p9_datasets.mjs']],
  ['Curriculum', ['scripts/validate_curriculum.mjs']],
  ['Production build', ['node_modules/vite/bin/vite.js', 'build']],
  ['Secret scan', ['scripts/scan_secrets.mjs']],
  ['Regression tests', ['scripts/run_tests.mjs']],
  ['Generated sync', ['scripts/check_generated_sync.mjs']],
];

// Non-blocking: reports only; failures are warnings, not gate failures.
const reports = [
  ['Curriculum gaps', ['scripts/analyze_curriculum_gaps.mjs']],
  ['P0 review report', ['scripts/generate_level_review_report.mjs']],
  ['Objective/function gaps', ['scripts/audit_learning_objectives.mjs']],
  ['Vocabulary quality', ['scripts/audit_vocab_quality.mjs']],
];

function run(label, args) {
  process.stdout.write(`\n── ${label} ─────────────────────────────\n`);
  const result = spawnSync(node, args, { cwd: root, stdio: 'inherit' });
  if (result.error) {
    console.error(`✖ ${label}: ${result.error.message}`);
    return 1;
  }
  if (result.status !== 0) {
    console.error(`✖ ${label} failed with exit code ${result.status}`);
    return result.status ?? 1;
  }
  console.log(`✓ ${label}`);
  return 0;
}

for (const [label, args] of steps) {
  const status = run(label, args);
  if (status !== 0) process.exit(status);
}

process.stdout.write('\n── report-only (non-blocking) ─────────────────────────────\n');
const failedReports = [];
for (const [label, args] of reports) {
  const status = run(`report: ${label}`, args);
  if (status !== 0) {
    failedReports.push(label);
    console.warn(`⚠ report-only step "${label}" failed (exit ${status}); the blocking gate is unaffected.`);
  }
}

if (failedReports.length === 0) {
  console.log('\n✅ Lingua check completed successfully (blocking gate and report-only steps).\n');
} else {
  console.log(
    `\n✅ Lingua check completed successfully — blocking gate passed; ` +
    `${failedReports.length} report-only step(s) failed (${failedReports.join(', ')}).\n`,
  );
}
