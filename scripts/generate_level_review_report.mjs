#!/usr/bin/env node
/**
 * Readable P0 CEFR review report — READ ONLY.
 *
 * data/curriculum-alignment.json caps detail arrays at 500 items, so 583 P0
 * rows cannot be reviewed from that file alone. This script uses the same
 * shared queue computation as the CSV exporter and renders it as a grouped,
 * human-readable markdown table. It never edits a dataset, a CEFR label or
 * the grammar set; output is a single markdown report file.
 *
 * Usage: node scripts/generate_level_review_report.mjs
 * Report: data/p0-review-report.md
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectP0Rows, LEVELS } from './lib/content_review_queue.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = join(root, 'data', 'p0-review-report.md');

const rows = collectP0Rows(root);

function countBy(keyFn) {
  const map = new Map();
  for (const row of rows) {
    const key = keyFn(row);
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
}

const transitionCounts = countBy((row) => `${row.currentLevel} → ${row.backboneLevel}`);
const sourceCounts = countBy((row) => row.source);
const posCounts = countBy((row) => row.pos);

const groups = new Map();
for (const row of rows) {
  const key = `${row.currentLevel} → ${row.backboneLevel}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(row);
}
const groupOrder = [...groups.keys()].sort((a, b) => {
  const [aFrom, aTo] = a.split(' → ');
  const [bFrom, bTo] = b.split(' → ');
  return LEVELS.indexOf(aFrom) - LEVELS.indexOf(bFrom)
    || LEVELS.indexOf(aTo) - LEVELS.indexOf(bTo);
});

const lines = [];
lines.push('# Lingua P0 Seviye İnceleme Raporu');
lines.push('');
lines.push(`> Oluşturulma: ${new Date().toISOString()}`);
lines.push('> **Salt okunur.** Kaynak dosyalar, CEFR etiketleri ve müfredat değiştirilmedi; bu rapor yalnızca manuel inceleme içindir.');
lines.push('> Üretim: `node scripts/generate_level_review_report.mjs` → `data/p0-review-report.md`');
lines.push('> Aynı kuyruğun CSV biçimi: `node scripts/export_content_review_queue.mjs --out queue.csv`');
lines.push('');
lines.push('## 1. Bu rapor neden var?');
lines.push('');
lines.push('`data/curriculum-alignment.json` ayrıntı dizilerini 500 kayıtla sınırlar. Oysa A1/A2 seviyelerinde');
lines.push(`${rows.length} P0 uyuşmazlık satırı var; bunların tamamını görmek için kuyruk yeniden hesaplanır. Bu rapor o kuyruğu`);
lines.push('okunabilir biçimde sunar. CEFR etiketleri sabit olduğu için hiçbir satır otomatik düzeltilmez;');
lines.push('her satır bir insan kararı bekler. Karar ve inceleyen sütunları bu yüzden boştur.');
lines.push('');
lines.push('Eşleştirme anahtarı: küçük harfe çevrilmiş başlık + normalize edilmiş POS (`headword|pos`).');
lines.push('Omurga yalnızca iç QA referansıdır; resmî CEFR onayı veya kaynak metin kopyası içermez.');
lines.push('');
lines.push('## 2. Özet');
lines.push('');
lines.push(`- Toplam P0 satır: **${rows.length}**`);
lines.push(`- Kaynak dağılımı: ${sourceCounts.map(([k, v]) => `\`${k}\` (${v})`).join(', ')}`);
lines.push(`- POS dağılımı: ${posCounts.map(([k, v]) => `\`${k}\` (${v})`).join(', ')}`);
lines.push('');
lines.push('### Seviye geçişleri (mevcut → omurga)');
lines.push('');
lines.push('| Geçiş | Satır |');
lines.push('| --- | ---: |');
for (const [key, count] of transitionCounts) lines.push(`| ${key} | ${count} |`);
lines.push('');
lines.push('## 3. İnceleme yönergesi');
lines.push('');
lines.push('1. İlgili satırın başlığını ve POS değerini mevcut veri setinde bulun.');
lines.push('2. Omurga seviyesinin gerçekten daha mı uygun olduğunu bağlamla değerlendirin.');
lines.push('3. Kararınızı `Karar` sütununa (`onay`, `red`, `sonra`), adınızı `İnceleyen` sütununa yazın.');
lines.push('4. Gerekçenizi `Not` sütununa ekleyin. CEFR etiketini bu rapor üzerinden değiştirmeyin.');
lines.push('');
lines.push('Aşağıdaki tablolar kuyruğu seviye geçişine göre böler; satır numaraları rapor içi sıralamadır.');
lines.push('');

for (const key of groupOrder) {
  const group = groups.get(key);
  lines.push(`### ${key} — ${group.length} satır`);
  lines.push('');
  lines.push('| # | Başlık | POS | Kaynak | Tekrar | Karar | İnceleyen | Not |');
  lines.push('| ---: | --- | --- | --- | ---: | --- | --- | --- |');
  group.forEach((row, index) => {
    const cells = [
      String(index + 1), row.headword, row.pos, row.source, String(row.occurrences), '', '', '',
    ].map((cell) => String(cell).replace(/\|/g, '\\|'));
    lines.push(`| ${cells.join(' | ')} |`);
  });
  lines.push('');
}

lines.push('## 4. Sınırlar');
lines.push('');
lines.push('- Bu rapor otomatik düzeltme önermez; yalnızca karar için kanıt sunar.');
lines.push('- Yinelenen omurga satırları aynı imzada birleştirilir; `Tekrar` sütunu kaç kez görüldüğünü gösterir.');
lines.push('- CSV ve markdown görünümleri aynı `collectP0Rows()` fonksiyonundan üretildiği için satır sayıları her zaman eşleşir.');
lines.push('');

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, lines.join('\n'), 'utf8');
process.stderr.write(`[level-review] ${rows.length} P0 satırı yazıldı: ${outFile}\n`);
