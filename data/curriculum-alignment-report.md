# Lingua Müfredat Hizalaması Raporu

> Oluşturulma: 2026-11-28T11:11:33.035Z
> Kaynak dosyalar **değiştirilmedi**; bu rapor salt okunur karşılaştırmadır. Seviye etiketlerinde otomatik düzeltme yapılmaz.
> Üretim: `node scripts/analyze_curriculum_gaps.mjs` → `data/curriculum-alignment-report.md` + `data/curriculum-alignment.json`

## 1. Kaynak ve yöntem

- Omurga: `data/reference/cefr-backbone-v1.json` (9935 satır; `entries` dizisi).
- Eksik listesi referansı: `data/reference/missing-by-level.json` (7217 kayıt; seviye anahtarlı sözlük).
- Mevcut içerik: `public/datasets/vocab/{a1..c2}.json` (6053 kelime).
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
> - `en-pdf-101`–`en-pdf-2382`: 2.282 girdi yerel A1–A2 ve B1–B2 PDF listelerinden; Türkçe karşılıklar ve örnek cümleler kaynak metinden düzenlenmiştir.
> - `en-bb-001`–`en-bb-617`: 617 girdi `cefr-backbone-v1.json` içindeki eksik A1/C1/C2 başlıklarından seçilmiştir. İngilizce tanımlar WordNet'ten, Türkçe karşılıklar makine çevirisi destekli olarak üretilmiş ve örneklemelerle kontrol edilmiştir.

**Oxford 3000/5000:** Sağlanan omurgada Oxford üyelik bayrağı veya lisanslı Oxford listesi bulunmaz. Bu veriden Oxford 3000/5000 uyumu **doğrulanamaz**; ya lisanslı kaynak temin edilmeli ya da elle incelenmelidir. Bu rapor hiçbir kelimeye Oxford üyesi etiketi atamaz.

## 2. Mevcut kapsam

| Seviye | Vocab kelime | Grammar ders | Speaking ders | Omurga satır | Eksik listesi (referans) | Referanstan hâlâ eksik |
|---|---:|---:|---:|---:|---:|---:|
| A1 | 902 | 8 | 5 | 1164 | 541 | 75 |
| A2 | 1107 | 10 | 6 | 1411 | 877 | 431 |
| B1 | 1604 | 10 | 6 | 2446 | 1717 | 1066 |
| B2 | 1244 | 10 | 6 | 2778 | 2273 | 1853 |
| C1 | 692 | 6 | 4 | 1111 | 929 | 631 |
| C2 | 504 | 4 | 3 | 1025 | 880 | 589 |
| **Toplam** | **6053** | **48** | **30** | **9935** | **7217** | **4645** |

Grammar `status` dağılımı: {"(yok)":48}; speaking `status` dağılımı: {"(yok)":30}.
Kaynak pakette tüm dersler `status: "todo"` iskeleti olarak gelir; yukarıdaki sayımlar `public/datasets` içinde yayınlanmış dersleri esas alır.

Omurga kaynak dağılımı:

| Kaynak | Satır |
|---|---:|
| `cefrj-1.5` | 7799 |
| `octanove-c1c2-1.0` | 2136 |

## 3. Tam eşleşme ve farklar

- Tam eşleşen benzersiz `başlık|POS` çifti: **4771** (mevcut kelime 4771, omurga satır 4847).
- Mevcut vocab içinde omurgada olmayan: **1282 kelime / 1282 benzersiz çift**.
- Omurgada olup mevcut vocab’da olmayan: **5086 satır / 5003 benzersiz çift**.
- Seviye uyuşmazlığı: **1118 kombinasyon / 1109 farklı imza / 1091 çift**. Hiçbiri için seviye değiştirilmedi.

### 3.1 Mevcut vocab’da olup omurgada bulunmayanlar

Toplam 1282 benzersiz çift; ilk 40 öğe:

