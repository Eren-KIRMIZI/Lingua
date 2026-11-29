import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = process.cwd();
const exporter = join(root, 'scripts', 'export_content_review_queue.mjs');
const HEADER = 'priority,headword,pos,currentLevel,backboneLevel,source,occurrences,decision,reviewer,notes';
const EXPECTED_P0_ROWS = 583;

const sourcePaths = [
  ...['a1', 'a2', 'b1', 'b2', 'c1', 'c2'].map((level) => `public/datasets/vocab/${level}.json`),
  'data/reference/cefr-backbone-v1.json',
  'data/curriculum-alignment.json',
  'data/curriculum-alignment-report.md',
];

function fingerprints() {
  return Object.fromEntries(sourcePaths.map((relativePath) => [
    relativePath,
    createHash('sha256').update(readFileSync(join(root, relativePath))).digest('hex'),
  ]));
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"') {
      if (quoted && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
      continue;
    }
    if (char === ',' && !quoted) {
      cells.push(current);
      current = '';
      continue;
    }
    current += char;
  }
  cells.push(current);
  return cells;
}

test('P0 review exporter writes the complete queue without touching source data', () => {
  const before = fingerprints();
  const tempDir = mkdtempSync(join(tmpdir(), 'lingua-review-'));

  try {
    const outputPath = join(tempDir, 'queue.csv');
    const result = spawnSync(process.execPath, [exporter, '--out', outputPath], {
      cwd: root,
      encoding: 'utf8',
    });

    assert.equal(result.status, 0, result.stderr || result.stdout);
    assert.match(result.stderr, new RegExp(`${EXPECTED_P0_ROWS} P0`));

    const csv = readFileSync(outputPath, 'utf8');
    assert.ok(csv.endsWith('\r\n'), 'review CSV must use CRLF line endings');
    const lines = csv.slice(0, -2).split('\r\n');
    assert.equal(lines[0], HEADER);

    const rows = lines.slice(1).map(parseCsvLine);
    assert.equal(rows.length, EXPECTED_P0_ROWS, 'the 500-item JSON cap must not truncate the CSV');

    const identities = new Set<string>();
    for (const row of rows) {
      assert.equal(row.length, HEADER.split(',').length);
      assert.equal(row[0], 'P0');
      assert.ok(row[1] && row[2] && row[5], 'headword, POS and source are required');
      assert.ok(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(row[3]));
      assert.ok(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(row[4]));
      assert.notEqual(row[3], row[4]);
      assert.ok(Number.isInteger(Number(row[6])) && Number(row[6]) >= 1);
      assert.deepEqual(row.slice(7), ['', '', ''], 'decision columns start empty for manual review');
      identities.add(row.slice(1, 7).join('|'));
    }
    assert.equal(identities.size, rows.length, 'exported mismatch signatures must be unique');

    const alignment = JSON.parse(readFileSync(join(root, 'data/curriculum-alignment.json'), 'utf8'));
    const cappedP0 = alignment.queue.filter((item: { priority: string }) => item.priority === 'P0').length;
    assert.ok(cappedP0 <= 500, 'the alignment JSON detail array stays capped');
    assert.ok(cappedP0 < rows.length, 'the exporter must cover rows omitted from that cap');

    const report = readFileSync(join(root, 'data/curriculum-alignment-report.md'), 'utf8');
    assert.match(report, /\|\s*P0\s*\|[^|]*\|\s*583\s*\|/);

    assert.deepEqual(fingerprints(), before, 'exporter must be read-only');
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test('readable P0 report is generated from the same queue without touching source data', () => {
  const before = fingerprints();
  const reportPath = join(root, 'data', 'p0-review-report.md');
  const generator = join(root, 'scripts', 'generate_level_review_report.mjs');

  const result = spawnSync(process.execPath, [generator], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stderr, new RegExp(`${EXPECTED_P0_ROWS} P0`));

  const report = readFileSync(reportPath, 'utf8');
  assert.match(report, /^# Lingua P0 Seviye İnceleme Raporu/m);
  assert.match(report, /Salt okunur/);
  assert.match(report, new RegExp(`Toplam P0 satır: \\*\\*${EXPECTED_P0_ROWS}\\*\\*`));
  assert.match(report, /B1 → A2 \| 210/);

  const tableRows = report.split('\n').filter((line) => /^\| \d+ \| .+ \| .+ \| .+ \| \d+ \|/.test(line));
  assert.equal(tableRows.length, EXPECTED_P0_ROWS, 'markdown tables must include every P0 row');

  assert.deepEqual(fingerprints(), before, 'report generator must be read-only');
});
