import {
  Collection, DAY, Level, PartOfSpeech, ReviewLog, SessionRecord, SrsState,
  StudyMode, Word, WordGrammar, uid, startOfDay,
} from './types';
import { freshSrs } from './srs';

interface SeedSpec {
  w: string;
  ipa: string;
  pos: PartOfSpeech;
  lvl: Level;
  tr: string;
  en: string;
  ex: [string, string][];
  col?: string[];
  rel?: string[];
  syn?: string[];
  ant?: string[];
  grammar?: WordGrammar;
  alt?: { tr: string; en?: string; context?: string }[];
  tags?: string[];
  fav?: boolean;
}

const SPECS: SeedSpec[] = [
  {
    w: 'decision', ipa: '/dɪˈsɪʒ.ən/', pos: 'noun', lvl: 'B1',
    tr: 'Karar', en: 'a choice or judgement made after thinking',
    ex: [["I've made an important decision.", 'Önemli bir karar verdim.']],
    col: ['make a decision', 'a difficult decision', 'final decision'],
    rel: ['decide', 'decisive', 'decision-maker'],
    syn: ['choice', 'resolution'],
    grammar: { noun: { plural: 'decisions', countable: true } },
    tags: ['work', 'daily'], fav: true,
  },
  {
    w: 'opportunity', ipa: '/ˌɒp.əˈtʃuː.nə.ti/', pos: 'noun', lvl: 'B1',
    tr: 'Fırsat, imkân', en: 'a time or situation that makes something possible',
    ex: [['This job is a great opportunity for growth.', 'Bu iş gelişim için harika bir fırsat.']],
    col: ['seize an opportunity', 'missed opportunity', 'equal opportunity'],
    rel: ['opportune'], syn: ['chance', 'opening'],
    grammar: { noun: { plural: 'opportunities', countable: true } },
    tags: ['work'], fav: true,
  },
  {
    w: 'achieve', ipa: '/əˈtʃiːv/', pos: 'verb', lvl: 'B1',
    tr: 'Başarmak, ulaşmak', en: 'to succeed in reaching a goal through effort',
    ex: [['She worked hard to achieve her goals.', 'Hedeflerine ulaşmak için çok çalıştı.']],
    col: ['achieve a goal', 'achieve success', 'hard to achieve'],
    rel: ['achievement', 'achievable'], syn: ['accomplish', 'reach'],
    grammar: { verb: { base: 'achieve', thirdPerson: 'achieves', pastSimple: 'achieved', pastParticiple: 'achieved', gerund: 'achieving' } },
    tags: ['work', 'academic'], fav: true,
  },
  {
    w: 'reliable', ipa: '/rɪˈlaɪ.ə.bəl/', pos: 'adjective', lvl: 'B1',
    tr: 'Güvenilir', en: 'consistently good in quality or performance; able to be trusted',
    ex: [['We need a reliable internet connection for remote work.', 'Uzaktan çalışma için güvenilir bir internet bağlantısına ihtiyacımız var.']],
    col: ['reliable source', 'highly reliable', 'reliable data'],
    rel: ['rely', 'reliability', 'unreliable'], syn: ['dependable', 'trustworthy'], ant: ['unreliable'],
    grammar: { adjective: { comparative: 'more reliable', superlative: 'most reliable' } },
    tags: ['work', 'tech'],
  },
  {
    w: 'approach', ipa: '/əˈprəʊtʃ/', pos: 'noun', lvl: 'B2',
    tr: 'Yaklaşım, yöntem', en: 'a way of dealing with a situation or problem',
    ex: [['We should try a different approach to solve this bug.', 'Bu hatayı çözmek için farklı bir yaklaşım denemeliyiz.']],
    col: ['practical approach', 'take an approach', 'systematic approach'],
    rel: ['approachable'], syn: ['method', 'strategy'],
    alt: [{ tr: 'Yaklaşmak (fiil)', en: 'to come nearer in distance or time', context: 'Fiil kullanımı' }],
    grammar: { noun: { plural: 'approaches', countable: true } },
    tags: ['academic', 'tech'], fav: true,
  },
  {
    w: 'experience', ipa: '/ɪkˈspɪə.ri.əns/', pos: 'noun', lvl: 'A2',
    tr: 'Deneyim, tecrübe', en: 'practical knowledge or skill gained from doing something',
    ex: [['He has five years of experience in software development.', 'Yazılım geliştirmede beş yıllık deneyimi var.']],
    col: ['gain experience', 'work experience', 'personal experience'],
    rel: ['experienced', 'inexperienced'],
    grammar: { noun: { plural: 'experiences', countable: false } },
    tags: ['work'], fav: true,
  },
  {
    w: 'schedule', ipa: '/ˈʃed.juːl/', pos: 'noun', lvl: 'A2',
    tr: 'Program, takvim', en: 'a plan that lists times when events or tasks happen',
    ex: [['Everything is running right on schedule.', 'Her şey tam programa uygun ilerliyor.']],
    col: ['on schedule', 'tight schedule', 'ahead of schedule'],
    rel: ['scheduled', 'reschedule'], syn: ['timetable', 'plan'],
    grammar: { noun: { plural: 'schedules', countable: true } },
    tags: ['work', 'daily'],
  },
  {
    w: 'commute', ipa: '/kəˈmjuːt/', pos: 'verb', lvl: 'B2',
    tr: 'İşe gidip gelmek', en: 'to travel regularly between home and work',
    ex: [['I commute to the city center by train every morning.', 'Her sabah trenle şehir merkezine işe gidip geliyorum.']],
    col: ['daily commute', 'commute to work'],
    rel: ['commuter'],
    grammar: { verb: { base: 'commute', thirdPerson: 'commutes', pastSimple: 'commuted', pastParticiple: 'commuted', gerund: 'commuting' } },
    tags: ['daily', 'travel'],
  },
  {
    w: 'consistent', ipa: '/kənˈsɪs.tənt/', pos: 'adjective', lvl: 'B2',
    tr: 'Tutarlı, istikrarlı', en: 'always behaving or happening in a similar, positive way',
    ex: [['Consistent daily practice leads to fluency.', 'İstikrarlı günlük pratik akıcılığa ulaştırır.']],
    col: ['consistent effort', 'remain consistent', 'consistent results'],
    rel: ['consistency', 'consistently', 'inconsistent'], syn: ['steady', 'coherent'], ant: ['inconsistent'],
    grammar: { adjective: { comparative: 'more consistent', superlative: 'most consistent' } },
    tags: ['academic'], fav: true,
  },
  {
    w: 'significant', ipa: '/sɪɡˈnɪf.ɪ.kənt/', pos: 'adjective', lvl: 'B2',
    tr: 'Önemli, kayda değer', en: 'large or important enough to have an effect or be noticed',
    ex: [['There has been a significant improvement in her speaking.', 'Konuşmasında kayda değer bir gelişme oldu.']],
    col: ['significant impact', 'statistically significant', 'significant change'],
    rel: ['significance', 'significantly', 'insignificant'], syn: ['notable', 'major'], ant: ['insignificant', 'minor'],
    grammar: { adjective: { comparative: 'more significant', superlative: 'most significant' } },
    tags: ['academic'],
  },
  {
    w: 'confirm', ipa: '/kənˈfɜːm/', pos: 'verb', lvl: 'B1',
    tr: 'Onaylamak, doğrulamak', en: 'to make an arrangement or statement certain',
    ex: [['Could you please confirm our meeting time?', 'Toplantı saatimizi onaylayabilir misiniz?']],
    col: ['confirm an appointment', 'confirm details', 'officially confirmed'],
    rel: ['confirmation', 'confirmed'], syn: ['verify', 'validate'],
    grammar: { verb: { base: 'confirm', thirdPerson: 'confirms', pastSimple: 'confirmed', pastParticiple: 'confirmed', gerund: 'confirming' } },
    tags: ['work', 'daily'],
  },
  {
    w: 'clarify', ipa: '/ˈklær.ɪ.faɪ/', pos: 'verb', lvl: 'B2',
    tr: 'Açıklığa kavuşturmak', en: 'to make something clearer or easier to understand',
    ex: [['Let me clarify the requirements before we start.', 'Başlamadan önce gereksinimleri açıklığa kavuşturayım.']],
    col: ['clarify a point', 'ask to clarify', 'further clarify'],
    rel: ['clarification', 'clear', 'clearly'], syn: ['explain', 'illuminate'], ant: ['confuse'],
    grammar: { verb: { base: 'clarify', thirdPerson: 'clarifies', pastSimple: 'clarified', pastParticiple: 'clarified', gerund: 'clarifying' } },
    tags: ['work', 'academic'],
  },
  {
    w: 'fluency', ipa: '/ˈfluː.ən.si/', pos: 'noun', lvl: 'B2',
    tr: 'Akıcılık', en: 'the ability to speak or write a language easily and accurately',
    ex: [['Reading aloud helps build fluency in English.', 'Sesli okumak İngilizcede akıcılık kazanmaya yardımcı olur.']],
    col: ['achieve fluency', 'spoken fluency'],
    rel: ['fluent', 'fluently'],
    grammar: { noun: { countable: false } },
    tags: ['academic'],
  },
  {
    w: 'budget', ipa: '/ˈbʌdʒ.ɪt/', pos: 'noun', lvl: 'B1',
    tr: 'Bütçe', en: 'the amount of money available for a particular purpose',
    ex: [['We are planning the trip on a tight budget.', 'Seyahati kısıtlı bir bütçeyle planlıyoruz.']],
    col: ['on a budget', 'annual budget', 'within budget'],
    rel: ['budgetary'],
    grammar: { noun: { plural: 'budgets', countable: true } },
    tags: ['work', 'daily'],
  },
  {
    w: 'deadline', ipa: '/ˈded.laɪn/', pos: 'noun', lvl: 'B1',
    tr: 'Son teslim tarihi', en: 'a time or day by which something must be done',
    ex: [['We need to meet the deadline by Friday.', 'Cuma gününe kadar son teslim tarihine yetişmemiz gerekiyor.']],
    col: ['meet a deadline', 'tight deadline', 'extend the deadline'],
    grammar: { noun: { plural: 'deadlines', countable: true } },
    tags: ['work'],
  },
  {
    w: 'implement', ipa: '/ˈɪm.plɪ.ment/', pos: 'verb', lvl: 'B2',
    tr: 'Uygulamak, hayata geçirmek', en: 'to put a plan, system, or decision into action',
    ex: [['The team will implement the new feature next week.', 'Ekip yeni özelliği gelecek hafta hayata geçirecek.']],
    col: ['implement a strategy', 'implement changes', 'fully implemented'],
    rel: ['implementation'], syn: ['execute', 'apply'],
    grammar: { verb: { base: 'implement', thirdPerson: 'implements', pastSimple: 'implemented', pastParticiple: 'implemented', gerund: 'implementing' } },
    tags: ['work', 'tech'],
  },
  {
    w: 'efficient', ipa: '/ɪˈfɪʃ.ənt/', pos: 'adjective', lvl: 'B1',
    tr: 'Verimli, etkin', en: 'working well without wasting time, money, or energy',
    ex: [['This algorithm is much more efficient than the old one.', 'Bu algoritma eskisinden çok daha verimli.']],
    col: ['cost-efficient', 'energy efficient', 'efficient workflow'],
    rel: ['efficiency', 'efficiently', 'inefficient'], syn: ['effective', 'productive'], ant: ['inefficient'],
    grammar: { adjective: { comparative: 'more efficient', superlative: 'most efficient' } },
    tags: ['tech', 'work'],
  },
  {
    w: 'figure out', ipa: '/ˈfɪɡ.ər aʊt/', pos: 'phrase', lvl: 'B1',
    tr: 'Çözmek, anlamak', en: 'to understand or solve something after thinking about it',
    ex: [["I finally figured out why the server wasn't responding.", 'Sunucunun neden yanıt vermediğini sonunda çözdüm.']],
    col: ['figure out how', 'try to figure out'],
    syn: ['solve', 'work out'],
    grammar: { verb: { base: 'figure out', pastSimple: 'figured out', pastParticiple: 'figured out', phrasal: true } },
    tags: ['daily', 'tech'], fav: true,
  },
  {
    w: 'take over', ipa: '/teɪk ˈəʊ.vər/', pos: 'phrase', lvl: 'B2',
    tr: 'Devralmak, kontrolü ele almak', en: 'to begin to have control of or responsibility for something',
    ex: [['Sarah will take over the project next month.', 'Sarah gelecek ay projeyi devralacak.']],
    col: ['take over responsibility', 'take over a role'],
    grammar: { verb: { base: 'take over', pastSimple: 'took over', pastParticiple: 'taken over', irregular: true, phrasal: true } },
    tags: ['work'],
  },
  {
    w: 'ambiguous', ipa: '/æmˈbɪɡ.ju.əs/', pos: 'adjective', lvl: 'C1',
    tr: 'Belirsiz, çok anlamlı', en: 'having more than one possible meaning; not clear',
    ex: [['The contract wording was slightly ambiguous.', 'Sözleşmedeki ifade biraz belirsizdi.']],
    col: ['ambiguous statement', 'remain ambiguous'],
    rel: ['ambiguity', 'ambiguously', 'unambiguous'], syn: ['unclear', 'vague'], ant: ['clear', 'explicit'],
    grammar: { adjective: { comparative: 'more ambiguous', superlative: 'most ambiguous' } },
    tags: ['academic'],
  },
  {
    w: 'consequence', ipa: '/ˈkɒn.sɪ.kwəns/', pos: 'noun', lvl: 'B2',
    tr: 'Sonuç, netice', en: 'a result of a particular action or situation, often negative',
    ex: [['Every engineering choice has a trade-off and consequence.', 'Her mühendislik seçiminin bir bedeli ve sonucu vardır.']],
    col: ['face the consequences', 'direct consequence', 'unintended consequences'],
    rel: ['consequent', 'consequently'], syn: ['outcome', 'result'],
    grammar: { noun: { plural: 'consequences', countable: true } },
    tags: ['academic'],
  },
  {
    w: 'manage', ipa: '/ˈmæn.ɪdʒ/', pos: 'verb', lvl: 'A2',
    tr: 'Yönetmek, başarmak', en: 'to be in charge of; to succeed in doing something difficult',
    ex: [['Despite the delay, we managed to finish on time.', 'Gecikmeye rağmen zamanında bitirmeyi başardık.']],
    col: ['manage time', 'manage a team', 'manage to finish'],
    rel: ['management', 'manager', 'manageable'],
    grammar: { verb: { base: 'manage', thirdPerson: 'manages', pastSimple: 'managed', pastParticiple: 'managed', gerund: 'managing' } },
    tags: ['work', 'daily'],
  },
  {
    w: 'available', ipa: '/əˈveɪ.lə.bəl/', pos: 'adjective', lvl: 'A2',
    tr: 'Müsait, mevcut', en: 'able to be bought, used, or reached; not busy',
    ex: [['Are you available for a quick call this afternoon?', 'Bu öğleden sonra kısa bir görüşme için müsait misin?']],
    col: ['widely available', 'available online', 'make available'],
    rel: ['availability', 'unavailable'], ant: ['unavailable'],
    tags: ['daily', 'work'],
  },
  {
    w: 'compare', ipa: '/kəmˈpeər/', pos: 'verb', lvl: 'A2',
    tr: 'Karşılaştırmak', en: 'to examine two or more things to see similarities and differences',
    ex: [['Always compare prices before booking a flight.', 'Uçuş rezervasyonu yapmadan önce her zaman fiyatları karşılaştır.']],
    col: ['compare results', 'beyond compare'],
    rel: ['comparison', 'comparable', 'comparative'],
    grammar: { verb: { base: 'compare', thirdPerson: 'compares', pastSimple: 'compared', pastParticiple: 'compared', gerund: 'comparing' } },
    tags: ['daily', 'academic'],
  },
  {
    w: 'perspective', ipa: '/pəˈspek.tɪv/', pos: 'noun', lvl: 'B2',
    tr: 'Bakış açısı, perspektif', en: 'a particular attitude toward or way of viewing something',
    ex: [['Living abroad gave me a fresh perspective on life.', 'Yurt dışında yaşamak bana hayata dair yeni bir bakış açısı kazandırdı.']],
    col: ['from my perspective', 'gain perspective', 'broader perspective'],
    syn: ['viewpoint', 'outlook'],
    grammar: { noun: { plural: 'perspectives', countable: true } },
    tags: ['academic', 'daily'],
  },
  {
    w: 'justify', ipa: '/ˈdʒʌs.tɪ.faɪ/', pos: 'verb', lvl: 'B2',
    tr: 'Haklı çıkarmak, gerekçelendirmek', en: 'to show or prove to be right or reasonable',
    ex: [['You need strong evidence to justify your conclusion.', 'Sonucunu gerekçelendirmek için güçlü kanıtlara ihtiyacın var.']],
    col: ['justify a decision', 'hard to justify'],
    rel: ['justification', 'justified'], syn: ['defend', 'support'],
    grammar: { verb: { base: 'justify', thirdPerson: 'justifies', pastSimple: 'justified', pastParticiple: 'justified', gerund: 'justifying' } },
    tags: ['academic'],
  },
  {
    w: 'resilient', ipa: '/rɪˈzɪl.jənt/', pos: 'adjective', lvl: 'C1',
    tr: 'Dirençli, çabuk toparlanan', en: 'able to recover quickly from difficult conditions',
    ex: [['Distributed systems should be resilient to network failures.', 'Dağıtık sistemler ağ kesintilerine karşı dirençli olmalıdır.']],
    col: ['resilient architecture', 'emotionally resilient'],
    rel: ['resilience'], syn: ['adaptable', 'tough'], ant: ['fragile'],
    tags: ['tech', 'academic'],
  },
  {
    w: 'receipt', ipa: '/rɪˈsiːt/', pos: 'noun', lvl: 'A2',
    tr: 'Fiş, makbuz', en: 'a piece of paper proving that money or goods were received',
    ex: [['Keep your receipt in case you want to return the item.', 'Ürünü iade etmek istersen diye fişini sakla.']],
    col: ['keep the receipt', 'upon receipt'],
    grammar: { noun: { plural: 'receipts', countable: true } },
    tags: ['daily', 'travel'],
  },
  {
    w: 'recommend', ipa: '/ˌrek.əˈmend/', pos: 'verb', lvl: 'A2',
    tr: 'Tavsiye etmek, önermek', en: 'to suggest that someone or something is good or suitable',
    ex: [['Could you recommend a quiet café nearby?', 'Yakınlarda sakin bir kafe tavsiye edebilir misin?']],
    col: ['highly recommend', 'strongly recommend'],
    rel: ['recommendation'], syn: ['suggest', 'advise'],
    grammar: { verb: { base: 'recommend', thirdPerson: 'recommends', pastSimple: 'recommended', pastParticiple: 'recommended', gerund: 'recommending' } },
    tags: ['daily', 'travel'],
  },
  {
    w: 'undergo', ipa: '/ˌʌn.dəˈɡəʊ/', pos: 'verb', lvl: 'C1',
    tr: 'Maruz kalmak, geçirmek', en: 'to experience something, especially a change or medical treatment',
    ex: [['The platform will undergo maintenance this weekend.', 'Platform bu hafta sonu bakımdan geçecek.']],
    col: ['undergo changes', 'undergo testing', 'undergo surgery'],
    grammar: { verb: { base: 'undergo', thirdPerson: 'undergoes', pastSimple: 'underwent', pastParticiple: 'undergone', gerund: 'undergoing', irregular: true } },
    tags: ['academic', 'tech'],
  },
];

