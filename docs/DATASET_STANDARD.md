# Lingua — Dataset JSON Şema Standardı (v1.0)

> Bu belge Lingua uygulamasındaki **7 öğrenme yolu** (Kelime, Dil Bilgisi, Konuşma, Okuma Atölyesi, Hata Defteri, Writing Studio, Listening Lab) için bağlayıcı veri standardıdır. Topic Map, bu yolların mevcut grammar/speaking/reading/writing/listening konularını seviye bazında toplayan bir toplu görünümdür; ayrı bir veri seti değildir.  
> Tüm veri setleri **A1'den C2'ye seviye bazlı modüler dosyalara** ayrılmıştır.  
> `src/core/linguaTypes.ts` TypeScript tipleri ve `scripts/build_and_validate_dataset.mjs` doğrulayıcısı ile **1-e-1 uyumludur**.

---

## 📁 Dizin Mimarisi (Seviye Bazlı Bölümleme)

```
public/datasets/
├── vocab/      (index.json + a1.json .. c2.json)
├── grammar/    (index.json + a1.json .. c2.json)
├── speaking/   (index.json + a1.json .. c2.json)
├── reading/    (index.json + a1.json .. c2.json)
├── mistakes/   (index.json + a1.json .. c2.json)
├── writing/    (index.json + a1.json .. c2.json; seviye dosyasında "tasks")
└── listening/  (index.json + a1.json .. c2.json; seviye dosyasında "items")
```

- Her klasördeki `index.json` meta veriyi (koleksiyonlar / kategoriler / seviye listesi) tutar.
- `a1.json` içindeki **her kayıt** `"level": "A1"` olmak zorundadır; doğrulayıcı çapraz seviye karışımını engeller.

---

## 1. Kelime Veri Seti (`public/datasets/vocab/{a1..c2}.json`)

### Üst Yapı
```jsonc
{
  "level": "A1",
  "words": [ /* WordEntry[] */ ]
}
```

### `WordEntry` Standart Alanları (Her kelimede ZORUNLU)

| Alan | Tip | Açıklama / Kural |
|---|---|---|
| `id` | `string` | Benzersiz ID (`en-core-001` veya `en-{kelime}-{seviye}`) |
| `word` | `string` | İngilizce kelime veya ifade (İngilizcesi) |
| `phonetic` | `string` | IPA telaffuz, `/.../` içinde |
| `level` | `CEFRLevel` | `'A1' \| 'A2' \| 'B1' \| 'B2' \| 'C1' \| 'C2'` |
| `partOfSpeech` | `PartOfSpeech` | `'noun' \| 'verb' \| 'adjective' \| 'adverb' \| 'preposition' \| 'pronoun' \| 'conjunction' \| 'determiner' \| 'interjection' \| 'phrasal' \| 'phrase' \| 'other'` |
| `domain` | `LearningDomain` | `'general' \| 'work' \| 'academic' \| 'tech' \| 'travel'` |
| `meanings` | `WordMeaning[]` | En az 1 (`primary`). Yan anlam (`secondary`) ve mecaz anlam (`figurative`) aynı dizide `senseType` ile işaretlenir. |
| `examples` | `WordExample[]` | **En az 2** cümle içi kullanım (`en`, `tr`, `register`, `highlight`) |
| `synonyms` | `string[]` | Eş anlamlılar (dizi her zaman var, gerçekte yoksa `[]`) |
| `antonyms` | `string[]` | Zıt anlamlılar (dizi her zaman var, yoksa `[]`) |
| `collocations` | `string[]` | Doğal kullanım kalıpları (en az 2–3) |
| `relatedWords` | `string[]` | Kelime ailesi / türevler (dizi her zaman var) |
| `grammar` | `WordGrammar` | **Her kelimede zorunlu** — `partOfSpeech`'e uygun blok (`noun`, `verb`, `adjective`, `adverb`, `other`) |
| `usageNotes` | `WordUsageNotes` | **Her kelimede zorunlu** — `{ turkishTrap, falseFriend, registerNote }` (`string \| null`) |
| `tags` | `string[]` | En az 1 etiket |

