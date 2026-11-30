#!/usr/bin/env node
/**
 * Lingua — repository secret scan (Sprint 5.3).
 *
 * Scans git-tracked text files (including data/ and public/datasets/) for
 * hardcoded credentials. .env.example is scanned too, but every assignment in
 * it must be empty. READ-ONLY except for data/secret-scan-report.json.
 * No new dependency, no network access.
 *
 * Usage: node scripts/scan_secrets.mjs
 * Exit code 1 when a finding is present (suitable for `npm run check` and CI).
 */
import { spawnSync } from 'node:child_process';
import { statSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SELF = 'scripts/scan_secrets.mjs';
const ENV_EXAMPLE = '.env.example';
const MAX_BYTES = 2 * 1024 * 1024;
const SKIP_DIRS = ['dist/', 'node_modules/'];
const SKIP_EXT = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.woff', '.woff2', '.ttf', '.glb', '.gltf', '.mp3', '.pdf'];

const patterns = [
  { id: 'jwt-or-supabase-key', label: 'JWT/Supabase anahtarı', re: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g },
  { id: 'pem-private-key', label: 'PEM özel anahtar', re: new RegExp('-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----', 'g') },
  { id: 'service-role-key', label: 'Supabase service role anahtarı', re: /SUPABASE_SERVICE_ROLE_KEY\s*=\s*['"]?[^\s'"]{8,}/g },
  { id: 'upstash-token', label: 'Upstash REST token', re: /UPSTASH_REDIS_REST_TOKEN\s*=\s*['"]?[^\s'"]{8,}/g },
  { id: 'ping-secret', label: 'Keep-alive PING_SECRET', re: /PING_SECRET\s*=\s*['"]?[^\s'"]{8,}/g },
  { id: 'aws-access-key', label: 'AWS access key', re: /\bAKIA[0-9A-Z]{16}\b/g },
  { id: 'openai-style-key', label: 'sk- API anahtarı', re: /\bsk-[A-Za-z0-9]{20,}\b/g },
];

const trackedResult = spawnSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
if (trackedResult.error || trackedResult.status !== 0) {
  console.error('[scan_secrets] git ls-files failed; cannot verify tracked files.');
  process.exit(1);
}
const tracked = trackedResult.stdout.split('\0').filter(Boolean);

const findings = [];
// Legacy keys kept for report compatibility; new keys make skips explicit.
const skipped = {
  datasetsOrReports: 0,
  largeOrBinary: 0,
  self: 0,
  exampleEnv: 0,
  excludedDirs: 0,
  largeFiles: 0,
  binaryExt: 0,
};
let scannedFiles = 0;
let exampleEnvAssignments = 0;

/** .env.example documents names only: every value must be empty. */
function checkExampleEnv(line, lineNo) {
  if (/^\s*#/.test(line)) return;
  const assignment = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
  if (!assignment) return;
  const key = assignment[1];
  const raw = assignment[2].trim();
  const quoted = /^(["'])(.*)\1$/.exec(raw);
  const value = quoted ? quoted[2] : raw;
  exampleEnvAssignments += 1;
  if (value.trim().length > 0) {
    findings.push({
      file: ENV_EXAMPLE,
      line: lineNo,
      pattern: 'env-example-nonempty-value',
      label: '.env.example boş olmayan atama',
      // Never echo the matched value into a report or console.
      preview: `${key.slice(0, 4)}…(${value.length} chars)`,
    });
  }
}

for (const rel of tracked) {
  if (rel === SELF) { skipped.self += 1; continue; }
  if (SKIP_DIRS.some((d) => rel.startsWith(d))) { skipped.excludedDirs += 1; continue; }
  if (SKIP_EXT.some((ext) => rel.toLowerCase().endsWith(ext))) {
    skipped.binaryExt += 1;
    skipped.largeOrBinary += 1;
    continue;
  }

  const full = join(root, rel);
  let size;
  try { size = statSync(full).size; } catch { continue; }
  if (size > MAX_BYTES) {
    skipped.largeFiles += 1;
    skipped.largeOrBinary += 1;
    continue;
  }

  let text;
  try { text = readFileSync(full, 'utf8'); } catch { continue; }
  scannedFiles += 1;

  const isExampleEnv = rel === ENV_EXAMPLE;
  const lines = text.split(/\r?\n/);
  if (isExampleEnv) lines.forEach(checkExampleEnv);

  for (const pattern of patterns) {
    for (let i = 0; i < lines.length; i++) {
      pattern.re.lastIndex = 0;
      let match;
      while ((match = pattern.re.exec(lines[i])) !== null) {
        findings.push({
          file: rel,
          line: i + 1,
          pattern: pattern.id,
          label: pattern.label,
          // Never echo the matched secret into a report or console.
          preview: `${match[0].slice(0, 4)}…(${match[0].length} chars)`,
        });
        if (match[0].length === 0) pattern.re.lastIndex += 1;
      }
    }
  }
}

const findingsByPattern = {};
for (const f of findings) findingsByPattern[f.pattern] = (findingsByPattern[f.pattern] ?? 0) + 1;

const reportPath = join(root, 'data', 'secret-scan-report.json');
writeFileSync(reportPath, `${JSON.stringify({
  schemaVersion: 1,
  readOnly: true,
  trackedFiles: tracked.length,
  scannedFiles,
  skipped,
  exampleEnvAssignments,
  findingsByPattern,
  passed: findings.length === 0,
  findings,
}, null, 2)}\n`, 'utf8');

console.log('[scan_secrets] Sonuç');
console.log(`  Taranan dosya : ${scannedFiles} / ${tracked.length}`);
console.log(`  Bulgu         : ${findings.length}`);
console.log(`  Atlanan       : ${skipped.excludedDirs} excluded dir, ${skipped.largeFiles} large, ${skipped.binaryExt} binary, ${skipped.self} self`);
console.log(`  Rapor         : data/secret-scan-report.json`);
for (const f of findings) console.error(`  ✖ ${f.file}:${f.line} · ${f.label} · ${f.preview}`);
process.exit(findings.length > 0 ? 1 : 0);
