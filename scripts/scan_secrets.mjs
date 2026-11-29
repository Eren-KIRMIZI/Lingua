#!/usr/bin/env node
/**
 * Lingua — repository secret scan (Sprint 5.3).
 *
 * Scans git-tracked text files for hardcoded credentials. READ-ONLY except for
 * data/secret-scan-report.json. No new dependency, no network access.
 *
 * Usage: node scripts/scan_secrets.mjs
 * Exit code 1 when a finding is present (suitable for `npm run check` and CI).
 */
import { spawnSync } from 'node:child_process';
import { statSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SELF = 'scripts/scan_secrets.mjs';
const MAX_BYTES = 2 * 1024 * 1024;
const SKIP_DIRS = ['public/datasets/', 'data/', 'dist/', 'node_modules/'];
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
const skipped = { datasetsOrReports: 0, largeOrBinary: 0, self: 0, exampleEnv: 0 };
let scannedFiles = 0;

for (const rel of tracked) {
  if (rel === SELF) { skipped.self += 1; continue; }
  if (SKIP_DIRS.some((d) => rel.startsWith(d))) { skipped.datasetsOrReports += 1; continue; }
  if (rel === '.env.example') { skipped.exampleEnv += 1; continue; }
  if (SKIP_EXT.some((ext) => rel.toLowerCase().endsWith(ext))) { skipped.largeOrBinary += 1; continue; }

  const full = join(root, rel);
  let size;
  try { size = statSync(full).size; } catch { continue; }
  if (size > MAX_BYTES) { skipped.largeOrBinary += 1; continue; }

  let text;
  try { text = readFileSync(full, 'utf8'); } catch { continue; }
  scannedFiles += 1;

  const lines = text.split(/\r?\n/);
  for (const pattern of patterns) {
    for (let i = 0; i < lines.length; i++) {
      pattern.re.lastIndex = 0;
      const match = pattern.re.exec(lines[i]);
      if (match) {
        findings.push({
          file: rel,
          line: i + 1,
          pattern: pattern.id,
          label: pattern.label,
          // Never echo the matched secret into a report or console.
          preview: `${match[0].slice(0, 4)}…(${match[0].length} chars)`,
        });
      }
    }
  }
}

const reportPath = join(root, 'data', 'secret-scan-report.json');
writeFileSync(reportPath, `${JSON.stringify({
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  readOnly: true,
  trackedFiles: tracked.length,
  scannedFiles,
  skipped,
  passed: findings.length === 0,
  findings,
}, null, 2)}\n`, 'utf8');

console.log('[scan_secrets] Sonuç');
console.log(`  Taranan dosya : ${scannedFiles} / ${tracked.length}`);
console.log(`  Bulgu         : ${findings.length}`);
console.log(`  Rapor         : data/secret-scan-report.json`);
for (const f of findings) console.error(`  ✖ ${f.file}:${f.line} · ${f.label} · ${f.preview}`);
process.exit(findings.length > 0 ? 1 : 0);