### Geriye Dönük Uyumlu Metadata (v1.0 eklentisi)

Aşağıdaki alanlar şema sürümünü değiştirmez; eski kayıtlarda bulunmayabilir. Doğrulayıcı alan mevcutsa tip ve değerlerini kontrol eder. Yeni üretimde her kelime girdisinde bulunmalıdır.

| Alan | Tip | Açıklama / Kural |
|---|---|---|
| `frequencyBand` | `'top1k' \| 'top2k' \| 'top3k' \| 'top5k' \| 'top10k' \| 'extended'` | Lingua'nın dahili kullanım sıklığı bandı. |
| `wordFamily` | `WordFamilyMeta` | `{ id, root, role, members }`; kök/türev/çekim ilişkisini temsil eder. |
| `usageGoal` | `'productive' \| 'receptive'` | Aktif üretim hedefi veya pasif tanıma hedefi. Kullanıcı ilerlemesiyle üzerine yazılabilir. |

`WordFamilyMeta` alt yapısı:

```jsonc
"wordFamily": {
  "id": "fam-create",          // "fam-{kök slug}"
  "root": "create",            // ailenin temel başlığı
  "role": "root",              // "root" | "inflection" | "derivation" | "compound" | "phrase"
  "members": ["create", "creation", "creative"]
}
```

Sıklık bandı Lingua'nın dahili sıklık sınıflandırmasıyla üretilir; CEFR seviyesi otomatik olarak değiştirilmez. `productive` ataması yüksek sıklık + düşük seviye + günlük/iş/travel bağlamına göre yapılır; ileri seviye ve düşük sıklıklı girdiler varsayılan olarak `receptive` kalır.

### `WordMeaning` Alt Yapısı
```jsonc
{
  "id": "m1",
  "senseType": "primary",     // "primary" (Temel) | "secondary" (Yan Anlam) | "figurative" (Mecaz Anlam)
  "tr": "Türkçe karşılık",
  "en": "Concise English definition",
  "register": "daily",        // "daily" | "formal" | "academic" | "technical"
  "context": null             // bağlam etiketi veya null (örn. "work", "idiomatic")
}
```

### `WordExample` Alt Yapısı
```jsonc
{
  "id": "e1",
  "en": "Sentence containing the target word.",
  "tr": "Cümlenin doğal Türkçe çevirisi.",
  "register": "daily",        // "daily" | "formal" | "academic" | "technical"
  "highlight": "target word"  // cümledeki odak ifade
}
```

### `WordGrammar` Blokları (`partOfSpeech`'e göre)
- **`noun`**: `{ "noun": { "plural": "...", "countable": true } }`
- **`verb` / `phrasal`**: `{ "verb": { "base": "...", "thirdPerson": "...", "pastSimple": "...", "pastParticiple": "...", "gerund": "...", "irregular": false, "phrasal": false } }`
  - Modal yardımcı fiillerde (`can`, `might`, `must`, `ought to` vb.) şema alanları yine doldurulur; kullanılmayan participle/gerund formları `—` ile işaretlenir, thirdPerson/pastSimple yalnızca gerçekten kullanılan biçimleri taşır.
- **`adjective`**: `{ "adjective": { "comparative": "...", "superlative": "..." } }`
- **`adverb`**: `{ "adverb": { "derivedFrom": "...|null", "position": "front|mid|end|flexible" } }`
- **`preposition` / `conjunction` / `pronoun` / `determiner` / `phrase` / `other`**: `{ "other": { "patternTr": "Kullanım kalıbı (Türkçe açıklama + kısa örnek)" } }`

### `WordUsageNotes`
```jsonc
"usageNotes": {
  "turkishTrap": "Türkçeden birebir çeviride yapılan hata varsa açıklama, yoksa null",
  "falseFriend": "Yanıltıcı benzer kelime varsa açıklama, yoksa null",
  "registerNote": "Resmiyet / kullanım alanı notu veya null"
}
```

