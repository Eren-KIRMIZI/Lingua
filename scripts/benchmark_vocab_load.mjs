#!/usr/bin/env node
/**
 * Lingua — vocabulary load / memory / lookup benchmark (Sprint 3.1).
 *
 * READ-ONLY: never edits datasets, level labels or application state.
 * Measures the exact runtime lookup module (src/core/wordLookup.ts) by bundling
 * it with the esbuild copy already installed by Vite. No new dependency.
 *
 * Usage:
 *   node --expose-gc scripts/benchmark_vocab_load.mjs
 *   npm run bench:vocab
 *
 * Reports: data/performance-report.json + data/performance-report.md
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import { build } from 'esbuild';

const root = join(dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const dataDir = join(root, 'data');
const vocabDir = join(root, 'public', 'datasets', 'vocab');
const cacheDir = join(root, 'node_modules', '.cache', 'lingua-benchmark');
const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];

// Advisory budgets for a mid-range phone. The script never fails on them:
// hardware varies; compare future runs against this baseline instead.
const BUDGET = {
  parseAllMs: 1200,
  lookupIndexMs: 800,
  lookupAvgUs: 50,
  retainedHeapMb: 200,
};

const gc = () => { if (typeof global.gc === 'function') global.gc(); };
const heapMb = () => Number((process.memoryUsage().heapUsed / (1024 * 1024)).toFixed(2));
const round = (n, digits = 2) => Number(n.toFixed(digits));

function timed(fn) {
  const t0 = performance.now();
  const value = fn();
  return { ms: round(performance.now() - t0), value };
}

mkdirSync(dataDir, { recursive: true });
mkdirSync(cacheDir, { recursive: true });

// Bundle the real runtime lookup code so the benchmark cannot drift from it.
const bundlePath = join(cacheDir, 'wordLookup.mjs');
await build({
  entryPoints: [join(root, 'src', 'core', 'wordLookup.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: bundlePath,
  logLevel: 'silent',
});
const { buildLookupIndex, lookupToken, tokenizeText } =
  await import(`${pathToFileURL(bundlePath).href}?t=${Date.now()}`);

const indexRel = 'public/datasets/vocab/index.json';
const indexBytes = readFileSync(join(root, indexRel)).byteLength;
const index = timed(() => JSON.parse(readFileSync(join(root, indexRel), 'utf8')));

gc();
const beforeShards = heapMb();
const shards = [];
for (const lvl of LEVELS) {
  const file = join(vocabDir, `${lvl}.json`);
  const bytes = readFileSync(file).byteLength;
  gc();
  const heapBefore = heapMb();
  const parsed = timed(() => JSON.parse(readFileSync(file, 'utf8')));
  const words = Array.isArray(parsed.value?.words) ? parsed.value.words : [];
  shards.push({
    level: lvl.toUpperCase(),
    bytes,
    words: words.length,
    parseMs: parsed.ms,
    heapDeltaMb: round(heapMb() - heapBefore),
    wordsRef: words,
  });
}
const allWords = shards.flatMap((s) => s.wordsRef);
const c2Words = shards.find((s) => s.level === 'C2').wordsRef;
const afterShards = heapMb();

gc();
const beforeIndex = heapMb();
const builtIndex = timed(() => buildLookupIndex(allWords));
const indexMap = builtIndex.value;
const afterIndex = heapMb();

gc();
const beforeC2Index = heapMb();
const c2Index = timed(() => buildLookupIndex(c2Words));
const c2AfterIndex = heapMb();

// Deterministic search sample: headwords across all levels + known inflections.
const headwords = allWords.filter((_, i) => i % 17 === 0).map((w) => w.word);
const c2Headwords = c2Words.filter((_, i) => i % 23 === 0).map((w) => w.word);
const inflections = [
  'went', 'children', 'running', 'happily', 'books', 'studied', 'better',
  "children's", 'unknownwordxyz', '123', 'the running dogs',
];
const queries = [...headwords, ...c2Headwords, ...inflections];
const iterations = Math.max(1, Math.ceil(20000 / queries.length));
gc();
const lookupStart = performance.now();
let resolved = 0;
for (let i = 0; i < iterations; i++) {
  for (const q of queries) if (lookupToken(indexMap, q)) resolved += 1;
}
const lookupTotalMs = round(performance.now() - lookupStart);
const lookupCount = iterations * queries.length;

// Tap-to-translate style tokenization on a realistic C2 sentence sample.
const c2Sentence = c2Words.slice(0, 120).map((w) => w.word).join(' ');
const tokenizeRuns = 500;
const tokenizeStart = performance.now();
let tokenCount = 0;
for (let i = 0; i < tokenizeRuns; i++) tokenCount += tokenizeText(c2Sentence).length;
const tokenizeMs = round(performance.now() - tokenizeStart);

const totalBytes = indexBytes + shards.reduce((n, s) => n + s.bytes, 0);
const parseAllMs = round(index.ms + shards.reduce((n, s) => n + s.parseMs, 0));
const lookupAvgUs = round((lookupTotalMs * 1000) / lookupCount, 3);
const retainedHeapMb = afterIndex;
const budgets = {
  parseAllMs: { budget: BUDGET.parseAllMs, measured: parseAllMs, within: parseAllMs <= BUDGET.parseAllMs },
  lookupIndexMs: { budget: BUDGET.lookupIndexMs, measured: builtIndex.ms, within: builtIndex.ms <= BUDGET.lookupIndexMs },
  lookupAvgUs: { budget: BUDGET.lookupAvgUs, measured: lookupAvgUs, within: lookupAvgUs <= BUDGET.lookupAvgUs },
  retainedHeapMb: { budget: BUDGET.retainedHeapMb, measured: retainedHeapMb, within: retainedHeapMb <= BUDGET.retainedHeapMb },
};

const payload = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  readOnly: true,
  environment: {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    cpus: navigator.hardwareConcurrency ?? null,
    exposeGc: typeof global.gc === 'function',
  },
  method: 'Runtime wordLookup.ts bundled with esbuild; shards read from public/datasets/vocab. Advisory budgets, never a failing gate.',
  totals: {
    packId: index.value?.id ?? null,
    packVersion: index.value?.version ?? null,
    shards: LEVELS.length,
    words: allWords.length,
    c2Words: c2Words.length,
    c2SharePct: round((c2Words.length / Math.max(1, allWords.length)) * 100, 1),
    bytes: totalBytes,
    heapBeforeShardsMb: beforeShards,
    heapAfterShardsMb: afterShards,
    parseAllMs,
  },
  shards: shards.map(({ wordsRef, ...s }) => s),
  lookup: {
    indexEntries: indexMap.size,
    indexBuildMs: builtIndex.ms,
    indexHeapDeltaMb: round(afterIndex - beforeIndex),
    c2IndexBuildMs: c2Index.ms,
    c2IndexEntries: c2Index.value.size,
    c2IndexHeapDeltaMb: round(c2AfterIndex - beforeC2Index),
    queries: lookupCount,
    resolved,
    resolveRatePct: round((resolved / lookupCount) * 100, 1),
    totalMs: lookupTotalMs,
    avgUs: lookupAvgUs,
  },
  tokenize: { runs: tokenizeRuns, tokensPerRun: round(tokenCount / tokenizeRuns, 1), totalMs: tokenizeMs, avgMs: round(tokenizeMs / tokenizeRuns, 3) },
  budgets,
};

const md = [];
const line = (s = '') => md.push(s);
line('# Lingua — Vocab yükleme / bellek / arama benchmark');
line();
line(`> Oluşturulma: ${payload.generatedAt}`);
line('> Salt okunur ölçüm: veri dosyaları ve CEFR etiketleri değiştirilmez.');
line('> Çalıştır: `node --expose-gc scripts/benchmark_vocab_load.mjs` (veya `npm run bench:vocab`).');
line();
line('## 1. Ortam ve toplam');
line();
line(`- Node ${payload.environment.node} · ${payload.environment.platform}/${payload.environment.arch} · GC: ${payload.environment.exposeGc ? 'açık' : 'kapalı (heap deltaları yaklaşık)'}`);
line(`- Paket: ${payload.totals.packId} v${payload.totals.packVersion}; ${payload.totals.shards} shard, ${payload.totals.words.toLocaleString()} kelime, ${(payload.totals.bytes / 1024 / 1024).toFixed(2)} MiB JSON.`);
line(`- C2: ${payload.totals.c2Words.toLocaleString()} kelime (${payload.totals.c2SharePct}%). Bu oran mevcut etiketlerden gelir; otomatik yeniden etiketleme yapılmaz.`);
line(`- Tüm shard parse: **${payload.totals.parseAllMs} ms**; shard sonrası heap: **${payload.totals.heapAfterShardsMb} MB** (başlangıç ${payload.totals.heapBeforeShardsMb} MB).`);
line();
line('## 2. Seviye bazında yük');
line();
line('| Seviye | Kelime | Boyut (KiB) | Parse (ms) | Heap artışı (MB) |');
line('|---|---:|---:|---:|---:|');
for (const s of payload.shards) line(`| ${s.level} | ${s.words} | ${(s.bytes / 1024).toFixed(0)} | ${s.parseMs} | ${s.heapDeltaMb} |`);
line();
line('## 3. Arama indeksi ve lookup');
line();
line(`- Tüm veri: ${payload.lookup.indexEntries.toLocaleString()} yüzey formu, **${payload.lookup.indexBuildMs} ms**, heap +${payload.lookup.indexHeapDeltaMb} MB.`);
line(`- Yalnız C2: ${payload.lookup.c2IndexEntries.toLocaleString()} form, ${payload.lookup.c2IndexBuildMs} ms, heap +${payload.lookup.c2IndexHeapDeltaMb} MB.`);
line(`- ${payload.lookup.queries.toLocaleString()} lookup: **${payload.lookup.totalMs} ms**, ort. **${payload.lookup.avgUs} µs** (çözülen ${payload.lookup.resolveRatePct}%).`);
line(`- Tap-to-translate tokenizasyonu: ${payload.tokenize.runs} × ${payload.tokenize.tokensPerRun} token, ort. ${payload.tokenize.avgMs} ms/çalıştırma.`);
line();
line('## 4. Bütçe (referans, gate değil)');
line();
line('| Ölçüm | Bütçe | Ölçülen | Durum |');
line('|---|---:|---:|---|');
for (const [key, b] of Object.entries(budgets)) line(`| ${key} | ${b.budget} | ${b.measured} | ${b.within ? '✅' : '⚠️'} |`);
line();
line('## 5. Yorum');
line();
line('- C2 yoğunluğu yüksekse parçalı yükleme (önce A1–B2, sonra C1/C2) tek olası iyileştirmedir; mevcut etiketler değiştirilmez.');
line('- Lookup maliyeti düşükse parçalı yükleme gerekmez; ölçümü gerçek cihazda tekrarla.');
line('- Budgets desktop/Node içindir; mobil karar için gerçek cihaz farm ölçümü ile birlikte değerlendir.');

writeFileSync(join(dataDir, 'performance-report.json'), `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
writeFileSync(join(dataDir, 'performance-report.md'), `${md.join('\n')}\n`, 'utf8');

console.log('[benchmark_vocab_load] Özet');
console.log(`  Kelime            : ${payload.totals.words} (C2 ${payload.totals.c2Words})`);
console.log(`  Parse             : ${payload.totals.parseAllMs} ms / ${(payload.totals.bytes / 1024 / 1024).toFixed(2)} MiB`);
console.log(`  Lookup index      : ${payload.lookup.indexEntries} form / ${payload.lookup.indexBuildMs} ms`);
console.log(`  Lookup            : ${payload.lookup.avgUs} µs ort.`);
console.log('  Rapor             : data/performance-report.md');
