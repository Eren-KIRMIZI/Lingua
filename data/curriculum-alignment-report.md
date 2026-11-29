# Lingua Müfredat Hizalaması Raporu

> Oluşturulma: 2026-11-29T21:30:30.569Z
> Kaynak dosyalar **değiştirilmedi**; bu rapor salt okunur karşılaştırmadır. Seviye etiketlerinde otomatik düzeltme yapılmaz.
> Üretim: `node scripts/analyze_curriculum_gaps.mjs` → `data/curriculum-alignment-report.md` + `data/curriculum-alignment.json`

## 1. Kaynak ve yöntem

- Omurga: `data/reference/cefr-backbone-v1.json` (9935 satır; `entries` dizisi).
- Eksik listesi referansı: `data/reference/missing-by-level.json` (7217 kayıt; seviye anahtarlı sözlük).
- Mevcut içerik: `public/datasets/vocab/{a1..c2}.json` (29323 kelime).
- Kapsam sayımları: `public/datasets/grammar/{a1..c2}.json` ve `public/datasets/speaking/{a1..c2}.json` (ders sayıları).
- Eşleştirme anahtarı: **küçük harfe çevrilmiş ve trim edilmiş başlık + normalize edilmiş POS** (`headword|pos`).
- POS normalizasyonu: küçük harf/trim, yaygın kısaltmalar (`n`, `v`, `adj`, `adv`, `prep`, `phrasal verb`, …) standart etikete çevrilir; bilinmeyen/boş değer eşleştirmeye sokulmaz, "bozuk POS" olarak raporlanır.
- Yinelenen omurga kayıtları aynı anahtarda tutulur; tüm karşılaştırmalar bu yinelenen satırları da sayar, listelerde tekrar eden kayıtlar görünür.
- Yazarlık kuyruğunda özdeş yinelenen omurga satırları tek öğe olarak gösterilir; kuyruk sayımları bu tekilleştirmeyi esas alır.
### Seviye denetimi notu

Seviye karşılaştırması yalnızca dahili bir QA referansı üzerinden yapılır; bu dosya uygulamaya paketlenmez ve dağıtılan veri setinin parçası değildir.
Dağıtılan tanım, örnek cümle ve collocation metinlerinin tamamı Lingua özgün yazımıdır; atıf veya lisans yükümlülüğü yoktur.

## 2. Mevcut kapsam

| Seviye | Vocab kelime | Grammar ders | Speaking ders | Writing görev | Listening metin | Omurga satır | Eksik listesi (referans) | Referanstan hâlâ eksik |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A1 | 1247 | 16 | 12 | 2 | 2 | 1164 | 541 | 0 |
| A2 | 1788 | 18 | 14 | 2 | 2 | 1411 | 877 | 0 |
| B1 | 3021 | 20 | 15 | 2 | 2 | 2446 | 1717 | 0 |
| B2 | 3439 | 21 | 15 | 2 | 2 | 2778 | 2273 | 0 |
| C1 | 2050 | 18 | 13 | 2 | 2 | 1111 | 929 | 1 |
| C2 | 17778 | 16 | 12 | 2 | 2 | 1025 | 880 | 97 |
| **Toplam** | **29323** | **109** | **81** | **12** | **12** | **9935** | **7217** | **98** |

Grammar `status` dağılımı: {"(yok)":109}; speaking `status` dağılımı: {"(yok)":81}.
Kaynak pakette tüm dersler `status: "todo"` iskeleti olarak gelir; yukarıdaki sayımlar `public/datasets` içinde yayınlanmış dersleri esas alır.

Omurga kaynak dağılımı:

| Kaynak | Satır |
|---|---:|
| `cefrj-1.5` | 7799 |
| `octanove-c1c2-1.0` | 2136 |

## 3. Tam eşleşme ve farklar