---

## 2. Dil Bilgisi Veri Seti (`public/datasets/grammar/{a1..c2}.json`)

Her ders (`GrammarLesson`) şu alanların tamamını içermek **zorundadır**:
- `id` (`gram-{konu}-{seviye}`)
- `category` (`nounsArticles | pronounsDeterminers | verbsAuxiliaries | tenses | modals | adjectivesAdverbs | prepositions | sentenceForms | conditionals | passiveCausative | reportedSpeech | complexStructures`)
- `level` (`A1`–`C2`)
- `title` (İngilizce başlık) & `titleTr` (Türkçe başlık)
- `summaryTr` (Neden önemli / özet)
- `formula` (Tek bakışta yapı formülü)
- `rulesTr`: **En az 3** madde Türkçe kural
- `examples`: **En az 3** örnek (`en`, `tr`, `highlight`, `explanationTr`)
- `commonMistakes`: **En az 2** tipik hata (`wrong`, `right`, `whyTr`)
- `wordConnections`: **En az 3** ilişkili İngilizce kelime
- `quiz`: **En az 2** çoktan seçmeli soru (`prompt`, `options` [4 adet], `answerIndex` [0–3], `explanationTr`)

---

## 3. Konuşma Veri Seti (`public/datasets/speaking/{a1..c2}.json`)

Her modül (`SpeakingLesson`) şu alanların tamamını içermek **zorundadır**:
- `id` (`spk-{alan}-{seviye}`)
- `category` (`introductions | dailySituations | travelHousing | healthOfficial | workInterviews | meetingsDebate | techEngineering | fluencyPronunciation`)
- `level` (`A1`–`C2`)
- `title`, `titleTr`, `contextTr`
- `keyPhrases`: **En az 4** ifade (`en`, `tr`, `phonetic`, `register`, `tipTr`)
- `dialogue`: **En az 4** tur (`speaker`, `role`: `'self' | 'partner'`, `en`, `tr`, `noteTr`)
- `pronunciationFocus`: Zorunlu (`pattern`, `ipa`, `tipTr`, `words` en az 4 adet)
- `practicePrompts`: **En az 2** konuşma görevi (`promptTr`, `sampleAnswerEn`, `sampleAnswerTr`)

---

## 4. Hata Defteri (`public/datasets/mistakes/{a1..c2}.json`)

Her `MistakeEntry`:
- `id`, `category` (`grammar | vocabulary | collocation | spelling | preposition | tense`), `level` (`A1`–`C2`), `userText`, `correction`, `turkishEquivalent`, `explanationTr`

---

## 5. Okuma Atölyesi (`public/datasets/reading/{index,a1..c2}.json`)

### `index.json` Üst Yapısı

```jsonc
{
  "id": "lingua-reading",
  "version": 1,
  "levels": ["A1", "A2", "B1", "B2", "C1", "C2"],
  "totalTexts": 27,
  "note": "Reading Studio metinleri; tap-to-translate kelime anlamlarını vocab datasetinden çözer."
}
```

### Seviye Dosyaları

```jsonc
{
  "level": "A1",
  "texts": [ /* ReadingText[] */ ]
}
```

### `ReadingText` Standart Alanları (27 metnin tamamında ZORUNLU)

