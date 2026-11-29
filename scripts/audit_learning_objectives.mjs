#!/usr/bin/env node
/**
 * Lingua — öğrenme hedefi / iletişim işlevi açığı raporu (Sprint 1.3).
 *
 * Grammar, Speaking, Writing ve Listening veri setlerini SALT OKUNUR inceler;
 * kayıt sayısı yerine hedef + işlev bazında eksikleri raporlar. Mevcut içeriğe
 * yazmaz, alan eklemez, seviye etiketlerini değiştirmez.
 *
 * Usage: node scripts/audit_learning_objectives.mjs
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPORT_PATH = join(root, 'data', 'learning-objectives-report.md');
const JSON_PATH = join(root, 'data', 'learning-objectives-report.json');
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const MODULES = [
  { id: 'grammar', dir: 'grammar', key: 'lessons', label: 'Grammar' },
  { id: 'speaking', dir: 'speaking', key: 'lessons', label: 'Speaking' },
  { id: 'writing', dir: 'writing', key: 'tasks', label: 'Writing' },
  { id: 'listening', dir: 'listening', key: 'items', label: 'Listening' },
];
const FIELDS = [
  { key: 'learningObjectiveTr', label: 'Öğrenme hedefi (TR)' },
  { key: 'learningObjectiveEn', label: 'Öğrenme hedefi (EN)' },
  { key: 'communicativeFunctionTr', label: 'İletişim işlevi (TR)' },
  { key: 'communicativeFunctionEn', label: 'İletişim işlevi (EN)' },
];
const LIST_LIMIT = 40;

function readRequiredJson(relPath) {
  const full = join(root, relPath);
  if (!existsSync(full)) throw new Error(`Eksik zorunlu dosya: ${relPath}`);
  try {
    return JSON.parse(readFileSync(full, 'utf8'));
  } catch (err) {
    throw new Error(`Geçersiz JSON: ${relPath} (${err.message})`);
  }
}

function present(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

const moduleReports = [];
for (const mod of MODULES) {
  const lessons = [];
  for (const level of LEVELS) {
    const rel = `public/datasets/${mod.dir}/${level.toLowerCase()}.json`;
    const data = readRequiredJson(rel);
    for (const lesson of Array.isArray(data?.[mod.key]) ? data[mod.key] : []) {
      if (!lesson || typeof lesson !== 'object') continue;
      lessons.push({
        id: String(lesson.id ?? '(idsiz)'),
        level: String(lesson.level ?? level).toUpperCase(),
        category: String(lesson.category ?? '(kategorisiz)'),
        titleTr: String(lesson.titleTr ?? lesson.title ?? '(başlıksız)'),
        missing: FIELDS.filter((f) => !present(lesson[f.key])).map((f) => f.key),
      });
    }
  }

  const groupMap = new Map();
  for (const lesson of lessons) {
    const key = `${lesson.level}|${lesson.category}`;
    if (!groupMap.has(key)) {
      groupMap.set(key, { level: lesson.level, category: lesson.category, lessons: 0, missingByField: Object.fromEntries(FIELDS.map((f) => [f.key, 0])) });
    }
    const group = groupMap.get(key);
    group.lessons += 1;
    for (const field of lesson.missing) group.missingByField[field] += 1;
  }

  const fieldCounts = Object.fromEntries(FIELDS.map((f) => [
    f.key,
    {
      present: lessons.filter((l) => !l.missing.includes(f.key)).length,
      missing: lessons.filter((l) => l.missing.includes(f.key)).length,
    },
  ]));
  const groups = [...groupMap.values()].sort((a, b) =>
    LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || a.category.localeCompare(b.category));
  const missingLessons = lessons.filter((l) => l.missing.length > 0);

  moduleReports.push({
    id: mod.id,
    label: mod.label,
    totalLessons: lessons.length,
    fieldCounts,
    groups,
    missingLessons,
    fullyAuthoredLessons: lessons.filter((l) => l.missing.length === 0).length,
  });
}

const allLessons = moduleReports.reduce((n, m) => n + m.totalLessons, 0);
const allMissing = moduleReports.reduce((n, m) => n + m.missingLessons.length, 0);
const totalChecks = allLessons * FIELDS.length;
const missingChecks = moduleReports.reduce(
  (n, m) => n + FIELDS.reduce((sum, f) => sum + m.fieldCounts[f.key].missing, 0), 0);

const lines = [];
const line = (text = '') => lines.push(text);
line('# Lingua — Öğrenme hedefi / iletişim işlevi açığı');
line();
line(`> Oluşturulma: ${new Date().toISOString()}`);
line('> Kaynak veriye **yazılmaz**. Grammar/Speaking/Writing/Listening kayıtları korunur; bu rapor yazarlık kuyruğudur.');
line('> Üretim: `node scripts/audit_learning_objectives.mjs` → `data/learning-objectives-report.md` + `data/learning-objectives-report.json`');
line();
line('## 1. Özet');
line();
line(`- İncelenen ders: **${allLessons}** (${moduleReports.map((m) => `${m.label} ${m.totalLessons}`).join(', ')}).`);
line(`- Hedef/işlev alanı kontrolü: **${totalChecks}**; eksik alan: **${missingChecks}**.`);
line(`- En az bir alanı eksik olan ders: **${allMissing}**; tüm alanları dolu ders: **${allLessons - allMissing}**.`);
line('- Kabul kriteri "ders sayısı değil, hedef + işlev bazında eksikler raporlanır": aşağıdaki gruplar seviye ve kategori bazında kırılır.');
line();

for (const mod of moduleReports) {
  line(`## 2.${moduleReports.indexOf(mod) + 1} ${mod.label}`);
  line();
  line(`Toplam ${mod.totalLessons} ders; ${mod.fullyAuthoredLessons} dersin dört alanı da dolu.`);
  line();
  line('| Alan | Dolu | Eksik |');
  line('|---|---:|---:|');
  for (const f of FIELDS) {
    const c = mod.fieldCounts[f.key];
    line(`| ${f.label} (\`${f.key}\`) | ${c.present} | ${c.missing} |`);
  }
  line();
  line('### Seviye + kategori bazında açık');
  line();
  line('| Seviye | Kategori | Ders | Hedef TR eksik | Hedef EN eksik | İşlev TR eksik | İşlev EN eksik |');
  line('|---|---|---:|---:|---:|---:|---:|');
  for (const g of mod.groups) {
    const c = g.missingByField;
    line(`| ${g.level} | ${g.category} | ${g.lessons} | ${c.learningObjectiveTr} | ${c.learningObjectiveEn} | ${c.communicativeFunctionTr} | ${c.communicativeFunctionEn} |`);
  }
  line();
  line(`### Eksik alanlı dersler (ilk ${LIST_LIMIT})`);
  line();
  for (const lesson of mod.missingLessons.slice(0, LIST_LIMIT)) {
    line(`- \`${lesson.id}\` (${lesson.level}, ${lesson.category}) — ${lesson.missing.join(', ')}`);
  }
  if (mod.missingLessons.length > LIST_LIMIT) {
    line(`- _(…) ${mod.missingLessons.length - LIST_LIMIT} ders daha; liste ${LIST_LIMIT} öğeyle sınırlı._`);
  }
  line();
}

line('## 3. Yazarlık notu');
line();
line('- Bu rapor bir eksiklik raporudur; mevcut içerik silinmez veya otomatik doldurulmaz.');
line('- Grammar veri setine dokunulmaz. Alanlar ileride elle yazıldığında rapor yenilenir ve sayılar düşer.');
line('- Speaking zaten TTS + gölgeleme + manuel tamamlama akışına sahiptir; otomatik telaffuz puanı iddiası yoktur.');
line('- Writing öz kontrol listesi ve model cevap sunar; otomatik yazma puanı verilmez.');
line('- Listening metni cihaz TTS ile seslendirilir; otomatik telaffuz puanı hesaplanmaz.');

const payload = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  method: {
    readOnly: true,
    fields: FIELDS.map((f) => f.key),
    note: 'No dataset entry or level label is modified. Groups are keyed by level + category, not lesson count alone.',
  },
  totals: { lessons: allLessons, lessonsWithMissingFields: allMissing, fieldChecks: totalChecks, missingFieldChecks: missingChecks },
  modules: moduleReports.map((mod) => ({
    id: mod.id,
    totalLessons: mod.totalLessons,
    fieldCounts: mod.fieldCounts,
    groups: mod.groups,
    missingLessonIds: mod.missingLessons.map((l) => l.id),
  })),
};

writeFileSync(REPORT_PATH, `${lines.join('\n')}\n`, 'utf8');
writeFileSync(JSON_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

console.log('[audit_learning_objectives] Özet');
console.log(`  Ders               : ${allLessons}`);
console.log(`  Eksik alan         : ${missingChecks} / ${totalChecks}`);
console.log(`  Eksik ders         : ${allMissing}`);
console.log(`  Rapor              : data/learning-objectives-report.md`);
console.log(`  JSON               : data/learning-objectives-report.json`);
