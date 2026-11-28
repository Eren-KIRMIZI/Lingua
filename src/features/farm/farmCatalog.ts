import type { CEFRLevel, VocabularyWord } from '../../core/types';

export type FarmAmbience = 'morning' | 'noon' | 'sunset' | 'night';

export type FarmCategory = 'animals' | 'plants' | 'buildings' | 'decor';

export interface FarmCatalogItem {
  id: string;
  category: FarmCategory;
  unlockLevel: CEFRLevel;
  nameTr: string;
  nameEn: string;
  descTr: string;
  descEn: string;
  cost: number;
  prosperity: number;
  size: 'sm' | 'md' | 'lg';
  animatedBehavior?: 'roam' | 'graze' | 'peck' | 'sway' | 'spin' | 'smoke' | 'water' | 'flutter';
  starter?: boolean;
}

export const FARM_CATEGORIES: { id: FarmCategory; labelTr: string; labelEn: string }[] = [
  { id: 'animals', labelTr: 'Hayvanlar', labelEn: 'Animals' },
  { id: 'plants', labelTr: 'Bitkiler', labelEn: 'Plants' },
  { id: 'buildings', labelTr: 'Yapılar', labelEn: 'Buildings' },
  { id: 'decor', labelTr: 'Dekorasyon', labelEn: 'Decor' },
];

export const CEFR_ORDER: Record<CEFRLevel, number> = {
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};

/**
 * Long-term A1–C2 Farm Catalog.
 * Starter items are already placed for free on the meadow;
 * higher-tier items require both CEFR progress and earned coins.
 */