| Alan | Tip | Açıklama / Kural |
|---|---|---|
| `id` | `string` | Benzersiz metin ID'si (`read-{seviye}-{nn}`, örn. `read-a1-01`) |
| `level` | `CEFRLevel` | `'A1' \| 'A2' \| 'B1' \| 'B2' \| 'C1' \| 'C2'`; dosya seviyesiyle aynı olmalı |
| `title` | `string` | İngilizce metin başlığı |
| `titleTr` | `string` | Türkçe metin başlığı |
| `topic` | `string` | Konu etiketi (örn. `daily life`, `literature`) |
| `minutes` | `number` | Tahmini okuma süresi (doğrulayıcı zorunlu kılmaz; mevcut dosyalarda 2–7 dakika) |
| `paragraphs` | `string[]` | İngilizce paragraflar, en az 1 (mevcut metinlerde 2 paragraf) |
| `translations` | `string[]` | `paragraphs` ile aynı sıra ve uzunlukta Türkçe paragraf çevirileri (doğrulayıcı eşit uzunluk ister) |
| `focusWords` | `string[]` | Metinde odaklanılacak İngilizce kelimeler, en az 1; anlamlar vocab veri setinden çözülür |
| `focusGrammar` | `string[]` | İlgili dil bilgisi dersi ID'leri (örn. `gram-tenses-a1-present`); dizi her zaman var |
| `questions` | `ReadingQuestion[]` | Metin sonu soruları, en az 2 (mevcut metinlerde 2 soru) |

### `ReadingQuestion` Alt Yapısı

```jsonc
{
  "id": "q1",
  "promptTr": "Emma öğleden sonra ne yapar?",
  "optionsTr": ["Kitap okur.", "Domates satın alır.", "Trenle şehre gider."],
  "answerIndex": 0,   // 3 seçenekli soruda 0–2
  "explanationTr": "\"reads a book in the afternoon\" ifadesi öğleden sonraki eylemi anlatır."
}
```

| Alan | Tip | Açıklama / Kural |
|---|---|---|
| `id` | `string` | Metin içinde benzersiz soru ID'si (`q1`, `q2`, …) |
| `promptTr` | `string` | Türkçe soru metni |
| `optionsTr` | `string[]` | Türkçe seçenekler, en az 2 (mevcut dosyalarda 3 seçenek) |
| `answerIndex` | `number` | Doğru seçeneğin sıfır tabanlı indeksi; `0 ≤ answerIndex < optionsTr.length` (mevcut dosyalarda 0–2) |
| `explanationTr` | `string` | Doğru yanıtın Türkçe açıklaması |

> Not: Bu dosyalarda `estimatedMinutes`, `words`, `warmupTr`, `text`, `glossaries` veya `status` alanları **bulunmaz**. Süre `minutes`, metin `paragraphs`, çeviri `translations`, kelime anlamları ise vocab veri seti üzerinden karşılanır.

---

## 6. Writing Studio (`public/datasets/writing/{index,a1..c2}.json`)

### `index.json` Üst Yapısı

```jsonc
{
  "id": "lingua-writing",
  "version": 1,
  "levels": ["A1", "A2", "B1", "B2", "C1", "C2"],
  "categories": [ /* personal | everyday | workplace | academic | creative | digital */ ],
  "totalTasks": 72,
  "note": "Writing Studio görevleri; hedef kelimeler vocab, dilbilgisi referansları grammar veri setinden çözülür."
}
```

### Seviye Dosyaları

```jsonc
{
  "level": "A1",
  "tasks": [ /* WritingTask[] */ ]
}
```

Seviye başına **12 görev**, toplam **72 görev**. Seviye dosyasındaki dizi anahtarı `tasks`'tır; ilk 4 görev P7/P8'den, kalan 8 görev P9'dan gelir ve mevcut metinler değişmemiştir. A1'de P9'un ilk iki görevi `11`/`12`, diğerleri `05`–`10` kimliklerini kullanır.

### `WritingTask` Standart Alanları