- Tam eşleşen benzersiz `başlık|POS` çifti: **9668** (mevcut kelime 9668, omurga satır 9824).
- Mevcut vocab içinde omurgada olmayan: **19655 kelime / 19655 benzersiz çift**.
- Omurgada olup mevcut vocab’da olmayan: **109 satır / 106 benzersiz çift**.
- Seviye uyuşmazlığı: **1193 kombinasyon / 1182 farklı imza / 1165 çift**. Hiçbiri için seviye değiştirilmedi.

### 3.1 Mevcut vocab’da olup omurgada bulunmayanlar

Toplam 19655 benzersiz çift; ilk 40 öğe:

- `between` (adverb, A1) — 1 kayıt
- `shoes` (noun, A1) — 1 kayıt
- `young` (noun, A1) — 1 kayıt
- `at` (noun, A1) — 1 kayıt
- `or` (noun, A1) — 1 kayıt
- `but` (adverb, A1) — 1 kayıt
- `who` (noun, A1) — 1 kayıt
- `what` (conjunction, A1) — 1 kayıt
- `why` (noun, A1) — 1 kayıt
- `colour` (noun, A1) — 1 kayıt
- `favourite` (adjective, A1) — 1 kayıt
- `africa` (noun, A1) — 1 kayıt
- `all-right` (adjective, A1) — 1 kayıt
- `america` (noun, A1) — 1 kayıt
- `american` (adjective, A1) — 1 kayıt
- `an` (noun, A1) — 1 kayıt
- `another` (adjective, A1) — 1 kayıt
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
- `broken` (verb, A1) — 1 kayıt
- `brought` (verb, A1) — 1 kayıt
- `built` (verb, A1) — 1 kayıt
- `by` (adverb, A1) — 1 kayıt
- `bye-bye` (noun, A1) — 1 kayıt
- `came` (verb, A1) — 1 kayıt
- `canada` (noun, A1) — 1 kayıt
- `centre` (noun, A1) — 1 kayıt
- `children` (noun, A1) — 1 kayıt
- `china` (noun, A1) — 1 kayıt
- `chinese` (adjective, A1) — 1 kayıt
- `christmas` (noun, A1) — 1 kayıt
- _(…) 19615 kayıt daha; liste 40 öğeyle sınırlı._

### 3.2 Omurgada olup mevcut vocab’da bulunmayanlar

Seviye bazında satır sayıları (listeler en fazla 40 öğe; sayılar tamdır):

| Seviye | Omurga satır | Benzersiz çift |
|---|---:|---:|
| A1 | 0 | 0 |
| A2 | 0 | 0 |
| B1 | 0 | 0 |
| B2 | 0 | 0 |
| C1 | 0 | 0 |
| C2 | 109 | 106 |

#### A1 (0 satır)


#### A2 (0 satır)


#### B1 (0 satır)


#### B2 (0 satır)


#### C1 (0 satır)


#### C2 (109 satır)