export const FARM_CATALOG: FarmCatalogItem[] = [
  // ================= STARTER / A1 (İlk Adımlar) =================
  {
    id: 'starter_cottage',
    category: 'buildings',
    unlockLevel: 'A1',
    nameTr: 'Küçük Kır Evi',
    nameEn: 'Starter Cottage',
    descTr: 'Yolculuğunun başladığı sıcak başlangıç evin.',
    descEn: 'Your cozy starting cottage in the meadow.',
    cost: 0,
    prosperity: 20,
    size: 'lg',
    animatedBehavior: 'smoke',
    starter: true,
  },
  {
    id: 'bush',
    category: 'plants',
    unlockLevel: 'A1',
    nameTr: 'Kır Çalısı',
    nameEn: 'Meadow Shrub',
    descTr: 'Bahçeyi çevreleyen doğal yeşil çalı.',
    descEn: 'Natural leafy shrub for garden borders.',
    cost: 100,
    prosperity: 6,
    size: 'sm',
    animatedBehavior: 'sway',
  },
  {
    id: 'flowerpot',
    category: 'decor',
    unlockLevel: 'A1',
    nameTr: 'Çiçek Saksısı',
    nameEn: 'Flower Pot',
    descTr: 'Toprak saksı içinde renkli kır çiçekleri.',
    descEn: 'Terracotta pot blooming with wildflowers.',
    cost: 120,
    prosperity: 7,
    size: 'sm',
  },
  {
    id: 'fence',
    category: 'decor',
    unlockLevel: 'A1',
    nameTr: 'Ahşap Çit',
    nameEn: 'Wooden Fence',
    descTr: 'Tarla ve avlunu çerçeveleyen klasik ahşap çit.',
    descEn: 'Classic timber fence to frame your yard.',
    cost: 140,
    prosperity: 8,
    size: 'sm',
  },
  {
    id: 'stone_path',
    category: 'decor',
    unlockLevel: 'A1',
    nameTr: 'Taş Yol',
    nameEn: 'Stone Path',
    descTr: 'Evin önünü bağlayan doğal bahçe patikası.',
    descEn: 'Stepping-stone garden footpath.',
    cost: 160,
    prosperity: 9,
    size: 'sm',
  },
  {
    id: 'tulips',
    category: 'plants',
    unlockLevel: 'A1',
    nameTr: 'Lale Tarhı',
    nameEn: 'Tulip Bed',
    descTr: 'Renkli laleler ve etrafında uçuşan kelebekler.',
    descEn: 'Colorful tulips visited by butterflies.',
    cost: 220,
    prosperity: 12,
    size: 'md',
    animatedBehavior: 'flutter',
  },
  {
    id: 'appletree',
    category: 'plants',
    unlockLevel: 'A1',
    nameTr: 'Elma Ağacı',
    nameEn: 'Apple Tree',
    descTr: 'Rüzgarda hafifçe salınan kıpkırmızı elmalı ağaç.',
    descEn: 'Fruitful apple tree swaying gently.',
    cost: 400,
    prosperity: 18,
    size: 'lg',
    animatedBehavior: 'sway',
  },

  // ================= A2 (Küçük Çiftlik) =================
  {
    id: 'signpost',
    category: 'decor',
    unlockLevel: 'A2',
    nameTr: 'Ahşap Tabela',
    nameEn: 'Wooden Signpost',
    descTr: 'Çiftliğinin yönünü gösteren kır tabelası.',
    descEn: 'Rustic wooden farm signpost.',
    cost: 240,
    prosperity: 12,
    size: 'sm',
  },
  {
    id: 'lantern',
    category: 'decor',
    unlockLevel: 'A2',
    nameTr: 'Bahçe Feneri',
    nameEn: 'Garden Lantern',
    descTr: 'Gece ambiyansında yolu sıcak sarı ışıkla aydınlatır.',
    descEn: 'Cast-iron lantern glowing warmly at night.',
    cost: 320,
    prosperity: 15,
    size: 'sm',
  },
  {
    id: 'bench',
    category: 'decor',
    unlockLevel: 'A2',
    nameTr: 'Ahşap Bank',
    nameEn: 'Garden Bench',
    descTr: 'Ağaç gölgesinde kitap okumalık huzurlu bank.',
    descEn: 'Quiet timber bench under the shade.',
    cost: 360,
    prosperity: 16,
    size: 'md',
  },
  {
    id: 'sunflowers',
    category: 'plants',
    unlockLevel: 'A2',
    nameTr: 'Ayçiçeği Tarlası',
    nameEn: 'Sunflower Patch',
    descTr: 'Güneşe doğru salınan neşeli ayçiçekleri.',
    descEn: 'Bright sunflowers turning toward the sun.',
    cost: 520,
    prosperity: 20,
    size: 'md',
    animatedBehavior: 'sway',
  },
  {
    id: 'sakura',
    category: 'plants',
    unlockLevel: 'A2',
    nameTr: 'Kiraz Ağacı',
    nameEn: 'Cherry Blossom Tree',
    descTr: 'Bahar esintisinde pembe çiçekler açan ağaç.',
    descEn: 'Pink cherry blossom swaying in the breeze.',
    cost: 650,
    prosperity: 24,
    size: 'lg',
    animatedBehavior: 'sway',
  },
  {
    id: 'dog',
    category: 'animals',
    unlockLevel: 'A2',
    nameTr: 'Çiftlik Köpeği',
    nameEn: 'Farm Dog',
    descTr: 'Arazide dolaşıp arada dinlenen sadık dostun.',
    descEn: 'Loyal pup roaming and resting in the yard.',
    cost: 700,
    prosperity: 28,
    size: 'md',
    animatedBehavior: 'roam',
  },
  {
    id: 'well',
    category: 'buildings',
    unlockLevel: 'A2',
    nameTr: 'Taş Kuyu',
    nameEn: 'Stone Well',
    descTr: 'Çatılı taş su kuyusu ve ahşap kovası.',
    descEn: 'Stone water well with timber roof.',
    cost: 950,
    prosperity: 32,
    size: 'md',
  },
  {
    id: 'coop',
    category: 'animals',
    unlockLevel: 'A2',
    nameTr: 'Tavuk Kümesi',
    nameEn: 'Chicken Coop',
    descTr: 'Çiftlikte pıtır pıtır gezen tavuklar ve kümes.',
    descEn: 'Cozy coop with hens pecking around.',
    cost: 1200,
    prosperity: 38,
    size: 'lg',
    animatedBehavior: 'peck',
  },
  {
    id: 'cat',
    category: 'animals',
    unlockLevel: 'A2',
    nameTr: 'Bahçe Kedisi',
    nameEn: 'Garden Cat',
    descTr: 'Ev önünde keyif yapıp dolaşan tekir kedi.',
    descEn: 'Playful tabby cat wandering near the porch.',
    cost: 1500,
    prosperity: 42,
    size: 'sm',
    animatedBehavior: 'roam',
  },

  // ================= B1 (Gelişen Çiftlik) =================
  {
    id: 'veggies',
    category: 'plants',
    unlockLevel: 'B1',
    nameTr: 'Sebze Bahçesi',
    nameEn: 'Vegetable Garden',
    descTr: 'Taze havuç, lahana ve bereketli toprak tarhları.',
    descEn: 'Rich raised beds full of carrots and greens.',
    cost: 1800,
    prosperity: 46,
    size: 'lg',
  },
  {
    id: 'duck',
    category: 'animals',
    unlockLevel: 'B1',
    nameTr: 'Ördek',
    nameEn: 'Pond Duck',
    descTr: 'Gölet ve çimen arasında yürüyen sevimli ördek.',
    descEn: 'Cheerful duck waddling near water and grass.',
    cost: 1900,
    prosperity: 48,
    size: 'sm',
    animatedBehavior: 'roam',
  },
  {
    id: 'sheep',
    category: 'animals',
    unlockLevel: 'B1',
    nameTr: 'Koyun',
    nameEn: 'Fluffy Sheep',
    descTr: 'Çayırda huzurla otlayıp gezen sevimli koyun.',
    descEn: 'Gentle woolly sheep grazing on the grass.',
    cost: 2200,
    prosperity: 52,
    size: 'md',
    animatedBehavior: 'graze',
  },
  {
    id: 'cow',
    category: 'animals',
    unlockLevel: 'B1',
    nameTr: 'Çiftlik İneği',
    nameEn: 'Dairy Cow',
    descTr: 'Başını eğip otlayan benekli çiftlik ineği.',
    descEn: 'Spotted cow calmly grazing in the meadow.',
    cost: 2500,
    prosperity: 60,
    size: 'lg',
    animatedBehavior: 'graze',
  },
  {
    id: 'beehive',
    category: 'animals',
    unlockLevel: 'B1',
    nameTr: 'Arı Kovanı',
    nameEn: 'Beehive',
    descTr: 'Çiçeklerin yanında bal üreten canlı kovanlar.',
    descEn: 'Hives humming softly beside wildflowers.',
    cost: 2800,
    prosperity: 64,
    size: 'md',
    animatedBehavior: 'flutter',
  },
  {
    id: 'barn',
    category: 'buildings',
    unlockLevel: 'B1',
    nameTr: 'Ahır',
    nameEn: 'Timber Barn',
    descTr: 'Hayvanların ve saman balyalarının korunduğu ahır.',
    descEn: 'Sturdy timber barn for animals and hay.',
    cost: 4000,
    prosperity: 85,
    size: 'lg',
  },
  {
    id: 'pond',
    category: 'buildings',
    unlockLevel: 'B1',
    nameTr: 'Nilüferli Gölet',
    nameEn: 'Lily Pond',
    descTr: 'Suyu hafifçe dalgalanan taşlı gölet ve nilüferler.',
    descEn: 'Rippling stone pond with water lilies.',
    cost: 5000,
    prosperity: 95,
    size: 'lg',
    animatedBehavior: 'water',
  },

  // ================= B2 (Huzurlu Vadi) =================
  {
    id: 'gazebo',
    category: 'buildings',
    unlockLevel: 'B2',
    nameTr: 'Çardak',
    nameEn: 'Garden Gazebo',
    descTr: 'Sarmaşıklı, gece feneri yanan dinlenme çardağı.',
    descEn: 'Vine-draped gazebo glowing softly at dusk.',
    cost: 5500,
    prosperity: 110,
    size: 'lg',
  },
  {
    id: 'granary',
    category: 'buildings',
    unlockLevel: 'B2',
    nameTr: 'Kırmızı Ambar',
    nameEn: 'Red Granary',
    descTr: 'Tahılların ve hasadın depolandığı büyük ambar.',
    descEn: 'Tall red granary storing autumn harvests.',
    cost: 6500,
    prosperity: 125,
    size: 'lg',
  },
  {
    id: 'greenhouse',
    category: 'buildings',
    unlockLevel: 'B2',
    nameTr: 'Cam Sera',
    nameEn: 'Glass Greenhouse',
    descTr: 'Dört mevsim nadir bitkiler yetiştiren cam sera.',
    descEn: 'Sunlit glasshouse nurturing rare plants.',
    cost: 7000,
    prosperity: 135,
    size: 'lg',
  },
  {
    id: 'windmill',
    category: 'buildings',
    unlockLevel: 'B2',
    nameTr: 'Yel Değirmeni',
    nameEn: 'Windmill',
    descTr: 'Kanatları rüzgarla ağır ağır dönen ikonik değirmen.',
    descEn: 'Iconic stone windmill with turning sails.',
    cost: 8000,
    prosperity: 160,
    size: 'lg',
    animatedBehavior: 'spin',
  },

  // ================= C1 (Lingua Vadisi) =================
  {
    id: 'horse',
    category: 'animals',
    unlockLevel: 'C1',
    nameTr: 'Asil Çiftlik Atı',
    nameEn: 'Noble Horse',
    descTr: 'Vadide özgürce gezen kestane rengi asil at.',
    descEn: 'Chestnut horse grazing proudly in the valley.',
    cost: 12000,
    prosperity: 210,
    size: 'lg',
    animatedBehavior: 'graze',
  },
  {
    id: 'manor',
    category: 'buildings',
    unlockLevel: 'C1',
    nameTr: 'Büyük Kır Evi',
    nameEn: 'Grand Manor House',
    descTr: 'İki katlı, taş şömineli ve geniş verandalı kır köşkü.',
    descEn: 'Two-story stone & timber manor with glowing hearth.',
    cost: 15000,
    prosperity: 280,
    size: 'lg',
    animatedBehavior: 'smoke',
  },
  {
    id: 'fountain',
    category: 'decor',
    unlockLevel: 'C1',
    nameTr: 'Anıt Çeşme',
    nameEn: 'Grand Fountain',
    descTr: 'Vadinin kalbinde ışıldayan mermer park çeşmesi.',
    descEn: 'Marble fountain sparkling at the estate center.',
    cost: 18000,
    prosperity: 320,
    size: 'lg',
    animatedBehavior: 'water',
  },

  // ================= C2 (Ustalık Çiftliği) =================
  {
    id: 'golden_tree',
    category: 'plants',
    unlockLevel: 'C2',
    nameTr: 'Altın Bilgelik Ağacı',
    nameEn: 'Golden Wisdom Tree',
    descTr: 'C2 ustalığını simgeleyen nadir altın çiçekli ağaç.',
    descEn: 'Rare golden-blossom tree honoring C2 mastery.',
    cost: 24000,
    prosperity: 420,
    size: 'lg',
    animatedBehavior: 'sway',
  },
  {
    id: 'pavilion',
    category: 'buildings',
    unlockLevel: 'C2',
    nameTr: 'Ustalık Köşkü',
    nameEn: 'Mastery Pavilion',
    descTr: 'Lingua Vadisi’nin zirvesini taçlandıran prestij yapısı.',
    descEn: 'Prestigious lakeside pavilion crowning your valley.',
    cost: 35000,
    prosperity: 600,
    size: 'lg',
  },
];