- `shoes` (noun, A1) — 1 kayıt
- `who` (conjunction, A1) — 1 kayıt
- `what` (conjunction, A1) — 1 kayıt
- `colour` (noun, A1) — 1 kayıt
- `favourite` (adjective, A1) — 1 kayıt
- `africa` (noun, A1) — 1 kayıt
- `all-right` (adjective, A1) — 1 kayıt
- `america` (noun, A1) — 1 kayıt
- `american` (adjective, A1) — 1 kayıt
- `at the moment` (other, A1) — 1 kayıt
- `ate` (verb, A1) — 1 kayıt
- `australia` (noun, A1) — 1 kayıt
- `balls` (noun, A1) — 1 kayıt
- `began` (verb, A1) — 1 kayıt
- `begun` (verb, A1) — 1 kayıt
- `born` (verb, A1) — 1 kayıt
- `bought` (verb, A1) — 1 kayıt
- `brazil` (noun, A1) — 1 kayıt
- `britain` (noun, A1) — 1 kayıt
- `british` (adjective, A1) — 1 kayıt
- `brought` (verb, A1) — 1 kayıt
- `built` (verb, A1) — 1 kayıt
- `bye-bye` (interjection, A1) — 1 kayıt
- `came` (verb, A1) — 1 kayıt
- `canada` (noun, A1) — 1 kayıt
- `centre` (noun, A1) — 1 kayıt
- `children` (noun, A1) — 1 kayıt
- `china` (noun, A1) — 1 kayıt
- `chinese` (adjective, A1) — 1 kayıt
- `christmas` (noun, A1) — 1 kayıt
- `come from` (other, A1) — 1 kayıt
- `come in` (other, A1) — 1 kayıt
- `congratulations` (interjection, A1) — 1 kayıt
- `drank` (verb, A1) — 1 kayıt
- `eighth` (adjective, A1) — 1 kayıt
- `england` (noun, A1) — 1 kayıt
- `english` (noun, A1) — 1 kayıt
- `europe` (noun, A1) — 1 kayıt
- `feet` (noun, A1) — 1 kayıt
- `felt` (verb, A1) — 1 kayıt
- _(…) 1242 kayıt daha; liste 40 öğeyle sınırlı._

### 3.2 Omurgada olup mevcut vocab’da bulunmayanlar

Seviye bazında satır sayıları (listeler en fazla 40 öğe; sayılar tamdır):

| Seviye | Omurga satır | Benzersiz çift |
|---|---:|---:|
| A1 | 171 | 171 |
| A2 | 514 | 514 |
| B1 | 1188 | 1188 |
| B2 | 1953 | 1953 |
| C1 | 658 | 644 |
| C2 | 602 | 596 |

#### A1 (171 satır)

- `a` (determiner) — cefrj-1.5
- `a.m.` (adverb) — cefrj-1.5
- `about` (adverb) — cefrj-1.5
- `above` (adverb) — cefrj-1.5
- `after` (preposition) — cefrj-1.5
- `all` (determiner) — cefrj-1.5
- `all` (pronoun) — cefrj-1.5
- `all right` (adverb) — cefrj-1.5
- `answer` (verb) — cefrj-1.5
- `any` (pronoun) — cefrj-1.5
- `around` (preposition) — cefrj-1.5
- `as` (preposition) — cefrj-1.5
- `back` (adverb) — cefrj-1.5
- `bear` (noun) — cefrj-1.5
- `before` (preposition) — cefrj-1.5
- `behind` (adverb) — cefrj-1.5
- `below` (adverb) — cefrj-1.5
- `best` (adverb) — cefrj-1.5
- `black` (noun) — cefrj-1.5
- `block` (noun) — cefrj-1.5
- `blow` (verb) — cefrj-1.5
- `blue` (noun) — cefrj-1.5
- `both` (adverb) — cefrj-1.5
- `both` (pronoun) — cefrj-1.5
- `brush` (verb) — cefrj-1.5
- `call` (noun) — cefrj-1.5
- `catch` (noun) — cefrj-1.5
- `change` (noun) — cefrj-1.5
- `check` (noun) — cefrj-1.5
- `climb` (noun) — cefrj-1.5
- `cold` (noun) — cefrj-1.5
- `color` (verb) — cefrj-1.5
- `contest` (noun) — cefrj-1.5
- `cook` (noun) — cefrj-1.5
- `copy` (noun) — cefrj-1.5
- `cover` (noun) — cefrj-1.5
- `cream` (noun) — cefrj-1.5
- `cry` (noun) — cefrj-1.5
- `dance` (noun) — cefrj-1.5
- `design` (noun) — cefrj-1.5
- _(…) 131 kayıt daha; liste 40 öğeyle sınırlı._

