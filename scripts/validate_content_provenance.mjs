#!/usr/bin/env node
/**
 * Lingua content provenance validator.
 *
 * Ensures every vocabulary record maps to a documented source rule with a
 * license status and production method. Content whose per-item source cannot
 * be verified is not silently treated as trusted: it gets `unverified` status
 * and is reported separately.
 *
 * Usage: node scripts/validate_content_provenance.mjs
 * Report: data/provenance-report.json
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = join(root, 'data', 'provenance', 'vocab-v23.json');
const datasetsDir = join(root, 'public', 'datasets');
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);
const blank = (v) => typeof v !== 'string' || v.trim().length === 0;

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const allowed = new Set(manifest.allowedVerification ?? []);
if (!Array.isArray(manifest.sources) || manifest.sources.length === 0) err('provenance manifest: sources must be non-empty');

for (const source of manifest.sources ?? []) {
  if (blank(source.id)) err('provenance source: missing id');
  for (const field of ['label', 'license', 'licenseStatus', 'method', 'verification']) {
    if (blank(source[field])) err(`provenance source "${source.id}": missing ${field}`);
  }
  if (!allowed.has(source.verification)) err(`provenance source "${source.id}": invalid verification "${source.verification}"`);
  if (!source.match || (!source.match.anyTag && !source.match.idPrefix)) {
    err(`provenance source "${source.id}": match rule required (anyTag or idPrefix)`);
  }
}

for (const [module, source] of Object.entries(manifest.contentSources ?? {})) {
  for (const field of ['label', 'license', 'method', 'verification']) {
    if (blank(source?.[field])) err(`contentSources.${module}: missing ${field}`);
  }
  if (!allowed.has(source?.verification)) err(`contentSources.${module}: invalid verification`);
}
for (const module of ['grammar', 'speaking', 'reading', 'mistakes', 'writing', 'listening']) {
  if (!manifest.contentSources?.[module]) err(`contentSources.${module}: missing source rule`);
}

function matches(source, word) {
  const tags = Array.isArray(word.tags) ? word.tags : [];
  if (source.match?.anyTag?.some((tag) => tags.includes(tag))) return true;
  if (source.match?.idPrefix && typeof word.id === 'string' && word.id.startsWith(source.match.idPrefix)) return true;
  return false;
}

const bySource = {};
const unverifiedSamples = [];
let total = 0;
for (const level of LEVELS) {
  const rel = join(datasetsDir, 'vocab', `${level.toLowerCase()}.json`);
  const shard = JSON.parse(readFileSync(rel, 'utf8'));
  for (const word of shard.words ?? []) {
    total += 1;
    const source = (manifest.sources ?? []).find((s) => matches(s, word));
    const key = source?.id ?? '__unmatched__';
    bySource[key] = (bySource[key] ?? 0) + 1;
    if (!source) {
      err(`vocab ${level} "${word.id}": no provenance source rule`);
      continue;
    }
    if (source.verification === 'unverified' && unverifiedSamples.length < 12) {
      unverifiedSamples.push(word.id);
    }
  }
}

for (const [key, count] of Object.entries(bySource)) {
  if (key === '__unmatched__') continue;
  const source = manifest.sources.find((s) => s.id === key);
  if (source?.verification === 'unverified') {
    warn(`${count} word(s) mapped to unverified source "${key}"`);
  }
}

const passed = errors.length === 0;
const report = {
  timestamp: new Date().toISOString(),
  passed,
  pack: manifest.pack,
  totals: {
    vocabWords: total,
    bySource,
    unverifiedWords: Object.entries(bySource).reduce(
      (sum, [key, count]) => sum + ((manifest.sources ?? []).find((s) => s.id === key)?.verification === 'unverified' ? count : 0),
      0,
    ),
  },
  unverifiedSamples,
  errorCount: errors.length,
  warningCount: warnings.length,
  errors,
  warnings,
};

const dataDir = join(root, 'data');
if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
writeFileSync(join(dataDir, 'provenance-report.json'), JSON.stringify(report, null, 2), 'utf8');

console.log('\n🏷  Lingua content provenance validation\n');
console.log(`  pack: ${manifest.pack} · words: ${total} · source rules: ${manifest.sources.length}`);
console.log(Object.entries(bySource).sort((a, b) => b[1] - a[1]).map(([k, v]) => `  ${k}: ${v}`).join('\n'));
console.log(`\n  unverified words: ${report.totals.unverifiedWords} (reported separately, not treated as verified)`);
if (errors.length > 0) {
  console.log(`\n❌ ${errors.length} provenance error(s):`);
  errors.slice(0, 20).forEach((e) => console.log(`   • ${e}`));
} else {
  console.log('\n✅ Every vocabulary record has a documented source rule.');
}
console.log('\n📄 Report → data/provenance-report.json\n');
if (!passed) process.exit(1);
