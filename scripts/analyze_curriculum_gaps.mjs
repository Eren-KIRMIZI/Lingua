#!/usr/bin/env node
/**
 * Lingua Curriculum Alignment Analyzer v1
 * Mevcut vocab havuzunu CEFR omurgasıyla (kelime + tür + seviye) karşılaştırır;
 * boşlukları, seviye uyuşmazlıklarını ve yazarlık kuyruğunu raporlar.
 *
 * KURAL: Bu betik hiçbir kaynak veriyi/seviye etiketini değiştirmez; salt okunur analiz yapar.
 *
 * Usage:
 *   node scripts/analyze_curriculum_gaps.mjs
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = join(root, 'data');
const REPORT_PATH = join(DATA_DIR, 'curriculum-alignment-report.md');
const JSON_PATH = join(DATA_DIR, 'curriculum-alignment.json');

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const VALID_POS = new Set([
  'noun', 'verb', 'adjective', 'adverb', 'preposition',
  'pronoun', 'conjunction', 'determiner', 'interjection',
  'phrasal', 'phrase', 'other',
]);
const POS_ALIASES = new Map([
  ['n', 'noun'], ['n.', 'noun'], ['v', 'verb'], ['v.', 'verb'], ['vb', 'verb'],
  ['adj', 'adjective'], ['adj.', 'adjective'], ['adv', 'adverb'], ['adv.', 'adverb'],
  ['prep', 'preposition'], ['prep.', 'preposition'], ['pron', 'pronoun'],
  ['conj', 'conjunction'], ['det', 'determiner'], ['int', 'interjection'],
  ['phr', 'phrase'], ['phrasal verb', 'phrasal'],
]);

const DETAIL_LIMIT = 40;
const MISMATCH_LIMIT = 60;
const MACHINE_LIMIT = 500;

// ── Yardımcılar ──────────────────────────────────────────────────────────────

function readRequired(relPath) {
  const full = join(root, relPath);
  if (!existsSync(full)) {
    throw new Error(`Eksik zorunlu dosya: ${relPath}`);
  }
  try {
    return readFileSync(full, 'utf8');
  } catch (err) {
    throw new Error(`Okunamayan zorunlu dosya: ${relPath} (${err.message})`);
  }
}

function readRequiredJson(relPath) {
  const text = readRequired(relPath);
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new Error(`Geçersiz JSON: ${relPath} (${err.message})`);
  }
}

function emptyLevelCounts() {
  return Object.fromEntries(LEVELS.map((level) => [level, 0]));
}

function normLevel(value) {
  const level = String(value ?? '').trim().toUpperCase();
  return level || '?';
}

function normHeadword(value) {
  return String(value ?? '').trim().toLowerCase();
}

function normPos(value) {
  const raw = String(value ?? '').trim().toLowerCase();
  if (!raw) return { pos: '', valid: false };
  const pos = POS_ALIASES.get(raw) ?? raw;
  return { pos, valid: VALID_POS.has(pos) };
}

function pairKey(headword, pos) {
  return `${headword}|${pos}`;
}

function displayPos(value) {
  const raw = String(value ?? '').trim();
  return raw || '(boş)';
}

function unique(list) {
  return [...new Set(list)];
}

function countBy(items, selector) {
  const result = {};
  for (const item of items) {
    const key = selector(item);
    result[key] = (result[key] ?? 0) + 1;
  }
  return result;
}

function listItems(lines, items, limit, formatter) {
  for (const item of items.slice(0, limit)) lines.push(`- ${formatter(item)}`);
  if (items.length > limit) {
    lines.push(`- _(…) ${items.length - limit} kayıt daha; liste ${limit} öğeyle sınırlı._`);
  }
}

// ── Girdiler ─────────────────────────────────────────────────────────────────

const vocabShards = [];
const grammarShards = [];
const speakingShards = [];
const writingShards = [];
const listeningShards = [];
let backboneRaw;
let missingRaw;
let attributionText;

try {
  for (const level of LEVELS) {
    const key = level.toLowerCase();
    vocabShards.push({ level, data: readRequiredJson(`public/datasets/vocab/${key}.json`) });
    grammarShards.push({ level, data: readRequiredJson(`public/datasets/grammar/${key}.json`) });
    speakingShards.push({ level, data: readRequiredJson(`public/datasets/speaking/${key}.json`) });
    writingShards.push({ level, data: readRequiredJson(`public/datasets/writing/${key}.json`) });
    listeningShards.push({ level, data: readRequiredJson(`public/datasets/listening/${key}.json`) });
  }
  backboneRaw = readRequiredJson('data/reference/cefr-backbone-v1.json');
  missingRaw = readRequiredJson('data/reference/missing-by-level.json');
  attributionText = readRequired('docs/CURRICULUM_ATTRIBUTION.md');
} catch (err) {
  console.error(`[analyze_curriculum_gaps] ${err.message}`);
  process.exit(1);
}

function extractBackboneRows(raw) {
  if (Array.isArray(raw)) return raw.filter((row) => row && typeof row === 'object');
  for (const key of ['entries', 'data', 'rows', 'words']) {
    if (Array.isArray(raw?.[key])) return raw[key].filter((row) => row && typeof row === 'object');
  }
  throw new Error('cefr-backbone-v1.json içinde kayıt dizisi (entries) bulunamadı');
}

function extractMissingRows(raw) {
  const rows = [];
  if (Array.isArray(raw)) {
    for (const row of raw) {
      if (row && typeof row === 'object') {
        rows.push({ headword: row.headword, pos: row.pos, level: normLevel(row.level) });
      }
    }
  } else if (raw && typeof raw === 'object') {
    // Kaynak pakette seviye anahtarlı sözlük: { A1: [{headword,pos}, ...], ... }
    for (const [level, levelRows] of Object.entries(raw)) {
      if (!Array.isArray(levelRows)) continue;
      for (const row of levelRows) {
        if (row && typeof row === 'object') {
          rows.push({ headword: row.headword, pos: row.pos, level: normLevel(level) });
        }
      }
    }
  }
  return rows;
}

const backboneRows = extractBackboneRows(backboneRaw);
const missingRows = extractMissingRows(missingRaw);

// ── Mevcut vocab havuzu ─────────────────────────────────────────────────────

const currentWords = [];
const currentVocabByLevel = emptyLevelCounts();

for (const shard of vocabShards) {
  const words = Array.isArray(shard.data?.words) ? shard.data.words : [];
  currentVocabByLevel[shard.level] += words.length;
  for (const word of words) {
    if (!word || typeof word !== 'object') continue;
    currentWords.push({
      headword: word.word,
      pos: word.partOfSpeech,
      level: normLevel(word.level ?? shard.level),
      raw: word,
    });
  }
}

const grammarLessonsByLevel = emptyLevelCounts();
const speakingLessonsByLevel = emptyLevelCounts();
const writingTasksByLevel = emptyLevelCounts();
const listeningItemsByLevel = emptyLevelCounts();
const grammarStatuses = {};
const speakingStatuses = {};

for (const shard of grammarShards) {
  const lessons = Array.isArray(shard.data?.lessons) ? shard.data.lessons : [];
  grammarLessonsByLevel[shard.level] += lessons.length;
  for (const lesson of lessons) {
    const status = String(lesson?.status ?? '(yok)');
    grammarStatuses[status] = (grammarStatuses[status] ?? 0) + 1;
  }
}
for (const shard of speakingShards) {
  const lessons = Array.isArray(shard.data?.lessons) ? shard.data.lessons : [];
  speakingLessonsByLevel[shard.level] += lessons.length;
  for (const lesson of lessons) {
    const status = String(lesson?.status ?? '(yok)');
    speakingStatuses[status] = (speakingStatuses[status] ?? 0) + 1;
  }
}
for (const shard of writingShards) {
  writingTasksByLevel[shard.level] += Array.isArray(shard.data?.tasks) ? shard.data.tasks.length : 0;
}
for (const shard of listeningShards) {
  listeningItemsByLevel[shard.level] += Array.isArray(shard.data?.items) ? shard.data.items.length : 0;
}

// ── Omurga: geçerli kayıtlar, yinelenen çiftler, bozuk POS ──────────────────

const currentMap = new Map(); // headword|pos -> [{headword, pos, level, raw}]
for (const entry of currentWords) {
  const headword = normHeadword(entry.headword);
  const pos = normPos(entry.pos);
  if (!headword || !pos.valid) continue;
  const key = pairKey(headword, pos.pos);
  if (!currentMap.has(key)) currentMap.set(key, []);
  currentMap.get(key).push({ headword, pos: pos.pos, level: entry.level, raw: entry.raw });
}

const backboneMap = new Map(); // headword|pos -> [{headword, pos, level, source, row}]
const malformedPosRows = [];
const backboneByLevel = emptyLevelCounts();
const backboneBySource = {};

for (const row of backboneRows) {
  const headword = normHeadword(row.headword);
  const level = normLevel(row.level);
  const source = String(row.source ?? '(yok)');
  const pos = normPos(row.pos);

  if (LEVELS.includes(level)) backboneByLevel[level] += 1;
  backboneBySource[source] = (backboneBySource[source] ?? 0) + 1;

  if (!headword || !pos.valid) {
    malformedPosRows.push({
      headword: headword || '(boş)',
      pos: displayPos(row.pos),
      level,
      source,
      reason: !headword ? 'headword boş' : pos.pos ? `geçersiz POS: ${displayPos(row.pos)}` : 'POS boş',
    });
    continue;
  }
  const key = pairKey(headword, pos.pos);
  if (!backboneMap.has(key)) backboneMap.set(key, []);
  backboneMap.get(key).push({ headword, pos: pos.pos, level, source, row });
}

const duplicateBackbonePairs = [];
for (const [key, entries] of backboneMap) {
  if (entries.length < 2) continue;
  duplicateBackbonePairs.push({
    headword: entries[0].headword,
    pos: entries[0].pos,
    occurrences: entries.length,
    extraRows: entries.length - 1,
    levels: unique(entries.map((entry) => entry.level)),
    sources: unique(entries.map((entry) => entry.source)),
    key,
  });
}

// ── Karşılaştırma ───────────────────────────────────────────────────────────

const currentNotInBackbone = [];
const backboneNotInCurrent = [];
const levelMismatchMap = new Map();

for (const [key, currentEntries] of currentMap) {
  const backboneEntries = backboneMap.get(key);
  if (!backboneEntries) {
    currentNotInBackbone.push({
      headword: currentEntries[0].headword,
      pos: currentEntries[0].pos,
      level: currentEntries[0].level,
      entries: currentEntries.length,
      levels: unique(currentEntries.map((entry) => entry.level)),
      key,
    });
    continue;
  }
  for (const currentEntry of currentEntries) {
    for (const backboneEntry of backboneEntries) {
      if (currentEntry.level === backboneEntry.level) continue;
      const signature = pairKey(key, `${currentEntry.level}/${backboneEntry.level}/${backboneEntry.source}`);
      if (!levelMismatchMap.has(signature)) {
        levelMismatchMap.set(signature, {
          headword: currentEntry.headword,
          pos: currentEntry.pos,
          currentLevel: currentEntry.level,
          backboneLevel: backboneEntry.level,
          source: backboneEntry.source,
          occurrences: 0,
          key,
        });
      }
      levelMismatchMap.get(signature).occurrences += 1;
    }
  }
}

for (const [key, backboneEntries] of backboneMap) {
  if (currentMap.has(key)) continue;
  for (const entry of backboneEntries) {
    backboneNotInCurrent.push({
      headword: entry.headword,
      pos: entry.pos,
      level: entry.level,
      source: entry.source,
      key,
    });
  }
}

const levelMismatches = [...levelMismatchMap.values()].sort((a, b) =>
  a.headword.localeCompare(b.headword) || a.pos.localeCompare(b.pos));

const qualitySignals = [];
for (const word of currentWords) {
  const headword = normHeadword(word.headword);
  const pos = normPos(word.pos);
  if (!headword || !pos.valid) continue;
  const signals = [];
  const examples = Array.isArray(word.raw.examples) ? word.raw.examples.length : 0;
  if (examples < 2) signals.push(`örnek sayısı ${examples} (< 2)`);
  if (!String(word.raw.phonetic ?? '').trim()) signals.push('IPA yok');
  if (!Array.isArray(word.raw.meanings) || word.raw.meanings.length === 0) signals.push('anlam yok');
  if (signals.length) {
    qualitySignals.push({ headword, pos: pos.pos, level: word.level, signals });
  }
}

const missingByLevelCounts = emptyLevelCounts();
const stillMissingByLevel = emptyLevelCounts();
let missingReferenceTotal = 0;
let stillMissingTotal = 0;
for (const row of missingRows) {
  const level = LEVELS.includes(row.level) ? row.level : '?';
  if (level !== '?') missingByLevelCounts[level] += 1;
  missingReferenceTotal += 1;
  const pos = normPos(row.pos);
  const key = pairKey(normHeadword(row.headword), pos.pos);
  if (!currentMap.has(key)) {
    stillMissingTotal += 1;
    if (level !== '?') stillMissingByLevel[level] += 1;
  }
}

// ── Öncelikli yazarlık kuyruğu ──────────────────────────────────────────────

const PRIORITIES = [
  { id: 'P0', title: 'A1/A2 seviye uyuşmazlığı (acil inceleme)' },
  { id: 'P1', title: 'Omurgadaki A1/A2 başlıkları mevcut vocab’da yok' },
  { id: 'P2', title: 'Mevcut kelimelerde kalite sinyali' },
  { id: 'P3', title: 'Omurgadaki B1/B2 başlıkları mevcut vocab’da yok' },
  { id: 'P4', title: 'Omurgadaki C1/C2 başlıkları (referans / ileri seviye)' },
];

const queue = [];
const seenQueueItems = new Set();

function enqueue(priority, item, reason) {
  const identity = `${priority}|${JSON.stringify(item)}`;
  if (seenQueueItems.has(identity)) return;
  seenQueueItems.add(identity);
  queue.push({ priority, reason, ...item });
}

for (const mismatch of levelMismatches) {
  if (!['A1', 'A2'].includes(mismatch.currentLevel) && !['A1', 'A2'].includes(mismatch.backboneLevel)) continue;
  enqueue('P0', {
    kind: 'level-mismatch',
    headword: mismatch.headword,
    pos: mismatch.pos,
    currentLevel: mismatch.currentLevel,
    backboneLevel: mismatch.backboneLevel,
    source: mismatch.source,
  }, `A1/A2 seviye uyuşmazlığı: mevcut ${mismatch.currentLevel}, omurga ${mismatch.backboneLevel} (${mismatch.source}). Seviye otomatik değiştirilmez; manuel inceleme gerekir.`);
}

for (const row of backboneNotInCurrent) {
  if (['A1', 'A2'].includes(row.level)) {
    enqueue('P1', { kind: 'missing-headword', headword: row.headword, pos: row.pos, level: row.level, source: row.source },
      `Omurgada ${row.level} / ${row.source}, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.`);
  } else if (['B1', 'B2'].includes(row.level)) {
    enqueue('P3', { kind: 'missing-headword', headword: row.headword, pos: row.pos, level: row.level, source: row.source },
      `Omurgada ${row.level} / ${row.source}, mevcut vocab’da yok: B1/B2 genişletme adayı.`);
  } else if (['C1', 'C2'].includes(row.level)) {
    enqueue('P4', { kind: 'missing-headword', headword: row.headword, pos: row.pos, level: row.level, source: row.source },
      `Omurgada ${row.level} / ${row.source}, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.`);
  }
}

for (const signal of qualitySignals) {
  enqueue('P2', { kind: 'quality', headword: signal.headword, pos: signal.pos, level: signal.level },
    `Kalite sinyali: ${signal.signals.join('; ')}. İçerik tamamlanır, seviye korunur.`);
}

for (const priority of PRIORITIES) {
  const items = queue.filter((item) => item.priority === priority.id);
  items.sort((a, b) =>
    LEVELS.indexOf(a.level ?? a.currentLevel ?? '?') - LEVELS.indexOf(b.level ?? b.currentLevel ?? '?') ||
    a.headword.localeCompare(b.headword) || a.pos.localeCompare(b.pos));
  // queue dizisini öncelik + seviye + başlığa göre yeniden sırala
  let index = 0;
  for (let i = 0; i < queue.length; i += 1) {
    if (queue[i].priority === priority.id) queue[i] = items[index++];
  }
}

const queueCounts = Object.fromEntries(PRIORITIES.map((p) => [p.id, queue.filter((item) => item.priority === p.id).length]));

// ── Atıf bilgisi ────────────────────────────────────────────────────────────

const attributionLines = attributionText.split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => /^[-*]\s+/.test(line) || /^Not:/i.test(line));
// The backbone is an internal QA reference only. It is not shipped with the
// app and carries no attribution duty for the distributed dataset.
const qaReferenceScope = 'dahili QA referansı (uygulamaya paketlenmez)';

// ── Sayılar ─────────────────────────────────────────────────────────────────

const currentVocabTotal = Object.values(currentVocabByLevel).reduce((a, b) => a + b, 0);
const backboneTotal = Object.values(backboneByLevel).reduce((a, b) => a + b, 0);
const overlapCurrentWords = [...currentMap.values()]
  .filter((entries) => backboneMap.has(pairKey(entries[0].headword, entries[0].pos)))
  .reduce((sum, entries) => sum + entries.length, 0);
const overlapBackboneRows = [...backboneMap.values()]
  .filter((entries) => currentMap.has(pairKey(entries[0].headword, entries[0].pos)))
  .reduce((sum, entries) => sum + entries.length, 0);
const duplicateExtraRows = duplicateBackbonePairs.reduce((sum, pair) => sum + pair.extraRows, 0);
const duplicateRowsInvolved = duplicateBackbonePairs.reduce((sum, pair) => sum + pair.occurrences, 0);
const mismatchCombinations = [...levelMismatchMap.values()].reduce((sum, item) => sum + item.occurrences, 0);

const counts = {
  currentVocabByLevel,
  currentVocabTotal,
  grammarLessonsByLevel,
  speakingLessonsByLevel,
  writingTasksByLevel,
  listeningItemsByLevel,
  backboneByLevel,
  backboneBySource,
  backboneTotal,
  exactOverlap: {
    uniqueHeadwordPosPairs: [...currentMap.keys()].filter((key) => backboneMap.has(key)).length,
    currentWords: overlapCurrentWords,
    backboneRows: overlapBackboneRows,
  },
  currentVocabNotInBackbone: {
    entries: currentNotInBackbone.reduce((sum, item) => sum + item.entries, 0),
    uniqueHeadwordPosPairs: currentNotInBackbone.length,
  },
  backboneNotInCurrent: {
    rows: backboneNotInCurrent.length,
    uniqueHeadwordPosPairs: new Set(backboneNotInCurrent.map((item) => item.key)).size,
    byLevel: Object.fromEntries(LEVELS.map((level) => [level, backboneNotInCurrent.filter((item) => item.level === level).length])),
  },
  levelMismatches: {
    combinations: mismatchCombinations,
    distinctSignatures: levelMismatches.length,
    affectedHeadwordPosPairs: new Set(levelMismatches.map((item) => item.key)).size,
  },
  duplicateBackbonePairs: {
    pairs: duplicateBackbonePairs.length,
    rowsInvolved: duplicateRowsInvolved,
    extraRows: duplicateExtraRows,
  },
  malformedPosRows: malformedPosRows.length,
  qualitySignalWords: qualitySignals.length,
  missingByLevelReference: {
    total: missingReferenceTotal,
    byLevel: missingByLevelCounts,
    stillMissingTotal,
    stillMissingByLevel,
  },
  queueByPriority: queueCounts,
};

// ── Markdown raporu ─────────────────────────────────────────────────────────

const md = [];
const line = (text = '') => md.push(text);

line('# Lingua Müfredat Hizalaması Raporu');
line();
line(`> Oluşturulma: ${new Date().toISOString()}`);
line('> Kaynak dosyalar **değiştirilmedi**; bu rapor salt okunur karşılaştırmadır. Seviye etiketlerinde otomatik düzeltme yapılmaz.');
line('> Üretim: `node scripts/analyze_curriculum_gaps.mjs` → `data/curriculum-alignment-report.md` + `data/curriculum-alignment.json`');
line();

line('## 1. Kaynak ve yöntem');
line();
line(`- Omurga: \`data/reference/cefr-backbone-v1.json\` (${backboneTotal} satır; \`entries\` dizisi).`);
line(`- Eksik listesi referansı: \`data/reference/missing-by-level.json\` (${missingReferenceTotal} kayıt; seviye anahtarlı sözlük).`);
line(`- Mevcut içerik: \`public/datasets/vocab/{a1..c2}.json\` (${currentVocabTotal} kelime).`);
line(`- Kapsam sayımları: \`public/datasets/grammar/{a1..c2}.json\` ve \`public/datasets/speaking/{a1..c2}.json\` (ders sayıları).`);
line('- Eşleştirme anahtarı: **küçük harfe çevrilmiş ve trim edilmiş başlık + normalize edilmiş POS** (`headword|pos`).');
line('- POS normalizasyonu: küçük harf/trim, yaygın kısaltmalar (`n`, `v`, `adj`, `adv`, `prep`, `phrasal verb`, …) standart etikete çevrilir; bilinmeyen/boş değer eşleştirmeye sokulmaz, "bozuk POS" olarak raporlanır.');
line('- Yinelenen omurga kayıtları aynı anahtarda tutulur; tüm karşılaştırmalar bu yinelenen satırları da sayar, listelerde tekrar eden kayıtlar görünür.');
line('- Yazarlık kuyruğunda özdeş yinelenen omurga satırları tek öğe olarak gösterilir; kuyruk sayımları bu tekilleştirmeyi esas alır.');
line('### Seviye denetimi notu');
line();
line('Seviye karşılaştırması yalnızca dahili bir QA referansı üzerinden yapılır; bu dosya uygulamaya paketlenmez ve dağıtılan veri setinin parçası değildir.');
line('Dağıtılan tanım, örnek cümle ve collocation metinlerinin tamamı Lingua özgün yazımıdır; atıf veya lisans yükümlülüğü yoktur.');
line();

line('## 2. Mevcut kapsam');
line();
line('| Seviye | Vocab kelime | Grammar ders | Speaking ders | Writing görev | Listening metin | Omurga satır | Eksik listesi (referans) | Referanstan hâlâ eksik |');
line('|---|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const level of LEVELS) {
  line(`| ${level} | ${currentVocabByLevel[level]} | ${grammarLessonsByLevel[level]} | ${speakingLessonsByLevel[level]} | ${writingTasksByLevel[level]} | ${listeningItemsByLevel[level]} | ${backboneByLevel[level]} | ${missingByLevelCounts[level]} | ${stillMissingByLevel[level]} |`);
}
line(`| **Toplam** | **${currentVocabTotal}** | **${Object.values(grammarLessonsByLevel).reduce((a, b) => a + b, 0)}** | **${Object.values(speakingLessonsByLevel).reduce((a, b) => a + b, 0)}** | **${Object.values(writingTasksByLevel).reduce((a, b) => a + b, 0)}** | **${Object.values(listeningItemsByLevel).reduce((a, b) => a + b, 0)}** | **${backboneTotal}** | **${missingReferenceTotal}** | **${stillMissingTotal}** |`);
line();
line(`Grammar \`status\` dağılımı: ${JSON.stringify(grammarStatuses)}; speaking \`status\` dağılımı: ${JSON.stringify(speakingStatuses)}.`);
line('Kaynak pakette tüm dersler `status: \"todo\"` iskeleti olarak gelir; yukarıdaki sayımlar `public/datasets` içinde yayınlanmış dersleri esas alır.');
line();
line('Omurga kaynak dağılımı:');
line();
line('| Kaynak | Satır |');
line('|---|---:|');
for (const [source, count] of Object.entries(backboneBySource).sort((a, b) => b[1] - a[1])) {
  line(`| \`${source}\` | ${count} |`);
}
line();

line('## 3. Tam eşleşme ve farklar');
line();
line(`- Tam eşleşen benzersiz \`başlık|POS\` çifti: **${counts.exactOverlap.uniqueHeadwordPosPairs}** (mevcut kelime ${counts.exactOverlap.currentWords}, omurga satır ${counts.exactOverlap.backboneRows}).`);
line(`- Mevcut vocab içinde omurgada olmayan: **${counts.currentVocabNotInBackbone.entries} kelime / ${counts.currentVocabNotInBackbone.uniqueHeadwordPosPairs} benzersiz çift**.`);
line(`- Omurgada olup mevcut vocab’da olmayan: **${counts.backboneNotInCurrent.rows} satır / ${counts.backboneNotInCurrent.uniqueHeadwordPosPairs} benzersiz çift**.`);
line(`- Seviye uyuşmazlığı: **${counts.levelMismatches.combinations} kombinasyon / ${counts.levelMismatches.distinctSignatures} farklı imza / ${counts.levelMismatches.affectedHeadwordPosPairs} çift**. Hiçbiri için seviye değiştirilmedi.`);
line();

line('### 3.1 Mevcut vocab’da olup omurgada bulunmayanlar');
line();
line(`Toplam ${currentNotInBackbone.length} benzersiz çift; ilk ${DETAIL_LIMIT} öğe:`);
line();
listItems(md, currentNotInBackbone, DETAIL_LIMIT,
  (item) => `\`${item.headword}\` (${item.pos}, ${item.level}) — ${item.entries} kayıt`);
line();

line('### 3.2 Omurgada olup mevcut vocab’da bulunmayanlar');
line();
line('Seviye bazında satır sayıları (listeler en fazla 40 öğe; sayılar tamdır):');
line();
line('| Seviye | Omurga satır | Benzersiz çift |');
line('|---|---:|---:|');
for (const level of LEVELS) {
  const rows = backboneNotInCurrent.filter((item) => item.level === level);
  line(`| ${level} | ${rows.length} | ${new Set(rows.map((item) => item.key)).size} |`);
}
line();
for (const level of LEVELS) {
  const rows = backboneNotInCurrent.filter((item) => item.level === level);
  line(`#### ${level} (${rows.length} satır)`);
  line();
  listItems(md, rows, DETAIL_LIMIT, (item) => `\`${item.headword}\` (${item.pos}) — ${item.source}`);
  line();
}

line('### 3.3 Seviye uyuşmazlıkları (otomatik değişiklik yok)');
line();
line(`Toplam ${levelMismatches.length} farklı imza; ilk ${MISMATCH_LIMIT} öğe gösteriliyor.`);
line();
line('| Mevcut kelime | POS | Mevcut seviye | Omurga seviyesi | Kaynak | Tekrar |');
line('|---|---|---|---|---|---:|');
for (const item of levelMismatches.slice(0, MISMATCH_LIMIT)) {
  line(`| \`${item.headword}\` | ${item.pos} | ${item.currentLevel} | ${item.backboneLevel} | ${item.source} | ${item.occurrences} |`);
}
if (levelMismatches.length > MISMATCH_LIMIT) {
  line();
  line(`_(…) ${levelMismatches.length - MISMATCH_LIMIT} imza daha; liste ${MISMATCH_LIMIT} öğeyle sınırlı._`);
}
line();

line('## 4. Omurga veri kalitesi');
line();
line(`- Yinelenen \`başlık|POS\` çifti: **${duplicateBackbonePairs.length}** (${duplicateRowsInvolved} satır; ${duplicateExtraRows} fazla satır).`);
line(`- Bozuk/geçersiz POS satırı: **${malformedPosRows.length}**.`);
line();
line('### 4.1 Yinelenen çiftler (ilk 40)');
line();
listItems(md, duplicateBackbonePairs, DETAIL_LIMIT,
  (item) => `\`${item.headword}\` (${item.pos}) — ${item.occurrences} kayıt, seviyeler ${item.levels.join('/')}, kaynaklar ${item.sources.join('/')}`);
line();
line('### 4.2 Bozuk POS satırları');
line();
if (malformedPosRows.length === 0) {
  line('- Yok.');
} else {
  listItems(md, malformedPosRows, malformedPosRows.length,
    (item) => `\`${item.headword}\` — POS: ${item.pos}, seviye: ${item.level}, kaynak: ${item.source} (${item.reason})`);
}
line();

line('## 5. Kalite sinyalleri');
line();
line(`Örnek sayısı < 2, IPA yok veya anlam yok sinyali taşıyan mevcut kelime: **${qualitySignals.length}**. İlk ${DETAIL_LIMIT} öğe:`);
line();
listItems(md, qualitySignals, DETAIL_LIMIT,
  (item) => `\`${item.headword}\` (${item.pos}, ${item.level}) — ${item.signals.join('; ')}`);
line();

line('## 6. Öncelikli yazarlık kuyruğu');
line();
line('Kuyruk yalnızca öneridir; hiçbir seviye otomatik değiştirilmez. Sıralama: P0 → P4.');
line();
line('| Öncelik | Gerekçe | Öğe sayısı |');
line('|---|---|---:|');
for (const priority of PRIORITIES) {
  line(`| ${priority.id} | ${priority.title} | ${queueCounts[priority.id]} |`);
}
line();
for (const priority of PRIORITIES) {
  const items = queue.filter((item) => item.priority === priority.id);
  line(`### ${priority.id} — ${priority.title} (${items.length})`);
  line();
  listItems(md, items, DETAIL_LIMIT, (item) => {
    const target = item.kind === 'level-mismatch'
      ? `\`${item.headword}\` (${item.pos}): ${item.currentLevel} ↔ ${item.backboneLevel} / ${item.source}`
      : `\`${item.headword}\` (${item.pos}${item.level ? `, ${item.level}` : ''}${item.source ? `, ${item.source}` : ''})`;
    return `${target} — ${item.reason}`;
  });
  line();
}

line('## 7. Makine çıktısı');
line();
line(`\`data/curriculum-alignment.json\`: sayımlar, karşılaştırma dizileri (her biri en fazla ${MACHINE_LIMIT} öğe) ve gerekçeli kuyruk öğeleri (öncelik başına en fazla ${MACHINE_LIMIT} öğe). Liste sınırları sayımları etkilemez.`);
line();

// ── Makine çıktısı ──────────────────────────────────────────────────────────

const slice = (items) => items.slice(0, MACHINE_LIMIT).map(({ key, ...item }) => item);
const payload = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  method: {
    key: 'lowercase(trim(headword)) + normalized POS',
    posAliases: Object.fromEntries(POS_ALIASES),
    validPos: [...VALID_POS],
    listLimits: { markdownDetails: DETAIL_LIMIT, markdownMismatches: MISMATCH_LIMIT, machineArrays: MACHINE_LIMIT },
    note: 'Read-only analysis; no levels or dataset entries were modified. Identical duplicate backbone rows are collapsed into one queue item.',
  },
  attribution: {
    source: 'docs/CURRICULUM_ATTRIBUTION.md',
    qaReferenceScope,
    lines: attributionLines,
    qaReferenceNote: 'Level comparison uses an internal QA reference only; it is not shipped with the app and carries no attribution duty.',
  },
  coverage: {
    grammarLessonsByLevel,
    speakingLessonsByLevel,
    writingTasksByLevel,
    listeningItemsByLevel,
    grammarStatuses,
    speakingStatuses,
  },
  counts,
  mismatches: {
    currentVocabNotInBackbone: slice(currentNotInBackbone),
    backboneNotInCurrent: slice(backboneNotInCurrent),
    levelMismatches: slice(levelMismatches),
    duplicateBackbonePairs: slice(duplicateBackbonePairs),
    malformedPosRows: slice(malformedPosRows),
    qualitySignals: slice(qualitySignals),
  },
  queue: PRIORITIES.flatMap((p) => queue.filter((item) => item.priority === p.id).slice(0, MACHINE_LIMIT)),
};

mkdirSync(DATA_DIR, { recursive: true });
writeFileSync(REPORT_PATH, `${md.join('\n')}\n`, 'utf8');
writeFileSync(JSON_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

console.log('[analyze_curriculum_gaps] Özet');
console.log(`  Omurga              : ${backboneTotal} satır (${Object.entries(backboneBySource).map(([s, n]) => `${s} ${n}`).join(', ')})`);
console.log(`  Mevcut vocab        : ${currentVocabTotal} kelime (${LEVELS.map((l) => `${l} ${currentVocabByLevel[l]}`).join(', ')})`);
console.log(`  Tam eşleşme         : ${counts.exactOverlap.uniqueHeadwordPosPairs} başlık|POS çifti`);
console.log(`  Omurgada yok        : ${counts.currentVocabNotInBackbone.entries} mevcut kelime (${counts.currentVocabNotInBackbone.uniqueHeadwordPosPairs} çift)`);
console.log(`  Mevcutta yok        : ${counts.backboneNotInCurrent.rows} omurga satırı (${counts.backboneNotInCurrent.uniqueHeadwordPosPairs} çift)`);
console.log(`  Seviye uyuşmazlığı  : ${counts.levelMismatches.combinations} kombinasyon (${counts.levelMismatches.distinctSignatures} imza)`);
console.log(`  Yinelenen çift      : ${duplicateBackbonePairs.length}; bozuk POS: ${malformedPosRows.length}; kalite sinyali: ${qualitySignals.length}`);
console.log(`  Kuyruk              : ${PRIORITIES.map((p) => `${p.id} ${queueCounts[p.id]}`).join(', ')}`);
console.log(`  Rapor               : data/curriculum-alignment-report.md`);
console.log(`  JSON                : data/curriculum-alignment.json`);