#### A2 (514 satır)

- `across` (adverb) — cefrj-1.5
- `act` (noun) — cefrj-1.5
- `addition` (noun) — cefrj-1.5
- `adult` (noun) — cefrj-1.5
- `advertisement` (noun) — cefrj-1.5
- `aged` (adjective) — cefrj-1.5
- `agent` (noun) — cefrj-1.5
- `ahead` (adverb) — cefrj-1.5
- `alarm clock` (noun) — cefrj-1.5
- `alone` (adjective) — cefrj-1.5
- `along` (preposition) — cefrj-1.5
- `alright` (adverb) — cefrj-1.5
- `amused` (adjective) — cefrj-1.5
- `amusement` (noun) — cefrj-1.5
- `angrily` (adverb) — cefrj-1.5
- `ankle` (noun) — cefrj-1.5
- `annoying` (adjective) — cefrj-1.5
- `another` (pronoun) — cefrj-1.5
- `anymore` (adverb) — cefrj-1.5
- `apart` (adverb) — cefrj-1.5
- `appearance` (noun) — cefrj-1.5
- `armchair` (noun) — cefrj-1.5
- `assistant` (adjective) — cefrj-1.5
- `astronaut` (noun) — cefrj-1.5
- `atom` (noun) — cefrj-1.5
- `attack` (verb) — cefrj-1.5
- `average` (noun) — cefrj-1.5
- `back` (adjective) — cefrj-1.5
- `bank` (verb) — cefrj-1.5
- `banking` (noun) — cefrj-1.5
- `barbecue` (noun) — cefrj-1.5
- `base` (noun) — cefrj-1.5
- `batch` (noun) — cefrj-1.5
- `beauty` (noun) — cefrj-1.5
- `before` (conjunction) — cefrj-1.5
- `behavior` (noun) — cefrj-1.5
- `being` (noun) — cefrj-1.5
- `belly` (noun) — cefrj-1.5
- `bend` (verb) — cefrj-1.5
- `better` (adverb) — cefrj-1.5
- _(…) 474 kayıt daha; liste 40 öğeyle sınırlı._

#### B1 (1188 satır)

- `abnormal` (adjective) — cefrj-1.5
- `aboard` (adverb) — cefrj-1.5
- `aborigine` (noun) — cefrj-1.5
- `above` (adjective) — cefrj-1.5
- `abundance` (noun) — cefrj-1.5
- `accessory` (noun) — cefrj-1.5
- `accidental` (adjective) — cefrj-1.5
- `account` (verb) — cefrj-1.5
- `accustom` (verb) — cefrj-1.5
- `ache` (noun) — cefrj-1.5
- `acknowledgment` (noun) — cefrj-1.5
- `acquaintance` (noun) — cefrj-1.5
- `act` (verb) — cefrj-1.5
- `addressee` (noun) — cefrj-1.5
- `admiration` (noun) — cefrj-1.5
- `adorable` (adjective) — cefrj-1.5
- `adverb` (noun) — cefrj-1.5
- `adverbial` (adjective) — cefrj-1.5
- `advert` (noun) — cefrj-1.5
- `adviser` (noun) — cefrj-1.5
- `aerobics` (noun) — cefrj-1.5
- `after` (conjunction) — cefrj-1.5
- `afterwards` (adverb) — cefrj-1.5
- `aid` (verb) — cefrj-1.5
- `air conditioning` (noun) — cefrj-1.5
- `air force` (noun) — cefrj-1.5
- `airline` (noun) — cefrj-1.5
- `alarm` (verb) — cefrj-1.5
- `alcoholic` (adjective) — cefrj-1.5
- `alike` (adverb) — cefrj-1.5
- `allergic` (adjective) — cefrj-1.5
- `aloud` (adverb) — cefrj-1.5
- `amazed` (adjective) — cefrj-1.5
- `amusing` (adjective) — cefrj-1.5
- `animated` (adjective) — cefrj-1.5
- `animation` (noun) — cefrj-1.5
- `annoyance` (noun) — cefrj-1.5
- `annoyed` (adjective) — cefrj-1.5
- `anti` (adjective) — cefrj-1.5
- `antique` (noun) — cefrj-1.5
- _(…) 1148 kayıt daha; liste 40 öğeyle sınırlı._