- `marvel` (noun) — octanove-c1c2-1.0
- `quirk` (verb) — octanove-c1c2-1.0
- `individualism` (noun) — octanove-c1c2-1.0
- `metalled` (adjective) — octanove-c1c2-1.0
- `brief` (noun) — octanove-c1c2-1.0
- `blight` (verb) — octanove-c1c2-1.0
- `brood` (noun) — octanove-c1c2-1.0
- `poise` (verb) — octanove-c1c2-1.0
- `minster` (verb) — octanove-c1c2-1.0
- `ally` (verb) — octanove-c1c2-1.0
- `derelict` (noun) — octanove-c1c2-1.0
- `materialism` (noun) — octanove-c1c2-1.0
- `utter` (adjective) — octanove-c1c2-1.0
- `echo` (noun) — octanove-c1c2-1.0
- `blitz` (noun) — octanove-c1c2-1.0
- `exact` (verb) — octanove-c1c2-1.0
- `repute` (noun) — octanove-c1c2-1.0
- `articulate` (adjective) — octanove-c1c2-1.0
- `spuriously` (adverb) — octanove-c1c2-1.0
- `posture` (verb) — octanove-c1c2-1.0
- `posture` (verb) — octanove-c1c2-1.0
- `voracity` (noun) — octanove-c1c2-1.0
- `repose` (noun) — octanove-c1c2-1.0
- `pluck` (noun) — octanove-c1c2-1.0
- `graft` (noun) — octanove-c1c2-1.0
- `idle` (verb) — octanove-c1c2-1.0
- `habitation` (noun) — octanove-c1c2-1.0
- `modernism` (noun) — octanove-c1c2-1.0
- `diffuse` (verb) — octanove-c1c2-1.0
- `egalitarian` (noun) — octanove-c1c2-1.0
- `materialize` (verb) — octanove-c1c2-1.0
- `pervasiveness` (noun) — octanove-c1c2-1.0
- `secure` (verb) — octanove-c1c2-1.0
- `plum` (adjective) — octanove-c1c2-1.0
- `notoriously` (adverb) — octanove-c1c2-1.0
- `prostrate` (adjective) — octanove-c1c2-1.0
- `haphazardly` (adverb) — octanove-c1c2-1.0
- `mold` (verb) — octanove-c1c2-1.0
- `audit` (verb) — octanove-c1c2-1.0
- `extracurricular` (noun) — octanove-c1c2-1.0
- _(…) 69 kayıt daha; liste 40 öğeyle sınırlı._

### 3.3 Seviye uyuşmazlıkları (otomatik değişiklik yok)

Toplam 1182 farklı imza; ilk 60 öğe gösteriliyor.

| Mevcut kelime | POS | Mevcut seviye | Omurga seviyesi | Kaynak | Tekrar |
|---|---|---|---|---|---:|
| `ability` | noun | B1 | A2 | cefrj-1.5 | 1 |
| `abolish` | verb | B2 | C2 | octanove-c1c2-1.0 | 1 |
| `above` | preposition | A2 | A1 | cefrj-1.5 | 1 |
| `abundance` | noun | B1 | C2 | octanove-c1c2-1.0 | 1 |
| `abundant` | adjective | B2 | B1 | cefrj-1.5 | 1 |
| `abundant` | adjective | B2 | C2 | octanove-c1c2-1.0 | 1 |
| `accent` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `acceptable` | adjective | B1 | A2 | cefrj-1.5 | 1 |
| `acceptance` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `accessibility` | noun | B2 | C2 | octanove-c1c2-1.0 | 1 |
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
| `adorn` | verb | B2 | C2 | octanove-c1c2-1.0 | 1 |
| `advantage` | noun | B1 | A2 | cefrj-1.5 | 1 |
| `advantageous` | adjective | C1 | C2 | octanove-c1c2-1.0 | 1 |
| `adventure` | noun | B1 | A2 | cefrj-1.5 | 1 |
| `adverse` | adjective | B2 | C2 | octanove-c1c2-1.0 | 1 |
| `adversely` | adverb | B2 | C2 | octanove-c1c2-1.0 | 1 |
| `advertising` | noun | B1 | A2 | cefrj-1.5 | 1 |
| `aesthetic` | adjective | B2 | C1 | octanove-c1c2-1.0 | 1 |
| `affection` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `afraid` | adjective | A2 | A1 | cefrj-1.5 | 1 |
| `agency` | noun | A2 | C2 | octanove-c1c2-1.0 | 1 |
| `agonize` | verb | B2 | C1 | octanove-c1c2-1.0 | 1 |
| `agree` | verb | B1 | A1 | cefrj-1.5 | 1 |
| `aid` | noun | B2 | B1 | cefrj-1.5 | 1 |
| `aim` | verb | B1 | B2 | cefrj-1.5 | 1 |
| `alarm` | noun | B1 | A2 | cefrj-1.5 | 1 |
| `align` | verb | B2 | C1 | octanove-c1c2-1.0 | 2 |
| `allegation` | noun | B2 | C1 | octanove-c1c2-1.0 | 1 |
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