function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface SeedResult {
  words: Word[];
  collections: Collection[];
  reviewLogs: ReviewLog[];
  sessions: SessionRecord[];
}

/** Builds sample English vocabulary, collections, and review logs for new users. */
export function buildSeed(now: number): SeedResult {
  const rnd = mulberry32(20261127);
  const today = startOfDay(now);

  const words: Word[] = SPECS.map((s, i) => {
    const createdAt = today - Math.round((SPECS.length - i) * 1.4 * DAY) - Math.round(rnd() * DAY * 0.4);
    const meanings = [
      { id: uid(), tr: s.tr, en: s.en },
      ...(s.alt ?? []).map((x) => ({ id: uid(), tr: x.tr, en: x.en, context: x.context })),
    ];
    const examples = s.ex.map(([en, tr]) => ({ id: uid(), en, tr }));
    return {
      id: 'seed-' + i,
      word: s.w,
      phonetic: s.ipa,
      level: s.lvl,
      partOfSpeech: s.pos,
      meanings,
      examples,
      synonyms: s.syn ?? [],
      antonyms: s.ant ?? [],
      collocations: s.col ?? [],
      relatedWords: s.rel ?? [],
      tags: s.tags ?? [],
      grammar: s.grammar,
      favorite: !!s.fav,
      createdAt,
      srs: freshSrs(),
      stats: { reviews: 0, correct: 0, wrong: 0 },
    };
  });

  // Distribute SRS states across seed words
  const states: SrsState[] = [
    ...Array(14).fill('learned'),
    ...Array(6).fill('review'),
    ...Array(4).fill('learning'),
    ...Array(4).fill('new'),
    ...Array(2).fill('relearning'),
  ];
  const order = words.map((_, i) => i).sort(() => rnd() - 0.5);
  order.forEach((wi, k) => {
    const w = words[wi];
    const st = states[k] ?? 'new';
    if (st === 'new') return;
    const interval =
      st === 'learned' ? 21 + Math.round(rnd() * 35)
        : st === 'review' ? 4 + Math.round(rnd() * 10)
        : st === 'learning' ? 1 : 0;
    const repetitions = st === 'learned' ? 5 + Math.round(rnd() * 5) : st === 'review' ? 3 : 1;
    w.srs = {
      ease: 2.3 + rnd() * 0.4,
      interval,
      repetitions,
      lapses: st === 'relearning' ? 3 : Math.round(rnd() * 1),
      due: st === 'relearning' ? now - 2 * 3600_000 : today + interval * DAY - Math.round(rnd() * 3) * DAY,
      lastReview: today - Math.round(rnd() * 3) * DAY,
      state: st,
    };
    const reviews = repetitions * 2 + Math.round(rnd() * 3);
    const wrong = st === 'relearning' ? Math.round(reviews * 0.6) : Math.round(reviews * (0.08 + rnd() * 0.14));
    w.stats = { reviews, correct: reviews - wrong, wrong };
  });

  // Make ~8 words due right now
  const dueIdx = order.filter((i) => words[i].srs.state !== 'new').slice(0, 8);
  dueIdx.forEach((wi, k) => {
    words[wi].srs.due = k < 3 ? today - (1 + k) * DAY + 9 * 3600_000 : today + 4 * 3600_000;
  });

  const amb = words.find((w) => w.word === 'ambiguous');
  if (amb) {
    amb.srs.lapses = 4;
    amb.stats = { reviews: 12, correct: 4, wrong: 8 };
    amb.srs.due = now - 3600_000;
    amb.srs.state = 'relearning';
  }
  const und = words.find((w) => w.word === 'undergo');
  if (und) {
    und.srs.lapses = 3;
    und.stats = { reviews: 10, correct: 4, wrong: 6 };
    und.srs.state = 'relearning';
  }

  const modes: StudyMode[] = ['flashcard', 'meaning', 'reverseMeaning', 'writing', 'listening', 'matching', 'fillBlank'];
  const reviewLogs: ReviewLog[] = [];
  const active = words.filter((w) => w.srs.state !== 'new');
  for (let d = 21; d >= 1; d--) {
    const dayStart = today - d * DAY;
    const count = 6 + Math.round(rnd() * 14);
    for (let j = 0; j < count; j++) {
      const w = active[Math.floor(rnd() * active.length)];
      const correct = rnd() > (w.srs.lapses >= 3 ? 0.5 : 0.15);
      reviewLogs.push({
        id: uid(),
        wordId: w.id,
        ts: dayStart + (8 + Math.floor(rnd() * 12)) * 3600_000 + Math.floor(rnd() * 3500_000),
        mode: modes[Math.floor(rnd() * modes.length)],
        rating: correct ? (rnd() > 0.7 ? 3 : 2) : rnd() > 0.5 ? 1 : 0,
        correct,
      });
    }
  }
  active.slice(0, 6).forEach((w, k) => {
    reviewLogs.push({
      id: uid(),
      wordId: w.id,
      ts: today + (8 + k) * 3600_000,
      mode: modes[k % modes.length],
      rating: 2,
      correct: true,
    });
  });
  reviewLogs.sort((a, b) => a.ts - b.ts);

  const sessions: SessionRecord[] = [
    { id: 'seed-session-1', mode: 'flashcard', ts: today + 9 * 3600_000, total: 15, correct: 13, wrong: 2, hard: 2, durationSec: 245 },
    { id: 'seed-session-2', mode: 'meaning', ts: today - DAY + 18 * 3600_000, total: 12, correct: 10, wrong: 2, hard: 1, durationSec: 185, level: 'B1' },
    { id: 'seed-session-3', mode: 'listening', ts: today - 2 * DAY + 19 * 3600_000, total: 10, correct: 9, wrong: 1, hard: 1, durationSec: 160 },
    { id: 'seed-session-4', mode: 'writing', ts: today - 4 * DAY + 20 * 3600_000, total: 10, correct: 7, wrong: 3, hard: 2, durationSec: 290, level: 'B2' },
  ];

  const byTag = (tag: string) => words.filter((w) => w.tags.includes(tag)).map((w) => w.id);
  const collections: Collection[] = [
    { id: 'col-a2', name: 'A2 Temel Geçiş', description: 'Günlük hayattan iş İngilizcesine köprü kelimeler', color: '#1F4D3F', icon: 'graduation', wordIds: words.filter((w) => w.level === 'A2').map((w) => w.id), createdAt: today - 30 * DAY },
    { id: 'col-work', name: 'İş & Toplantı İngilizcesi', description: 'Mülakat ve ekip içi iletişim kelimeleri', color: '#23577A', icon: 'briefcase', wordIds: byTag('work'), createdAt: today - 24 * DAY },
    { id: 'col-academic', name: 'Akademik & B2–C1', description: 'Makale okuma ve fikir savunma kelimeleri', color: '#5C4B68', icon: 'book', wordIds: byTag('academic'), createdAt: today - 18 * DAY },
    { id: 'col-tech', name: 'Yazılım & Teknoloji', description: 'Teknik doküman ve mühendislik kelimeleri', color: '#1E6B48', icon: 'zap', wordIds: byTag('tech'), createdAt: today - 12 * DAY },
    { id: 'col-phrasal', name: 'Phrasal Verbs & Zorlar', description: 'Deyimsel fiiller ve sık unutulanlar', color: '#B83B2E', icon: 'flame', wordIds: words.filter((w) => w.partOfSpeech === 'phrase' || w.srs.lapses >= 3).map((w) => w.id), createdAt: today - 6 * DAY },
  ];

  return { words, collections, reviewLogs, sessions };
}