#### B2 (1953 satır)

- `abandoned` (adjective) — cefrj-1.5
- `abnormally` (adverb) — cefrj-1.5
- `aboriginal` (adjective) — cefrj-1.5
- `absentee` (noun) — cefrj-1.5
- `access` (verb) — cefrj-1.5
- `accessibility` (noun) — cefrj-1.5
- `accommodation` (noun) — cefrj-1.5
- `accusation` (noun) — cefrj-1.5
- `ache` (verb) — cefrj-1.5
- `achievable` (adjective) — cefrj-1.5
- `adaptable` (adjective) — cefrj-1.5
- `addict` (noun) — cefrj-1.5
- `addicted` (adjective) — cefrj-1.5
- `adequately` (adverb) — cefrj-1.5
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
- `ageless` (adjective) — cefrj-1.5
- `aggressively` (adverb) — cefrj-1.5
- `agonize` (verb) — cefrj-1.5
- `agony` (noun) — cefrj-1.5
- `aircraft` (noun) — cefrj-1.5
- `aircrew` (noun) — cefrj-1.5
- `alcoholic` (noun) — cefrj-1.5
- `alcoholism` (noun) — cefrj-1.5
- `alert` (verb) — cefrj-1.5
- `allegation` (noun) — cefrj-1.5
- `alphabetical` (adjective) — cefrj-1.5
- `altar` (noun) — cefrj-1.5
- `alternate` (verb) — cefrj-1.5
- `altitude` (noun) — cefrj-1.5
- `aluminum` (noun) — cefrj-1.5
- _(…) 1913 kayıt daha; liste 40 öğeyle sınırlı._

#### C1 (658 satır)

- `agonize` (verb) — octanove-c1c2-1.0
- `allegation` (noun) — octanove-c1c2-1.0
- `calf` (noun) — octanove-c1c2-1.0
- `cast` (verb) — octanove-c1c2-1.0
- `cast` (verb) — octanove-c1c2-1.0
- `conceivable` (adjective) — octanove-c1c2-1.0
- `dispensable` (adjective) — octanove-c1c2-1.0
- `drive` (noun) — octanove-c1c2-1.0
- `ecstasy` (noun) — octanove-c1c2-1.0
- `ecstatic` (adjective) — octanove-c1c2-1.0
- `imperative` (noun) — octanove-c1c2-1.0
- `jog` (verb) — octanove-c1c2-1.0
- `personification` (noun) — octanove-c1c2-1.0
- `recite` (verb) — octanove-c1c2-1.0
- `recollection` (noun) — octanove-c1c2-1.0
- `talkative` (adjective) — octanove-c1c2-1.0
- `tomb` (noun) — octanove-c1c2-1.0
- `withdrawal` (noun) — octanove-c1c2-1.0
- `timid` (adjective) — octanove-c1c2-1.0
- `marvel` (verb) — octanove-c1c2-1.0
- `organizational` (adjective) — octanove-c1c2-1.0
- `psychiatrist` (noun) — octanove-c1c2-1.0
- `psychiatric` (adjective) — octanove-c1c2-1.0
- `juvenile` (noun) — octanove-c1c2-1.0
- `juvenile` (adjective) — octanove-c1c2-1.0
- `trauma` (noun) — octanove-c1c2-1.0
- `traumatic` (adjective) — octanove-c1c2-1.0
- `revealing` (adjective) — octanove-c1c2-1.0
- `sanctity` (noun) — octanove-c1c2-1.0
- `norms` (noun) — octanove-c1c2-1.0
- `quirk` (noun) — octanove-c1c2-1.0
- `oddity` (noun) — octanove-c1c2-1.0
- `individuality` (noun) — octanove-c1c2-1.0
- `psyche` (noun) — octanove-c1c2-1.0
- `unconventional` (adjective) — octanove-c1c2-1.0
- `rally` (verb) — octanove-c1c2-1.0
- `resent` (verb) — octanove-c1c2-1.0
- `self-conscious` (adjective) — octanove-c1c2-1.0
- `wary` (adjective) — octanove-c1c2-1.0
- `stoke` (verb) — octanove-c1c2-1.0
- _(…) 618 kayıt daha; liste 40 öğeyle sınırlı._

