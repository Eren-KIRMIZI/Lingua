# Lingua Müfredat Hizalaması Raporu

> Oluşturulma: 2026-11-28T09:32:23.439Z
> Kaynak dosyalar **değiştirilmedi**; bu rapor salt okunur karşılaştırmadır. Seviye etiketlerinde otomatik düzeltme yapılmaz.
> Üretim: `node scripts/analyze_curriculum_gaps.mjs` → `data/curriculum-alignment-report.md` + `data/curriculum-alignment.json`

## 1. Kaynak ve yöntem

- Omurga: `data/reference/cefr-backbone-v1.json` (9935 satır; `entries` dizisi).
- Eksik listesi referansı: `data/reference/missing-by-level.json` (7217 kayıt; seviye anahtarlı sözlük).
- Mevcut içerik: `public/datasets/vocab/{a1..c2}.json` (3054 kelime).
- Kapsam sayımları: `public/datasets/grammar/{a1..c2}.json` ve `public/datasets/speaking/{a1..c2}.json` (ders sayıları).
- Eşleştirme anahtarı: **küçük harfe çevrilmiş ve trim edilmiş başlık + normalize edilmiş POS** (`headword|pos`).
- POS normalizasyonu: küçük harf/trim, yaygın kısaltmalar (`n`, `v`, `adj`, `adv`, `prep`, `phrasal verb`, …) standart etikete çevrilir; bilinmeyen/boş değer eşleştirmeye sokulmaz, "bozuk POS" olarak raporlanır.
- Yinelenen omurga kayıtları aynı anahtarda tutulur; tüm karşılaştırmalar bu yinelenen satırları da sayar, listelerde tekrar eden kayıtlar görünür.
- Yazarlık kuyruğunda özdeş yinelenen omurga satırları tek öğe olarak gösterilir; kuyruk sayımları bu tekilleştirmeyi esas alır.

### Kaynak atıf notu

