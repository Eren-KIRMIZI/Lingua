import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function run(script) {
  return spawnSync(process.execPath, [join(root, 'scripts', script)], {
    cwd: root,
    encoding: 'utf8',
  });
}

test('all cross-references and authored fields resolve', () => {
  const result = run('validate_content_references.mjs');
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('every dataset record has a provenance rule', () => {
  const result = run('validate_content_provenance.mjs');
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('strict dataset schema passes', () => {
  const result = run('build_and_validate_dataset.mjs');
  assert.equal(result.status, 0, result.stdout + result.stderr);
});