| Alan | Tip | Açıklama / Kural |
|---|---|---|
| `id` | `string` | Benzersiz ID (`write-{seviye}-{nn}`, örn. `write-a1-01`) |
| `level` | `CEFRLevel` | Dosya seviyesiyle aynı olmalı |
| `category` | `string` | `personal \| everyday \| workplace \| academic \| creative \| digital` |
| `title`, `titleTr` | `string` | İngilizce ve Türkçe başlık |
| `topic` | `string` | Konu etiketi (örn. `introductions`) |
| `promptTr` | `string` | Türkçe yazma görevi |
| `structureTr` | `string[]` | En az 3 adımlı plan |
| `targetWords` | `number` | Pozitif tam sayı hedef kelime sayısı |
| `modelAnswerEn`, `modelAnswerTr` | `string` | Model cevap ve Türkçe karşılığı |
| `checklistTr` | `string[]` | En az 3 maddelik öz kontrol listesi |
| `focusWords` | `string[]` | En az 3 kelime; anlamlar vocab veri setinden çözülür |
| `focusGrammar` | `string[]` | En az 1 grammar dersi ID'si; grammar veri setinde var olmalı |
| `learningObjectiveTr`, `learningObjectiveEn`, `communicativeFunctionTr`, `communicativeFunctionEn` | `string` | Zorunlu 4 hedef alanı; boş olamaz |

> Writing akışı plan + öz kontrol + model cevap sunar; **otomatik yazma puanı** yoktur.

---

## 7. Listening Lab (`public/datasets/listening/{index,a1..c2}.json`)

### `index.json` Üst Yapısı

```jsonc
{
  "id": "lingua-listening",
  "version": 1,
  "levels": ["A1", "A2", "B1", "B2", "C1", "C2"],
  "categories": [ /* daily | travel | workplace | academic | media | service */ ],
  "totalTasks": 72,
  "note": "Listening Lab metinleri; ses cihaz TTS ile üretilir, sorular metindeki bilgiye dayanır."
}
```

### Seviye Dosyaları

```jsonc
{
  "level": "A1",
  "items": [ /* ListeningItem[] */ ]
}
```

Seviye başına **12 öğe**, toplam **72 öğe**. Seviye dosyasındaki dizi anahtarı `items`'tır; `index.json` alanı `totalTasks` olarak kalır. İlk 4 öğe P7/P8'den, kalan 8 öğe P9'dan gelir; mevcut metinler değişmemiştir. A1'de P9'un ilk iki öğesi `11`/`12`, diğerleri `05`–`10` kimliklerini kullanır.

### `ListeningItem` Standart Alanları

| Alan | Tip | Açıklama / Kural |
|---|---|---|
| `id` | `string` | Benzersiz ID (`listen-{seviye}-{nn}`, örn. `listen-a1-01`) |
| `level` | `CEFRLevel` | Dosya seviyesiyle aynı olmalı |
| `category` | `string` | `daily \| travel \| workplace \| academic \| media \| service` |
| `title`, `titleTr` | `string` | İngilizce ve Türkçe başlık |
| `topic` | `string` | Konu etiketi (örn. `morning routine`) |
| `transcript`, `transcriptTr` | `string` | İngilizce metin ve Türkçe çevirisi |
| `focusWords` | `string[]` | En az 3 kelime; anlamlar vocab veri setinden çözülür |
| `questions` | `ReadingQuestion[]` | Tam 2 soru (`id`, `promptTr`, `optionsTr` [3 adet], `answerIndex` [0–2], `explanationTr`) |
| `learningObjectiveTr`, `learningObjectiveEn`, `communicativeFunctionTr`, `communicativeFunctionEn` | `string` | Zorunlu 4 hedef alanı; boş olamaz |

> Ses dosyası dağıtılmaz: ses, `transcript`'ten cihaz TTS ile üretilir. **Otomatik telaffuz puanı** iddiası yoktur.

---

## 8. Theme Packs (`public/datasets/themes/{index,a1..c2}.json`)

```jsonc
// index.json
{
  "id": "lingua-themes",
  "version": 1,
  "levels": ["A1", "A2", "B1", "B2", "C1", "C2"],
  "totalThemes": 24,
  "note": "Lingua editorial theme. Not an official CEFR topic list and not an endorsement by the Council of Europe."
}
```