Atıf dosyasından (`docs/CURRICULUM_ATTRIBUTION.md`) okunan kapsam: **CEFR-J v1.5 (A1–B2)** + **Octanove C1/C2 v1.0 (CC BY-SA 4.0)**.
> - **CEFR-J Wordlist v1.5** — Compiled by Yukio Tono, Tokyo University of Foreign Studies (Tono Laboratory, TUFS). http://www.cefr-j.org/download.html
> - **Octanove Vocabulary Profile C1/C2 v1.0** — Octanove Labs. **CC BY-SA 4.0** (https://creativecommons.org/licenses/by-sa/4.0/).
> Not: Lingua'daki anlam, örnek cümle ve açıklamalar bu kaynaklardan kopyalanmamıştır; seviye etiketleri için referans olarak kullanılmıştır.

**Oxford 3000/5000:** Sağlanan omurgada Oxford üyelik bayrağı veya lisanslı Oxford listesi bulunmaz. Bu veriden Oxford 3000/5000 uyumu **doğrulanamaz**; ya lisanslı kaynak temin edilmeli ya da elle incelenmelidir. Bu rapor hiçbir kelimeye Oxford üyesi etiketi atamaz.

## 2. Mevcut kapsam

| Seviye | Vocab kelime | Grammar ders | Speaking ders | Omurga satır | Eksik listesi (referans) | Referanstan hâlâ eksik |
|---|---:|---:|---:|---:|---:|---:|
| A1 | 321 | 8 | 5 | 1164 | 541 | 541 |
| A2 | 527 | 10 | 6 | 1411 | 877 | 877 |
| B1 | 751 | 10 | 6 | 2446 | 1717 | 1717 |
| B2 | 820 | 10 | 6 | 2778 | 2273 | 2273 |
| C1 | 407 | 6 | 4 | 1111 | 929 | 929 |
| C2 | 228 | 4 | 3 | 1025 | 880 | 880 |
| **Toplam** | **3054** | **48** | **30** | **9935** | **7217** | **7217** |

Grammar `status` dağılımı: {"(yok)":48}; speaking `status` dağılımı: {"(yok)":30}.
Kaynak pakette tüm dersler `status: "todo"` iskeleti olarak gelir; yukarıdaki sayımlar `public/datasets` içinde yayınlanmış dersleri esas alır.

Omurga kaynak dağılımı:

| Kaynak | Satır |
|---|---:|
| `cefrj-1.5` | 7799 |
| `octanove-c1c2-1.0` | 2136 |

## 3. Tam eşleşme ve farklar

- Tam eşleşen benzersiz `başlık|POS` çifti: **2228** (mevcut kelime 2228, omurga satır 2275).
- Mevcut vocab içinde omurgada olmayan: **826 kelime / 826 benzersiz çift**.
- Omurgada olup mevcut vocab’da olmayan: **7658 satır / 7546 benzersiz çift**.
- Seviye uyuşmazlığı: **1092 kombinasyon / 1083 farklı imza / 1065 çift**. Hiçbiri için seviye değiştirilmedi.

### 3.1 Mevcut vocab’da olup omurgada bulunmayanlar

Toplam 826 benzersiz çift; ilk 40 öğe:

- `shoes` (noun, A1) — 1 kayıt
- `who` (conjunction, A1) — 1 kayıt
- `what` (conjunction, A1) — 1 kayıt
- `colour` (noun, A1) — 1 kayıt
- `favourite` (adjective, A1) — 1 kayıt
- `get along with` (phrasal, A2) — 1 kayıt
- `run out of` (phrasal, A2) — 1 kayıt
- `set up` (phrasal, A2) — 1 kayıt
- `work out` (phrasal, A2) — 1 kayıt
- `groceries` (noun, A2) — 1 kayıt
- `neighbour` (noun, A2) — 1 kayıt
- `theatre` (noun, A2) — 1 kayıt
- `past` (noun, A2) — 1 kayıt
- `towards` (preposition, A2) — 1 kayıt
- `give back` (phrasal, A2) — 1 kayıt
- `put on` (phrasal, A2) — 1 kayıt
- `take off` (phrasal, A2) — 1 kayıt
- `turn on` (phrasal, A2) — 1 kayıt
- `turn off` (phrasal, A2) — 1 kayıt
- `look for` (phrasal, A2) — 1 kayıt
- `look after` (phrasal, A2) — 1 kayıt
- `get up` (phrasal, A2) — 1 kayıt
- `grow up` (phrasal, A2) — 1 kayıt
- `tidy up` (phrasal, A2) — 1 kayıt
- `fill in` (phrasal, A2) — 1 kayıt
- `practise` (verb, A2) — 1 kayıt
- `realise` (verb, A2) — 1 kayıt
- `bring up` (phrasal, B1) — 1 kayıt
- `carry out` (phrasal, B1) — 1 kayıt
- `come across` (phrasal, B1) — 1 kayıt
- `come up with` (phrasal, B1) — 1 kayıt
- `deal with` (phrasal, B1) — 1 kayıt
- `end up` (phrasal, B1) — 1 kayıt
- `look forward to` (phrasal, B1) — 1 kayıt
- `point out` (phrasal, B1) — 1 kayıt
- `put off` (phrasal, B1) — 1 kayıt
- `turn out` (phrasal, B1) — 1 kayıt
- `figure out` (phrasal, B1) — 1 kayıt
- `find out` (phrasal, B1) — 1 kayıt
- `give up` (phrasal, B1) — 1 kayıt
- _(…) 786 kayıt daha; liste 40 öğeyle sınırlı._

### 3.2 Omurgada olup mevcut vocab’da bulunmayanlar

Seviye bazında satır sayıları (listeler en fazla 40 öğe; sayılar tamdır):

| Seviye | Omurga satır | Benzersiz çift |
|---|---:|---:|
| A1 | 637 | 637 |
| A2 | 960 | 960 |
| B1 | 1839 | 1839 |
| B2 | 2373 | 2373 |
| C1 | 956 | 938 |
| C2 | 893 | 884 |

#### A1 (637 satır)

- `a` (determiner) — cefrj-1.5
- `a.m.` (adverb) — cefrj-1.5
- `about` (adverb) — cefrj-1.5
- `above` (adverb) — cefrj-1.5
- `action` (noun) — cefrj-1.5
- `activity` (noun) — cefrj-1.5
- `after` (preposition) — cefrj-1.5
- `ago` (adverb) — cefrj-1.5
- `airplane` (noun) — cefrj-1.5
- `album` (noun) — cefrj-1.5
- `all` (determiner) — cefrj-1.5
- `all` (pronoun) — cefrj-1.5
- `all right` (adjective) — cefrj-1.5
- `all right` (adverb) — cefrj-1.5
- `along` (adverb) — cefrj-1.5
- `am` (verb) — cefrj-1.5
- `an` (determiner) — cefrj-1.5
- `animal` (noun) — cefrj-1.5
- `another` (determiner) — cefrj-1.5
- `answer` (verb) — cefrj-1.5
- `any` (determiner) — cefrj-1.5
- `any` (pronoun) — cefrj-1.5
- `anybody` (pronoun) — cefrj-1.5
- `anyone` (pronoun) — cefrj-1.5
- `anything` (pronoun) — cefrj-1.5
- `april` (noun) — cefrj-1.5
- `apron` (noun) — cefrj-1.5
- `are` (verb) — cefrj-1.5
- `around` (preposition) — cefrj-1.5
- `art` (noun) — cefrj-1.5
- `as` (preposition) — cefrj-1.5
- `august` (noun) — cefrj-1.5
- `aunt` (noun) — cefrj-1.5
- `away` (adverb) — cefrj-1.5
- `back` (adverb) — cefrj-1.5
- `ball` (noun) — cefrj-1.5
- `band` (noun) — cefrj-1.5
- `bar` (noun) — cefrj-1.5
- `baseball` (noun) — cefrj-1.5
- `basketball` (noun) — cefrj-1.5
- _(…) 597 kayıt daha; liste 40 öğeyle sınırlı._

#### A2 (960 satır)

- `abroad` (adverb) — cefrj-1.5
- `across` (adverb) — cefrj-1.5
- `act` (noun) — cefrj-1.5
- `addition` (noun) — cefrj-1.5
- `adjective` (noun) — cefrj-1.5
- `adult` (adjective) — cefrj-1.5
- `adult` (noun) — cefrj-1.5
- `advertisement` (noun) — cefrj-1.5
- `affair` (noun) — cefrj-1.5
- `after` (adverb) — cefrj-1.5
- `aged` (adjective) — cefrj-1.5
- `agency` (noun) — cefrj-1.5
- `agent` (noun) — cefrj-1.5
- `ahead` (adverb) — cefrj-1.5
- `aisle` (noun) — cefrj-1.5
- `alarm` (noun) — cefrj-1.5
- `alarm clock` (noun) — cefrj-1.5
- `alive` (adjective) — cefrj-1.5
- `all` (adverb) — cefrj-1.5
- `alone` (adjective) — cefrj-1.5
- `along` (preposition) — cefrj-1.5
- `alright` (adjective) — cefrj-1.5
- `alright` (adverb) — cefrj-1.5
- `among` (preposition) — cefrj-1.5
- `amused` (adjective) — cefrj-1.5
- `amusement` (noun) — cefrj-1.5
- `angel` (noun) — cefrj-1.5
- `angrily` (adverb) — cefrj-1.5
- `ankle` (noun) — cefrj-1.5
- `anniversary` (noun) — cefrj-1.5
- `annoying` (adjective) — cefrj-1.5
- `another` (pronoun) — cefrj-1.5
- `anymore` (adverb) — cefrj-1.5
- `anyway` (adverb) — cefrj-1.5
- `anywhere` (adverb) — cefrj-1.5
- `apart` (adverb) — cefrj-1.5
- `appearance` (noun) — cefrj-1.5
- `area` (noun) — cefrj-1.5
- `armchair` (noun) — cefrj-1.5
- `armed` (adjective) — cefrj-1.5
- _(…) 920 kayıt daha; liste 40 öğeyle sınırlı._

#### B1 (1839 satır)

- `able` (adjective) — cefrj-1.5
- `abnormal` (adjective) — cefrj-1.5
- `aboard` (adverb) — cefrj-1.5
- `aborigine` (noun) — cefrj-1.5
- `above` (adjective) — cefrj-1.5
- `absent` (adjective) — cefrj-1.5
- `absolute` (adjective) — cefrj-1.5
- `abstract` (adjective) — cefrj-1.5
- `abundance` (noun) — cefrj-1.5
- `academy` (noun) — cefrj-1.5
- `accessory` (noun) — cefrj-1.5
- `accidental` (adjective) — cefrj-1.5
- `accidentally` (adverb) — cefrj-1.5
- `according to` (preposition) — cefrj-1.5
- `account` (verb) — cefrj-1.5
- `accountant` (noun) — cefrj-1.5
- `accurately` (adverb) — cefrj-1.5
- `accustom` (verb) — cefrj-1.5
- `ache` (noun) — cefrj-1.5
- `acknowledgment` (noun) — cefrj-1.5
- `acquaintance` (noun) — cefrj-1.5
- `act` (verb) — cefrj-1.5
- `actress` (noun) — cefrj-1.5
- `ad` (noun) — cefrj-1.5
- `addressee` (noun) — cefrj-1.5
- `admiration` (noun) — cefrj-1.5
- `adorable` (adjective) — cefrj-1.5
- `adverb` (noun) — cefrj-1.5
- `adverbial` (adjective) — cefrj-1.5
- `advert` (noun) — cefrj-1.5
- `adviser` (noun) — cefrj-1.5
- `aerobics` (noun) — cefrj-1.5
- `after` (conjunction) — cefrj-1.5
- `afterward` (adverb) — cefrj-1.5
- `afterwards` (adverb) — cefrj-1.5
- `aggressive` (adjective) — cefrj-1.5
- `agricultural` (adjective) — cefrj-1.5
- `agriculture` (noun) — cefrj-1.5
- `aid` (verb) — cefrj-1.5
- `air conditioning` (noun) — cefrj-1.5
- _(…) 1799 kayıt daha; liste 40 öğeyle sınırlı._

#### B2 (2373 satır)

- `abandoned` (adjective) — cefrj-1.5
- `abnormally` (adverb) — cefrj-1.5
- `aboriginal` (adjective) — cefrj-1.5
- `absentee` (noun) — cefrj-1.5
- `absurd` (adjective) — cefrj-1.5
- `access` (verb) — cefrj-1.5
- `accessibility` (noun) — cefrj-1.5
- `accommodation` (noun) — cefrj-1.5
- `accusation` (noun) — cefrj-1.5
- `ache` (verb) — cefrj-1.5
- `achievable` (adjective) — cefrj-1.5
- `acid` (noun) — cefrj-1.5
- `actively` (adverb) — cefrj-1.5
- `adaptable` (adjective) — cefrj-1.5
- `addict` (noun) — cefrj-1.5
- `addicted` (adjective) — cefrj-1.5
- `additionally` (adverb) — cefrj-1.5
- `adequately` (adverb) — cefrj-1.5
- `administrative` (adjective) — cefrj-1.5
- `admirable` (adjective) — cefrj-1.5
- `admiringly` (adverb) — cefrj-1.5
- `adopted` (adjective) — cefrj-1.5
- `adore` (verb) — cefrj-1.5
- `adorn` (verb) — cefrj-1.5
- `advance` (noun) — cefrj-1.5
- `advent` (noun) — cefrj-1.5
- `adventurous` (adjective) — cefrj-1.5
- `adversely` (adverb) — cefrj-1.5
- `affectionate` (adjective) — cefrj-1.5
- `affectionately` (adverb) — cefrj-1.5
- `affordable` (adjective) — cefrj-1.5
- `ageless` (adjective) — cefrj-1.5
- `aggressively` (adverb) — cefrj-1.5
- `agonize` (verb) — cefrj-1.5
- `agony` (noun) — cefrj-1.5
- `aircraft` (noun) — cefrj-1.5
- `aircrew` (noun) — cefrj-1.5
- `alcoholic` (noun) — cefrj-1.5
- `alcoholism` (noun) — cefrj-1.5
- `alert` (verb) — cefrj-1.5
- _(…) 2333 kayıt daha; liste 40 öğeyle sınırlı._

#### C1 (956 satır)

- `agonize` (verb) — octanove-c1c2-1.0
- `allegation` (noun) — octanove-c1c2-1.0
- `automatically` (adverb) — octanove-c1c2-1.0
- `calf` (noun) — octanove-c1c2-1.0
- `cast` (noun) — octanove-c1c2-1.0
- `cast` (verb) — octanove-c1c2-1.0
- `cast` (verb) — octanove-c1c2-1.0
- `conceivable` (adjective) — octanove-c1c2-1.0
- `dispensable` (adjective) — octanove-c1c2-1.0
- `drill` (noun) — octanove-c1c2-1.0
- `drive` (noun) — octanove-c1c2-1.0
- `ecstasy` (noun) — octanove-c1c2-1.0
- `ecstatic` (adjective) — octanove-c1c2-1.0
- `exotic` (adjective) — octanove-c1c2-1.0
- `humble` (adjective) — octanove-c1c2-1.0
- `imperative` (noun) — octanove-c1c2-1.0
- `jog` (verb) — octanove-c1c2-1.0
- `lap` (noun) — octanove-c1c2-1.0
- `personification` (noun) — octanove-c1c2-1.0
- `pupil` (noun) — octanove-c1c2-1.0
- `recite` (verb) — octanove-c1c2-1.0
- `recollection` (noun) — octanove-c1c2-1.0
- `resort` (noun) — octanove-c1c2-1.0
- `talkative` (adjective) — octanove-c1c2-1.0
- `tomb` (noun) — octanove-c1c2-1.0
- `wing` (noun) — octanove-c1c2-1.0
- `withdrawal` (noun) — octanove-c1c2-1.0
- `exterior` (noun) — octanove-c1c2-1.0
- `cloak` (noun) — octanove-c1c2-1.0
- `timid` (adjective) — octanove-c1c2-1.0
- `concur` (verb) — octanove-c1c2-1.0
- `avid` (adjective) — octanove-c1c2-1.0
- `marvel` (verb) — octanove-c1c2-1.0
- `enviable` (adverb) — octanove-c1c2-1.0
- `organizational` (adjective) — octanove-c1c2-1.0
- `psychiatrist` (noun) — octanove-c1c2-1.0
- `psychiatric` (adjective) — octanove-c1c2-1.0
- `clinical` (adjective) — octanove-c1c2-1.0
- `corps` (noun) — octanove-c1c2-1.0
- `forensic` (adjective) — octanove-c1c2-1.0
- _(…) 916 kayıt daha; liste 40 öğeyle sınırlı._

#### C2 (893 satır)

- `abundance` (noun) — octanove-c1c2-1.0
- `accessibility` (noun) — octanove-c1c2-1.0
- `adorn` (verb) — octanove-c1c2-1.0
- `adversely` (adverb) — octanove-c1c2-1.0
- `agency` (noun) — octanove-c1c2-1.0
- `attainment` (noun) — octanove-c1c2-1.0
- `barometer` (noun) — octanove-c1c2-1.0
- `cascade` (noun) — octanove-c1c2-1.0
- `catastrophic` (adjective) — octanove-c1c2-1.0
- `chronological` (adjective) — octanove-c1c2-1.0
- `circuit` (noun) — octanove-c1c2-1.0
- `converse` (noun) — octanove-c1c2-1.0
- `crystallize` (verb) — octanove-c1c2-1.0
- `dive` (noun) — octanove-c1c2-1.0
- `familiarize` (verb) — octanove-c1c2-1.0
- `figurative` (adjective) — octanove-c1c2-1.0
- `glint` (noun) — octanove-c1c2-1.0
- `haven` (noun) — octanove-c1c2-1.0
- `hover` (verb) — octanove-c1c2-1.0
- `indulge` (verb) — octanove-c1c2-1.0
- `inert` (adjective) — octanove-c1c2-1.0
- `lark` (noun) — octanove-c1c2-1.0
- `lark` (noun) — octanove-c1c2-1.0
- `mere` (adjective) — octanove-c1c2-1.0
- `merger` (noun) — octanove-c1c2-1.0
- `outpatient` (noun) — octanove-c1c2-1.0
- `paralysis` (noun) — octanove-c1c2-1.0
- `paralyze` (verb) — octanove-c1c2-1.0
- `phase` (noun) — octanove-c1c2-1.0
- `preoccupy` (verb) — octanove-c1c2-1.0
- `punctual` (adjective) — octanove-c1c2-1.0
- `punctuality` (noun) — octanove-c1c2-1.0
- `retrospect` (noun) — octanove-c1c2-1.0
- `skim` (verb) — octanove-c1c2-1.0
- `soliloquy` (noun) — octanove-c1c2-1.0
- `strait` (noun) — octanove-c1c2-1.0
- `surge` (noun) — octanove-c1c2-1.0
- `tactile` (adjective) — octanove-c1c2-1.0
- `utility` (noun) — octanove-c1c2-1.0
- `utilize` (verb) — octanove-c1c2-1.0
- _(…) 853 kayıt daha; liste 40 öğeyle sınırlı._

### 3.3 Seviye uyuşmazlıkları (otomatik değişiklik yok)

Toplam 1083 farklı imza; ilk 60 öğe gösteriliyor.

| Mevcut kelime | POS | Mevcut seviye | Omurga seviyesi | Kaynak | Tekrar |
|---|---|---|---|---|---:|
| `ability` | noun | B1 | A2 | cefrj-1.5 | 1 |
| `abolish` | verb | B2 | C2 | octanove-c1c2-1.0 | 1 |
| `above` | preposition | A2 | A1 | cefrj-1.5 | 1 |
| `abundant` | adjective | B2 | B1 | cefrj-1.5 | 1 |
| `abundant` | adjective | B2 | C2 | octanove-c1c2-1.0 | 1 |
| `accent` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `acceptable` | adjective | B1 | A2 | cefrj-1.5 | 1 |
| `acceptance` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `accessible` | adjective | B2 | B1 | cefrj-1.5 | 1 |
| `accomplish` | verb | B2 | B1 | cefrj-1.5 | 1 |
| `account` | noun | B1 | A2 | cefrj-1.5 | 1 |
| `accountability` | noun | B2 | C2 | octanove-c1c2-1.0 | 1 |
| `accuracy` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `achieve` | verb | B1 | A2 | cefrj-1.5 | 1 |
| `acknowledge` | verb | B2 | B1 | cefrj-1.5 | 1 |
| `acquire` | verb | B2 | B1 | cefrj-1.5 | 1 |
| `active` | adjective | A2 | B1 | cefrj-1.5 | 1 |
| `actor` | noun | A2 | A1 | cefrj-1.5 | 1 |
| `actual` | adjective | B1 | B2 | cefrj-1.5 | 1 |
| `add` | verb | A2 | A1 | cefrj-1.5 | 1 |
| `additional` | adjective | B1 | A2 | cefrj-1.5 | 1 |
| `address` | verb | B2 | B1 | cefrj-1.5 | 1 |
| `adhere` | verb | C1 | C2 | octanove-c1c2-1.0 | 1 |
| `adjust` | verb | B2 | A2 | cefrj-1.5 | 1 |
| `administration` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `admire` | verb | B1 | A2 | cefrj-1.5 | 1 |
| `admission` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `admit` | verb | B1 | A2 | cefrj-1.5 | 1 |
| `advanced` | adjective | B1 | A2 | cefrj-1.5 | 1 |
| `advantage` | noun | B1 | A2 | cefrj-1.5 | 1 |
| `adventure` | noun | B1 | A2 | cefrj-1.5 | 1 |
| `adverse` | adjective | B2 | C2 | octanove-c1c2-1.0 | 1 |
| `advertising` | noun | B1 | A2 | cefrj-1.5 | 1 |
| `aesthetic` | adjective | B2 | C1 | octanove-c1c2-1.0 | 1 |
| `affection` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `afraid` | adjective | A2 | A1 | cefrj-1.5 | 1 |
| `agree` | verb | B1 | A1 | cefrj-1.5 | 1 |
| `aid` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `aim` | verb | B1 | B2 | cefrj-1.5 | 1 |
| `align` | verb | B2 | C1 | octanove-c1c2-1.0 | 2 |
| `allowance` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `allude` | verb | C1 | C2 | octanove-c1c2-1.0 | 1 |
| `almost` | adverb | A2 | A1 | cefrj-1.5 | 1 |
| `alone` | adverb | A2 | A1 | cefrj-1.5 | 1 |
| `already` | adverb | A2 | A1 | cefrj-1.5 | 1 |
| `alter` | verb | B1 | B2 | cefrj-1.5 | 1 |
| `alternative` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `amazing` | adjective | A2 | B1 | cefrj-1.5 | 1 |
| `ambiguity` | noun | C1 | B2 | cefrj-1.5 | 1 |
| `ambition` | noun | B1 | A2 | cefrj-1.5 | 1 |
| `amplify` | verb | C1 | B2 | cefrj-1.5 | 1 |
| `amuse` | verb | B1 | B2 | cefrj-1.5 | 1 |
| `analysis` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `ancestor` | noun | B2 | A2 | cefrj-1.5 | 1 |
| `angle` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `angry` | adjective | A2 | A1 | cefrj-1.5 | 1 |
| `annoy` | verb | B1 | A2 | cefrj-1.5 | 1 |
| `anxious` | adjective | B1 | A2 | cefrj-1.5 | 1 |
| `apparently` | adverb | B1 | A2 | cefrj-1.5 | 1 |
| `appeal` | noun | B2 | B1 | cefrj-1.5 | 1 |

_(…) 1023 imza daha; liste 60 öğeyle sınırlı._

## 4. Omurga veri kalitesi

- Yinelenen `başlık|POS` çifti: **154** (313 satır; 159 fazla satır).
- Bozuk/geçersiz POS satırı: **2**.

### 4.1 Yinelenen çiftler (ilk 40)

- `abolish` (verb) — 2 kayıt, seviyeler B2/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `abundance` (noun) — 2 kayıt, seviyeler B1/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `abundant` (adjective) — 2 kayıt, seviyeler B1/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `accessibility` (noun) — 2 kayıt, seviyeler B2/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `adorn` (verb) — 2 kayıt, seviyeler B2/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `adverse` (adjective) — 2 kayıt, seviyeler B2/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `adversely` (adverb) — 2 kayıt, seviyeler B2/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `agency` (noun) — 2 kayıt, seviyeler A2/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `agonize` (verb) — 2 kayıt, seviyeler B2/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `allegation` (noun) — 2 kayıt, seviyeler B2/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `attainment` (noun) — 2 kayıt, seviyeler B2/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `audit` (noun) — 2 kayıt, seviyeler B2/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `automatically` (adverb) — 2 kayıt, seviyeler A2/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `barometer` (noun) — 2 kayıt, seviyeler B2/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `battery` (noun) — 2 kayıt, seviyeler A2/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `behind` (preposition) — 2 kayıt, seviyeler A1/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `calf` (noun) — 2 kayıt, seviyeler B1/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `cascade` (noun) — 2 kayıt, seviyeler B2/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `cast` (noun) — 2 kayıt, seviyeler B2/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `cast` (verb) — 3 kayıt, seviyeler B2/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `catastrophic` (adjective) — 2 kayıt, seviyeler B2/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `chronological` (adjective) — 2 kayıt, seviyeler B1/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `circuit` (noun) — 2 kayıt, seviyeler B2/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `commission` (noun) — 3 kayıt, seviyeler B2/C1/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `complexity` (noun) — 2 kayıt, seviyeler B2/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `conceivable` (adjective) — 2 kayıt, seviyeler B2/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `conceive` (verb) — 2 kayıt, seviyeler B2/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `converse` (noun) — 2 kayıt, seviyeler B2/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `crystallize` (verb) — 2 kayıt, seviyeler B2/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `curriculum` (noun) — 2 kayıt, seviyeler B1/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `deficit` (noun) — 2 kayıt, seviyeler B2/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `diligence` (noun) — 2 kayıt, seviyeler B1/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `diligent` (adjective) — 2 kayıt, seviyeler B1/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `dispensable` (adjective) — 2 kayıt, seviyeler B2/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `dive` (noun) — 2 kayıt, seviyeler B1/C2, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `drill` (noun) — 2 kayıt, seviyeler A2/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `drive` (noun) — 2 kayıt, seviyeler A1/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `drive` (verb) — 2 kayıt, seviyeler A2/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `ecstasy` (noun) — 2 kayıt, seviyeler B1/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- `ecstatic` (adjective) — 2 kayıt, seviyeler B2/C1, kaynaklar cefrj-1.5/octanove-c1c2-1.0
- _(…) 114 kayıt daha; liste 40 öğeyle sınırlı._

### 4.2 Bozuk POS satırları

- `batter` — POS: (boş), seviye: C1, kaynak: octanove-c1c2-1.0 (POS boş)
- `remonstrate` — POS: vern, seviye: C2, kaynak: octanove-c1c2-1.0 (geçersiz POS: vern)

## 5. Kalite sinyalleri

Örnek sayısı < 2, IPA yok veya anlam yok sinyali taşıyan mevcut kelime: **0**. İlk 40 öğe:


## 6. Öncelikli yazarlık kuyruğu

Kuyruk yalnızca öneridir; hiçbir seviye otomatik değiştirilmez. Sıralama: P0 → P4.

| Öncelik | Gerekçe | Öğe sayısı |
|---|---|---:|
| P0 | A1/A2 seviye uyuşmazlığı (acil inceleme) | 565 |
| P1 | Omurgadaki A1/A2 başlıkları mevcut vocab’da yok | 1597 |
| P2 | Mevcut kelimelerde kalite sinyali | 0 |
| P3 | Omurgadaki B1/B2 başlıkları mevcut vocab’da yok | 4212 |
| P4 | Omurgadaki C1/C2 başlıkları (referans / ileri seviye) | 1822 |

### P0 — A1/A2 seviye uyuşmazlığı (acil inceleme) (565)

- `call` (verb): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `cheap` (adjective): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `country` (noun): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `decide` (verb): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `drive` (verb): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `drive` (verb): A1 ↔ C1 / octanove-c1c2-1.0 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga C1 (octanove-c1c2-1.0). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `during` (preposition): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `early` (adjective): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `explain` (verb): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `film` (noun): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `foot` (noun): A1 ↔ B1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga B1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `need` (verb): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `pharmacy` (noun): A1 ↔ B1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga B1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `plane` (noun): A1 ↔ C2 / octanove-c1c2-1.0 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga C2 (octanove-c1c2-1.0). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `rich` (adjective): A1 ↔ C1 / octanove-c1c2-1.0 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga C1 (octanove-c1c2-1.0). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `safe` (adjective): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `salt` (noun): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `stand` (verb): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `thirsty` (adjective): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `understand` (verb): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `university` (noun): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `above` (preposition): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `active` (adjective): A2 ↔ B1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga B1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `actor` (noun): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `add` (verb): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `afraid` (adjective): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `almost` (adverb): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `alone` (adverb): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `already` (adverb): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `amazing` (adjective): A2 ↔ B1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga B1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `angry` (adjective): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `article` (noun): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `attend` (verb): A2 ↔ B1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga B1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `awake` (adjective): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `back` (noun): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `beach` (noun): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `beautifully` (adverb): A2 ↔ B1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga B1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `become` (verb): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `begin` (verb): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `behave` (verb): A2 ↔ B1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga B1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- _(…) 525 kayıt daha; liste 40 öğeyle sınırlı._

### P1 — Omurgadaki A1/A2 başlıkları mevcut vocab’da yok (1597)

- `'m` (verb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `'re` (verb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `'s` (verb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `a` (determiner, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `a.m.` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `about` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `above` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `action` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `activity` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `after` (preposition, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `ago` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `airplane` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `album` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `all` (determiner, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `all` (pronoun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `all right` (adjective, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `all right` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `along` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `am` (verb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `an` (determiner, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `animal` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `another` (determiner, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `answer` (verb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `any` (determiner, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `any` (pronoun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `anybody` (pronoun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `anyone` (pronoun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `anything` (pronoun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `april` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `apron` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `are` (verb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `around` (preposition, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `art` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `as` (preposition, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `august` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `aunt` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `away` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `back` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `ball` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `band` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- _(…) 1557 kayıt daha; liste 40 öğeyle sınırlı._

### P2 — Mevcut kelimelerde kalite sinyali (0)


### P3 — Omurgadaki B1/B2 başlıkları mevcut vocab’da yok (4212)

- `able` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `abnormal` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `aboard` (adverb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `aborigine` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `above` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `absent` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `absolute` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `abstract` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `abundance` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `academy` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `accessory` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `accidental` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `accidentally` (adverb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `according to` (preposition, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `account` (verb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `accountant` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `accurately` (adverb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `accustom` (verb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `ache` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `acknowledgment` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `acquaintance` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `act` (verb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `actress` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `ad` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `addressee` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `admiration` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `adorable` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `adverb` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `adverbial` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `advert` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `adviser` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `aerobics` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `after` (conjunction, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `afterward` (adverb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `afterwards` (adverb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `aggressive` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `agricultural` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `agriculture` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `aid` (verb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `air conditioning` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- _(…) 4172 kayıt daha; liste 40 öğeyle sınırlı._

### P4 — Omurgadaki C1/C2 başlıkları (referans / ileri seviye) (1822)

- `aboard` (preposition, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `abound` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `absolute` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `accustomed` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `acidic` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `acoustic` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `acoustically` (adverb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `acoustics` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `acre` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `adjoin` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `adjoining` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `adjustable` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `adrenaline` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `advantageous` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `advisory` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `aesthetically` (adverb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `agonize` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `agreeable` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `aimless` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `aimlessly` (adverb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `alienate` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `alignment` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `allegation` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `allege` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `altruism` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `altruistic` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `amateur` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `amateur` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `amid` (preposition, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `amplification` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `amply` (adverb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `anchor` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `anchored` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `angle` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `animatedly` (adverb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `anthropologist` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `anthropology` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `anticlimactic` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `antics` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `antiquated` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- _(…) 1782 kayıt daha; liste 40 öğeyle sınırlı._

## 7. Makine çıktısı

`data/curriculum-alignment.json`: sayımlar, karşılaştırma dizileri (her biri en fazla 500 öğe) ve gerekçeli kuyruk öğeleri (öncelik başına en fazla 500 öğe). Liste sınırları sayımları etkilemez.