export const FARM_CATALOG_MAP: Record<string, FarmCatalogItem> = Object.fromEntries(
  FARM_CATALOG.map((item) => [item.id, item]),
);

/**
 * Determines the unlocked farm CEFR tier based on learned vocabulary & profile level.
 */
export function getUnlockedFarmTier(
  words: VocabularyWord[],
  currentLevel: CEFRLevel = 'A1',
): {
  level: CEFRLevel;
  learnedTotal: number;
  nextLevel: CEFRLevel | null;
  nextRequirement: number;
} {
  const learnedTotal = words.filter((w) => w.srs.state === 'learned').length;
  const thresholds: { level: CEFRLevel; minLearned: number }[] = [
    { level: 'A1', minLearned: 0 },
    { level: 'A2', minLearned: 20 },
    { level: 'B1', minLearned: 60 },
    { level: 'B2', minLearned: 140 },
    { level: 'C1', minLearned: 250 },
    { level: 'C2', minLearned: 400 },
  ];

  let unlockedByLearned: CEFRLevel = 'A1';
  for (const th of thresholds) {
    if (learnedTotal >= th.minLearned) unlockedByLearned = th.level;
  }

  const level = CEFR_ORDER[currentLevel] > CEFR_ORDER[unlockedByLearned]
    ? currentLevel
    : unlockedByLearned;

  const idx = thresholds.findIndex((t) => t.level === level);
  const next = idx >= 0 && idx < thresholds.length - 1 ? thresholds[idx + 1] : null;

  return {
    level,
    learnedTotal,
    nextLevel: next ? next.level : null,
    nextRequirement: next ? next.minLearned : 400,
  };
}

export function isItemUnlocked(item: FarmCatalogItem, unlockedLevel: CEFRLevel): boolean {
  return CEFR_ORDER[unlockedLevel] >= CEFR_ORDER[item.unlockLevel];
}

export function getEstateRank(totalProsperity: number, isTr: boolean): string {
  if (totalProsperity < 45) return isTr ? 'A1 · İlk Adımlar' : 'A1 · First Steps';
  if (totalProsperity < 130) return isTr ? 'A2 · Küçük Çiftlik' : 'A2 · Cozy Farm';
  if (totalProsperity < 300) return isTr ? 'B1 · Gelişen Çiftlik' : 'B1 · Growing Farm';
  if (totalProsperity < 650) return isTr ? 'B2 · Huzurlu Vadi' : 'B2 · Peaceful Valley';
  if (totalProsperity < 1200) return isTr ? 'C1 · Lingua Vadisi' : 'C1 · Lingua Valley';
  return isTr ? 'C2 · Ustalık Çiftliği' : 'C2 · Mastery Estate';
}