#### C2 (602 satır)

- `abundance` (noun) — octanove-c1c2-1.0
- `accessibility` (noun) — octanove-c1c2-1.0
- `adorn` (verb) — octanove-c1c2-1.0
- `adversely` (adverb) — octanove-c1c2-1.0
- `attainment` (noun) — octanove-c1c2-1.0
- `barometer` (noun) — octanove-c1c2-1.0
- `cascade` (noun) — octanove-c1c2-1.0
- `catastrophic` (adjective) — octanove-c1c2-1.0
- `chronological` (adjective) — octanove-c1c2-1.0
- `circuit` (noun) — octanove-c1c2-1.0
- `converse` (noun) — octanove-c1c2-1.0
- `crystallize` (verb) — octanove-c1c2-1.0
- `familiarize` (verb) — octanove-c1c2-1.0
- `figurative` (adjective) — octanove-c1c2-1.0
- `glint` (noun) — octanove-c1c2-1.0
- `haven` (noun) — octanove-c1c2-1.0
- `hover` (verb) — octanove-c1c2-1.0
- `indulge` (verb) — octanove-c1c2-1.0
- `inert` (adjective) — octanove-c1c2-1.0
- `lark` (noun) — octanove-c1c2-1.0
- `lark` (noun) — octanove-c1c2-1.0
- `merger` (noun) — octanove-c1c2-1.0
- `outpatient` (noun) — octanove-c1c2-1.0
- `paralysis` (noun) — octanove-c1c2-1.0
- `paralyze` (verb) — octanove-c1c2-1.0
- `preoccupy` (verb) — octanove-c1c2-1.0
- `punctuality` (noun) — octanove-c1c2-1.0
- `retrospect` (noun) — octanove-c1c2-1.0
- `skim` (verb) — octanove-c1c2-1.0
- `soliloquy` (noun) — octanove-c1c2-1.0
- `strait` (noun) — octanove-c1c2-1.0
- `surge` (noun) — octanove-c1c2-1.0
- `tactile` (adjective) — octanove-c1c2-1.0
- `utilize` (verb) — octanove-c1c2-1.0
- `utter` (verb) — octanove-c1c2-1.0
- `vocalist` (noun) — octanove-c1c2-1.0
- `wax` (verb) — octanove-c1c2-1.0
- `wither` (verb) — octanove-c1c2-1.0
- `resin` (noun) — octanove-c1c2-1.0
- `tedium` (noun) — octanove-c1c2-1.0
- _(…) 562 kayıt daha; liste 40 öğeyle sınırlı._

### 3.3 Seviye uyuşmazlıkları (otomatik değişiklik yok)

Toplam 1109 farklı imza; ilk 60 öğe gösteriliyor.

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
| `advantageous` | adjective | C1 | C2 | octanove-c1c2-1.0 | 1 |
| `adventure` | noun | B1 | A2 | cefrj-1.5 | 1 |
| `adverse` | adjective | B2 | C2 | octanove-c1c2-1.0 | 1 |
| `advertising` | noun | B1 | A2 | cefrj-1.5 | 1 |
| `aesthetic` | adjective | B2 | C1 | octanove-c1c2-1.0 | 1 |
| `affection` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `afraid` | adjective | A2 | A1 | cefrj-1.5 | 1 |
| `agency` | noun | A2 | C2 | octanove-c1c2-1.0 | 1 |
| `agree` | verb | B1 | A1 | cefrj-1.5 | 1 |
| `aid` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `aim` | verb | B1 | B2 | cefrj-1.5 | 1 |
| `alarm` | noun | B1 | A2 | cefrj-1.5 | 1 |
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

_(…) 1049 imza daha; liste 60 öğeyle sınırlı._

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
| P0 | A1/A2 seviye uyuşmazlığı (acil inceleme) | 573 |
| P1 | Omurgadaki A1/A2 başlıkları mevcut vocab’da yok | 685 |
| P2 | Mevcut kelimelerde kalite sinyali | 0 |
| P3 | Omurgadaki B1/B2 başlıkları mevcut vocab’da yok | 3141 |
| P4 | Omurgadaki C1/C2 başlıkları (referans / ileri seviye) | 1240 |