_(…) 1122 imza daha; liste 60 öğeyle sınırlı._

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
| P0 | A1/A2 seviye uyuşmazlığı (acil inceleme) | 583 |
| P1 | Omurgadaki A1/A2 başlıkları mevcut vocab’da yok | 0 |
| P2 | Mevcut kelimelerde kalite sinyali | 0 |
| P3 | Omurgadaki B1/B2 başlıkları mevcut vocab’da yok | 0 |
| P4 | Omurgadaki C1/C2 başlıkları (referans / ileri seviye) | 106 |

### P0 — A1/A2 seviye uyuşmazlığı (acil inceleme) (583)

- `cheap` (adjective): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `country` (noun): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `decide` (verb): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `drive` (noun): A1 ↔ C1 / octanove-c1c2-1.0 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga C1 (octanove-c1c2-1.0). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `during` (preposition): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `early` (adjective): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `explain` (verb): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `film` (noun): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `foot` (noun): A1 ↔ B1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga B1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `front` (noun): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `green` (noun): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `half` (determiner): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `it` (noun): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `march` (noun): A1 ↔ B1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga B1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `need` (verb): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `pharmacy` (noun): A1 ↔ B1 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga B1 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `plane` (noun): A1 ↔ C2 / octanove-c1c2-1.0 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga C2 (octanove-c1c2-1.0). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `rich` (adjective): A1 ↔ C1 / octanove-c1c2-1.0 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga C1 (octanove-c1c2-1.0). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `right` (noun): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `safe` (adjective): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `salt` (noun): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `second` (noun): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
- `study` (noun): A1 ↔ A2 / cefrj-1.5 — A1/A2 seviye uyuşmazlığı: mevcut A1, omurga A2 (cefrj-1.5). Seviye otomatik değiştirilmez; manuel inceleme gerekir.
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
- _(…) 543 kayıt daha; liste 40 öğeyle sınırlı._

### P1 — Omurgadaki A1/A2 başlıkları mevcut vocab’da yok (0)


### P2 — Mevcut kelimelerde kalite sinyali (0)


### P3 — Omurgadaki B1/B2 başlıkları mevcut vocab’da yok (0)


### P4 — Omurgadaki C1/C2 başlıkları (referans / ileri seviye) (106)

- `additive` (adjective, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `adept` (noun, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `ally` (verb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `annex` (verb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `articulate` (adjective, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `attuned` (adjective, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `audit` (verb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `blight` (verb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `blitz` (noun, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `brief` (noun, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `brood` (noun, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `buccaneer` (noun, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `burgeoning` (adjective, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `cascade` (verb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `converse` (adjective, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `cordon` (verb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `correlate` (noun, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `curate` (verb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `depressive` (adjective, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `derelict` (noun, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `deviant` (adjective, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `diffuse` (verb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `dribble` (noun, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `dwarf` (verb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `echo` (noun, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `egalitarian` (noun, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `exact` (verb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `extracurricular` (noun, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `flagging` (adjective, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `flighty` (adjective, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `glint` (verb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `graft` (noun, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `habitation` (noun, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `haphazardly` (adverb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `hauntingly` (adverb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `hazard` (verb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `herald` (noun, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `huddle` (noun, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `idle` (verb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- `incise` (verb, C2, octanove-c1c2-1.0) — Omurgada C2 / octanove-c1c2-1.0, mevcut vocab’da yok: C1/C2 referans / ileri seviye adayı.
- _(…) 66 kayıt daha; liste 40 öğeyle sınırlı._

## 7. Makine çıktısı

`data/curriculum-alignment.json`: sayımlar, karşılaştırma dizileri (her biri en fazla 500 öğe) ve gerekçeli kuyruk öğeleri (öncelik başına en fazla 500 öğe). Liste sınırları sayımları etkilemez.

