#!/usr/bin/env node
/**
 * Full P0 CEFR review queue exporter — READ ONLY.
 *
 * data/curriculum-alignment.json caps detail arrays at 500 items, so the 583
 * A1/A2 level mismatches cannot be reviewed from that file alone. This script
 * recomputes the complete queue from the same source datasets with the same
 * normalization rules as analyze_curriculum_gaps.mjs, using the shared
 * scripts/lib/content_review_queue.mjs module. It never edits a dataset, a
 * CEFR label or the grammar set; output is CSV only. For a readable markdown
 * view, run scripts/generate_level_review_report.mjs.
 *
 * Usage:
 *   node scripts/export_content_review_queue.mjs                # CSV to stdout
 *   node scripts/export_content_review_queue.mjs --out queue.csv
 */
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectP0Rows } from './lib/content_review_queue.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function csvCell(value) {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

const rows = collectP0Rows(root);
const header = 'priority,headword,pos,currentLevel,backboneLevel,source,occurrences,decision,reviewer,notes';
const lines = [header, ...rows.map((item) => [
  'P0', item.headword, item.pos, item.currentLevel, item.backboneLevel,
  item.source, item.occurrences, '', '', '',
].map(csvCell).join(','))];
const csv = `${lines.join('\r\n')}\r\n`;

const outIndex = process.argv.indexOf('--out');
if (outIndex >= 0) {
  const target = process.argv[outIndex + 1];
  if (!target) throw new Error('--out için dosya yolu gerekli');
  writeFileSync(resolve(process.cwd(), target), csv, 'utf8');
  process.stderr.write(`[content-review] ${rows.length} P0 satırı yazıldı: ${target}\n`);
} else {
  process.stdout.write(csv);
  process.stderr.write(`[content-review] ${rows.length} P0 satırı stdout’a yazıldı\n`);
}