### P0 — A1/A2 seviye uyuşmazlığı (acil inceleme) (573)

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
- `half` (determiner): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `march` (noun): A1 ↔ B1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga B1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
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
- `agency` (noun): A2 ↔ C2 / octanove-c1c2-1.0 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga C2 (octanove-c1c2-1.0). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `almost` (adverb): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `alone` (adverb): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `already` (adverb): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `amazing` (adjective): A2 ↔ B1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga B1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `angry` (adjective): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `article` (noun): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `attend` (verb): A2 ↔ B1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga B1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `automatically` (adverb): A2 ↔ C1 / octanove-c1c2-1.0 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga C1 (octanove-c1c2-1.0). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `awake` (adjective): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `back` (noun): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `beach` (noun): A2 ↔ A1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A2, omurga A1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- _(…) 533 kayıt daha; liste 40 öğeyle sınırlı._

### P1 — Omurgadaki A1/A2 başlıkları mevcut vocab’da yok (685)

- `'m` (verb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `'re` (verb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `'s` (verb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `a` (determiner, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `a.m.` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `about` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `above` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `after` (preposition, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `all` (determiner, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `all` (pronoun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `all right` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `answer` (verb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `any` (pronoun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `around` (preposition, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `as` (preposition, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `back` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `bear` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `before` (preposition, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `behind` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `below` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `best` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `black` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `block` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `blow` (verb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `blue` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `both` (adverb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `both` (pronoun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `brush` (verb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `call` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `catch` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `change` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `check` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `climb` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `cold` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `color` (verb, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `contest` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `cook` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `copy` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `cover` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- `cream` (noun, A1, cefrj-1.5) — Omurgada A1 / cefrj-1.5, mevcut vocab’da yok: A1/A2 temin önceliği. Yeni içerik yazılır, omurga seviyesi değiştirilmez.
- _(…) 645 kayıt daha; liste 40 öğeyle sınırlı._

### P2 — Mevcut kelimelerde kalite sinyali (0)


### P3 — Omurgadaki B1/B2 başlıkları mevcut vocab’da yok (3141)

- `abnormal` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `aboard` (adverb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `aborigine` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `above` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `abundance` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `accessory` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `accidental` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `account` (verb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `accustom` (verb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `ache` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `acknowledgment` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `acquaintance` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `act` (verb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `addressee` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `admiration` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `adorable` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `adverb` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `adverbial` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `advert` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `adviser` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `aerobics` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `after` (conjunction, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `afterwards` (adverb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `aid` (verb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `air conditioning` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `air force` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `airline` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `alarm` (verb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `alcoholic` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `alike` (adverb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `allergic` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `aloud` (adverb, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `amazed` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `amusing` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `animated` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `animation` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `annoyance` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `annoyed` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `anti` (adjective, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- `antique` (noun, B1, cefrj-1.5) — Omurgada B1 / cefrj-1.5, mevcut vocab’da yok: B1/B2 genişletme adayı.
- _(…) 3101 kayıt daha; liste 40 öğeyle sınırlı._

### P4 — Omurgadaki C1/C2 başlıkları (referans / ileri seviye) (1240)

- `aboard` (preposition, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `absolute` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `agonize` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `allegation` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `amateur` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `anchor` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `angle` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `apprentice` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `automatic` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `awe` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `bald` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `batter` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `blister` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `bloom` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `boast` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `bribe` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `brief` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `buffer` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `burst` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `calf` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `cast` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `chart` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `charter` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `chauffer` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `chill` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `class` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `clutch` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `clutter` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `commission` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `con` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `conceivable` (adjective, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `condition` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `contract` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `convict` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `craft` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `daydream` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `debut` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `demographic` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `dependent` (noun, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `desert` (verb, C1, octanove-c1c2-1.0) — Omurgada C1 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- _(…) 1200 kayıt daha; liste 40 öğeyle sınırlı._

## 7. Makine çıktısı

`data/curriculum-alignment.json`: sayımlar, karşılaştırma dizileri (her biri en fazla 500 öğe) ve gerekçeli kuyruk öğeleri (öncelik başına en fazla 500 öğe). Liste sınırları sayımları etkilemez.