```jsonc
// a1.json
{
  "level": "A1",
  "themes": [{
    "id": "theme-a1-01", "level": "A1", "title": "…", "titleTr": "…",
    "summaryTr": "…", "objectiveTr": "…", "objectiveEn": "…", "icon": "user",
    "note": "…",
    "items": [{
      "module": "grammar | speaking | reading | writing | listening",
      "id": "gerçek ders kimliği", "title": "…", "titleTr": "…",
      "topic": "kategori veya konu", "learningObjectiveTr": "…"
    }]
  }]
}
```

Seviye başına **4 tema**, toplam **24 tema**. Seçiciler yayımlanmış modül
parçalarında çözümlenir; her `items[]` girdisi mevcut bir ders kimliğine
yönlendirir. Temalar Lingua editörel yollarıdır; resmî CEFR konu listesi veya
onayı değildir. Üretim: `node scripts/build_themes_dataset.mjs`.

---

## 9. Can-Do Self-Assessment (`public/datasets/cando/{index,a1..c2}.json`)

```jsonc
// index.json
{
  "id": "lingua-cando",
  "version": 1,
  "levels": ["A1", "A2", "B1", "B2", "C1", "C2"],
  "totalDescriptors": 36,
  "skills": ["understanding", "spokenInteraction", "spokenProduction", "writing", "mediation", "strategies"],
  "note": "Lingua can-do self-assessment only. English Profile informed wording; not an official CEFR descriptor list or endorsement, and never an automatic score."
}
```

```jsonc
// a1.json
{
  "level": "A1",
  "descriptors": [{
    "id": "cando-a1-01", "level": "A1", "skill": "understanding",
    "descriptorTr": "…", "descriptorEn": "…",
    "reflectionTr": "…", "reflectionEn": "…"
  }]
}
```

Seviye başına **6 ifade**, toplam **36 ifade**; her beceri seviyede bir kez
geçer. Kullanıcı seçimleri (`notYet` / `developing` / `confident`) yalnızca yerel
store'da tutulur ve isteğe bağlı yedek dosyasına dahil edilir; **otomatik puan,
seviye belgesi veya resmî onay üretilmez**. Üretim:
`node scripts/build_cando_dataset.mjs`.

---

## Doğrulama Komutu

```bash
node scripts/build_and_validate_dataset.mjs
```
Tüm 7 modülü (`vocab`, `grammar`, `speaking`, `reading`, `mistakes`, `writing`, `listening`) A1–C2 bazında tek komutta doğrular ve `data/validation-report.json` çıktısını üretir. Reading için ayrıca `focusWords` değerlerinin vocab üzerinden çözülebilirliğini, `focusGrammar` kimliklerinin grammar veri setinde varlığını ve bir sonraki seviye metninin (`read-<level>-01`) mevcudiyetini denetler; writing/listening kayıtlarında da hedef alanlar ve referanslar aynı kapıda kontrol edilir. Tema ve can-do parçaları kendi betiklerinde doğrulanır; birleşik kapı `node scripts/check_all.mjs` tüm üretim ve doğrulama adımlarını sırayla çalıştırır.

---

## Müfredat Referans Omurgası

Seviye etiketlerini denetlemek için kullanılan salt okunur referans dosyaları `data/reference/` altında tutulur:

- `data/reference/cefr-backbone-v1.json` — dahili seviye denetimi için kullanılan QA referansı; uygulamaya paketlenmez.
- `data/reference/missing-by-level.json` — seviye bazlı eksik kelime referansı.

İçerik kökeni ve lisans bilgisi `docs/CURRICULUM_ATTRIBUTION.md` dosyasındadır. Bu omurga yalnızca dahili karşılaştırma içindir; dağıtılan girdilerin anlam, örnek ve IPA alanları Lingua özgün üretimidir ve seviye etiketleri otomatik değiştirilmez.

```bash
node scripts/analyze_curriculum_gaps.mjs
```

Komut `data/curriculum-alignment-report.md` ve `data/curriculum-alignment.json` raporlarını yeniden üretir.
