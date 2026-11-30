# Lingua müfredat spesifikasyonu (ONAYLI)

> **Durum:** Kullanıcı onayı alındı: (1) C1 dengesizliği **müfredat yolu** ile
> çözülür, CEFR etiketi değiştirilmez ve kelime silinmez; (2) hedef eğri
> **C1 5.200 / C2 7.500**; (3) grammar + speaking'deki **312 hedef alanı**
> doldurulur. Uygulama tamamlandı; aşağıdaki P0–P3 kapandı.
> (4) Araştırma temelli denetim sonrası grammar **48 → 73**, speaking
> **30 → 45** çıkarıldı. (5) Üç dengeli turda A1–C1 için 750 özgün phrase
> (`en-r6-*`, `en-r7-*`, `en-r8-*`), her seviyeye tur başına 2 grammar + 2
> speaking dersi eklendi: grammar **109**, speaking **81**, kelime yolu
> **22.345**; C1 yolu **5.350**, C2/C1 = **1,402**.
> P7'de Writing Studio (12 görev) ve Listening Lab (12 öğe) eklendi; P8'de
> ikisi de seviye başına 4'e çıkarıldı (24 + 24) ve 106 özgün C2 QA kaydı
> dahili omurga boşluklarını kapattı. P9'da grammar **145**, speaking **99**,
> writing/listening **72 + 72**'ye çıkarıldı; ayrıca 24 Lingua editörel teması
> ve 36 can-do öz değerlendirme ifadesi eklendi. Ham veri **29.429**, hedef
> alanlar **388 kayıtta 1552/1552** dolu. Müfredat yolu ve mevcut CEFR etiketleri
> değişmedi; P8'in C2 kayıtları hiçbir müfredat yolunda değildir. Tema ve can-do
> içerikleri resmî CEFR onayı iddiası taşımaz. Dayanak ve kaynaklar:
> [`RESEARCH_BACKED_CURRICULUM.md`](RESEARCH_BACKED_CURRICULUM.md).

## 1. Neden gerekiyor?

Başlangıç durumu (P0) — seviyeler "tur ekledikçe büyüyen" bir yapıydı:

| Modül | A1 | A2 | B1 | B2 | C1 | C2 | Toplam | Sorun |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Kelime | 1.097 | 1.638 | 2.871 | 3.289 | **1.900** | **17.778** | 28.573 | C1, C2'nin 1/9'u; C2/C1 = **9,36** |
| Grammar | 8 | 10 | 10 | 10 | 6 | 4 | 48 | B2'den sonra düşüş |
| Speaking | 5 | 6 | 6 | 6 | 4 | 3 | 30 | B2'den sonra düşüş |
| Reading | 2 | 2 | 2 | 2 | 2 | 2 | 12 | Her seviyede yetersiz |
| Mistakes | 10 | 12 | 12 | 10 | 8 | 6 | 58 | İleri seviyede incelme |

Ek olarak grammar/speaking derslerinin **78/78'inde** 4 hedef alanı eksik
(`learningObjectiveTr/En`, `communicativeFunctionTr/En` → **312/312 boş**).
Yani elimizde "ders" var, "müfredat" yok.

Kelime tarafındaki 17.778 C2 girdisinin **13.367'si** (`en-r4-*`) tek bir
genişletme turundan geliyor; içlerinde yalnızca 25 `top10k`, 5 `top5k` var,
gerisi `extended`. Grammar/reading/mistakes referanslarıyla **hiçbiri**
bağlantılı değil (0 referans); tümü koleksiyonlarda geçiyor (76.074 referans).

## 2. İlkeler

1. **Artan ama patlamayan eğri.** A1 → C2 kapsama monoton artar; C2/C1 oranı
   en fazla **1,6** olur (P0'da 9,36; şu an **1,402**).
2. **Etiket kırılması yok.** Mevcut CEFR etiketleri otomatik değiştirilmez.
   Değişiklik yalnızca gerekçeli, insan onaylı bir listeyle yapılır.
3. **Kelime silinmez.** 28.573 başlangıç kimliği koleksiyon, SRS ve yedek anahtarıdır.
   Dengesizlik veriyi kırparak değil, **müfredat yolu** (curriculum path) ile
   çözülür; kalan kelimeler arşivde aranabilir durumda kalır.
4. **Hedef alanı zorunlu.** Her grammar/speaking dersinde 4 alan dolu olur;
   boşsa CI kırmızı döner.
5. **Özgünlük korunur.** Yeni içerik Lingua özgün yazımı olur; kaynak etiketi
   veya atıf yükümlülüğü eklenmez.
6. **Tek doğrulama kapısı.** Hedef sayılar ve hedef alanları CI'da doğrulanır.

## 3. Kelime hedef tablosu (öneri)

"Hedef", öğrencinin müfredat yolunda gördüğü kelime sayısıdır. Üç dengeli tur
ve P8 C2 QA kapanışı sonrası ham veri **29.429**'dur (750 phrase + 106 C2 kaydı);
hedefler aşağıdadır.

| Seviye | Ham veri | Hedef | Kabul aralığı | Delta | Not |
|---|---:|---:|---:|---:|---|
| A1 | 1.247 | 1.247 | 1.000–1.250 | +150 | 2-kelimeli özgün phrase |
| A2 | 1.788 | 1.788 | 1.500–1.800 | +150 | 2-kelimeli özgün phrase |
| B1 | 3.021 | 3.021 | 2.700–3.300 | +150 | 2-kelimeli özgün phrase |
| B2 | 3.439 | 3.439 | 3.100–3.600 | +150 | 2-kelimeli özgün phrase |
| **C1** | **2.050** | **5.350** | 4.800–5.600 | **+150 +3.300** | Phrase + C2 `r4` havuzu |
| **C2** | **17.884** | **7.500** | 7.000–8.000 | **+106** | P8 C2 QA kayıtları arşivde; yolda değişiklik yok |
| **Toplam** | 29.429 | **22.345** | — | +750 / −7.084 | Arşiv = 7.084 kelime |

Sonuç: B1 → B2 → C1 → C2 = 3.021 → 3.439 → 5.350 → 7.500. C2 hâlâ en
büyük seviye ama C1'in yalnızca **1,402 katı**; artış eğrisi korunur.

**C1 havuzu:** 13.367 `en-r4-*` girdisinden `top10k`/`top5k`/`academic`/
`work`/`tech` ölçütleriyle seçilecek ~3.300'lük liste önce bir inceleme CSV'si
olarak üretilir; onay olmadan etiket veya koleksiyon değişmez.

## 4. Grammar / speaking hedef tablosu (öneri)

| Seviye | Grammar (mevcut → hedef) | Speaking (mevcut → hedef) | Reading (mevcut → hedef) | Mistakes (mevcut → hedef) |
|---|---:|---:|---:|---:|
| A1 | 8 → 16 | 5 → 12 | 2 → 4 | 10 → 10 |
| A2 | 10 → 18 | 6 → 14 | 2 → 4 | 12 → 12 |
| B1 | 10 → 20 | 6 → 15 | 2 → 5 | 12 → 13 |
| B2 | 10 → 21 | 6 → 15 | 2 → 5 | 10 → 12 |
| C1 | 6 → 18 | 4 → 13 | 2 → 5 | 8 → 10 |
| C2 | 4 → 16 | 3 → 12 | 2 → 4 | 6 → 8 |
| **Toplam** | **48 → 109** | **30 → 81** | **12 → 27** | **58 → 65** |

Writing Studio ve Listening Lab P9 itibarıyla her seviyede 12'er girdi ekler;
toplam **72 yazma görevi** ve **72 dinleme öğesi** (P7 2 + 2, P8 +2 +2,
P9 +8 +8; A1'de P9'in ilk iki kaydı `11`/`12`, kalanları `05`–`10` kimliklerini kullanır). P7'de seviye başına
2 + 2 olan mevcut görev/öğe metinleri değiştirilmedi; P8 ve P9 yalnızca yeni
kimlikler ekledi. P9 grammar/speaking kimlikleri `gram9-*` ve `spk9-*` önekini
taşır (18 C1 + 18 C2 grammar; her seviyeye 3 speaking).

İleri seviyelerde yeni kural sayısı artsa da önceki seviyelerin tekrarı
(spiral tekrar) müfredatın parçası sayılır; hedef alanlar bu bağı tarif eder.

Dengeli turlar (P5c, P6, P7) her seviyeye tur başına +2 grammar ve +2 speaking
dersi ekledi; P9 C1/C2'ye +18 +18 grammar, her seviyeye +3 speaking eklendi.
Nihai sayılar: grammar **16 / 18 / 20 / 21 / 36 / 34 = 145**, speaking
**15 / 17 / 18 / 18 / 16 / 15 = 99** (A1 → C2). Yeni ders kimlikleri
`gram2-*`, `gram3-*`, `gram4-*`, `gram9-*`, `spk2-*`, `spk3-*`, `spk4-*` ve
`spk9-*` önekini taşır; mevcut derslerin içeriği değişmedi.

### Zorunlu hedef alanları (grammar + speaking + writing + listening)

Her kayıt şu 4 alanı içerir ve **hepsi dolu** olur:

- `learningObjectiveTr`, `learningObjectiveEn` — ders sonunda ne yapılabilir?
- `communicativeFunctionTr`, `communicativeFunctionEn` — hangi iletişim işlevi?

Writing Studio görevleri ve Listening Lab öğeleri de aynı 4 alanı taşır.
Başlangıçta bu alanlar 78 dersin tamamında eksikti; P2 ile dolduruldu. Yeni
dersler de aynı zorunlulukla üretilir. P9 itibarıyla 388 kayıt × 4 alan =
**1552/1552** dolu, 0 eksik.

## 5. Uygulama aşamaları

| Aşama | İçerik | Veri değişikliği | Durum |
|---|---|---|---|
| P0 | Bu spesifikasyon + hedef aralıkları | Yok | ✅ Tamam |
| P1 | `scripts/validate_curriculum.mjs` + `check_all` entegrasyonu; 4 test | Yok (yalnızca script/test) | ✅ Tamam |
| P2 | 312 hedef alanını doldurma (78 grammar/speaking dersi) | Grammar + speaking | ✅ Tamam (`scripts/fill_learning_objectives.mjs`) |
| P3 | C1/C2 kelime yolu: 6 koleksiyon + inceleme CSV'si | Vocab `index.json` | ✅ Tamam (`scripts/build_curriculum_paths.mjs`) |
| P4 | (Opsiyonel) Onaylı listeden C2 → C1 etiket güncellemesi | Vocab etiketleri | ⏸ Ayrı onay gerekirse |
| P5a | Araştırma temelli grammar/speaking genişletmesi (25 + 15 ders) | Grammar + speaking | ✅ Tamam |
| P5b | Yeni reading/mistakes içeriği (15 metin + 7 kayıt) | Reading + mistakes | ✅ Tamam (`scripts/expand_curriculum_content.mjs`) |
| P5c | Dengeli tur: 250 phrase + 12 grammar + 12 speaking | Vocab + grammar + speaking | ✅ Tamam (`scripts/expand_curriculum_vocab.mjs`, `scripts/expand_curriculum_balanced.mjs`) |
| P7 | Üçüncü dengeli tur: 250 phrase + 12 grammar + 12 speaking; Writing Studio (12) + Listening Lab (12) + Topic Map | Vocab + grammar + speaking + writing + listening | ✅ Tamam (P7 üretim betikleri; bkz. `CONTENT_GENERATION_POLICY.md`) |
| P8 | C2 omurga QA kapanışı (106 kayıt); writing/listening 12 → 24; okunabilir P0 inceleme raporu; Seviye Yol Haritası + Konu Paketi ekranları | Vocab (C2 arşiv) + writing + listening + UI + raporlar | ✅ Tamam (`scripts/content_vocab_p8.mjs`, `scripts/generate_level_review_report.mjs`) |
| P9 | C1/C2 grammar (36) + her seviyeye 3 speaking (18); writing/listening 24 → 72; 24 Lingua teması; 36 can-do öz değerlendirme ifadesi; yerel kalıcılık ve yedek desteği | Grammar + speaking + writing + listening + themes + can-do + UI + store | ✅ Tamam (`scripts/expand_curriculum_p9.mjs`, `scripts/build_themes_dataset.mjs`, `scripts/build_cando_dataset.mjs`) |

P1 tamamlandığında mevcut veri hedefleri karşılamadığı için doğrulama
"bilgi" (warn) modunda çalışır; P2/P3 tamamlandıktan sonra **yol bütünlüğü ve
hedef alanları hata (error) modunda** doğrulanır. P5a/P5b/P5c/P6/P7/P8/P9
tamamlandıktan sonra tüm modül sayıları hedeflere ulaştı: `validate_curriculum`
**0 hata, 0 uyarı**. Birleşik kapı `node scripts/check_all.mjs` de geçti
(TypeScript, production build, veri seti üretimi, şema, içerik referansları,
provenance, müfredat hizalaması, P0 inceleme raporu, hedefler, curriculum,
kelime kalitesi, secret taraması — 0 bulgu — ve 78 regresyon testi);
APK yeniden derlenmedi.
Üretim yöntemi ve yasal sınırlar için
[`CONTENT_GENERATION_POLICY.md`](CONTENT_GENERATION_POLICY.md).

## 6. Doğrulama kuralları

- Seviye başına modül sayıları yukarıdaki kabul aralıklarında.
- `count(C2) / count(C1) ≤ 1,6` (kelime yolu için; şu an **1,402**).
- A1 ≤ A2 ≤ B1 ≤ B2 (modül bazında); C1/C2 sayıları §4 hedef tablosundaki sabit değerlerle doğrulanır.
- Her müfredat yolu kelimesi tam bir seviyede, arşiv kelimesi hiçbir yolda değil.
- Grammar/speaking/writing/listening: 4 hedef alanı dolu, boş alan = hata
  (388 kayıt, 1552/1552).
- Tema bağlantıları mevcut grammar/speaking/reading/writing/listening kimliklerini
  gösterir; can-do ifadeleri öz değerlendirmedir, otomatik puan üretmez.
- Özgünlük: `unverified: 0`, tek `lingua-original-v24` kuralı.

## 7. Kararlar ve üretilen artefaktlar

1. **C1 dengesizliği müfredat yolu ile çözüldü.** CEFR etiketi değişmedi,
   kelime silinmedi; arşiv aranabilir durumda.
2. **Hedef eğri:** C1 5.350 / C2 7.500 (oran 1,402). Başlangıç onayı
   5.200 / 1,44'tü; üç dengeli turdaki 3 × 50 phrase ile güncellendi.
3. **312 hedef alanı dolduruldu** (78 ders × 4 alan).
4. `public/datasets/vocab/index.json`: 6 `col-en-path-*` koleksiyonu (17 → 23).
5. `data/curriculum-path-review.csv`: tüm 17.778 C2 kelimesi için
   `c1-promote` / `c2-path` / `archive` kararını ve seçim skorunu içerir.
6. `data/curriculum-validation.json`: her çalıştırmada yol bütünlüğü, oran ve
   hedef alan doluluğu raporu.
7. P4 (opsiyonel etiket güncellemesi) hâlâ ayrı kullanıcı onayı bekler; P5a ve
   P5b kullanıcının "YZ ile üretmeye devam" onayıyla tamamlandı.
8. Araştırma temelli denetim (P5a, dengeli tur öncesi): 25 grammar ve 15 speaking dersi eklendi;
   o anki 118 grammar/speaking dersinde 472/472 hedef alanı dolu. Kelime yolu,
   etiketler ve mevcut ders içeriği değişmedi. Ayrıntı:
   [`RESEARCH_BACKED_CURRICULUM.md`](RESEARCH_BACKED_CURRICULUM.md).
9. P5b: 15 dereceli okuma metni ve 7 hata kaydı eklendi; reading 12 → 27,
   mistakes 58 → 65. Tüm yeni içerik YZ destekli özgün yazarlıkla üretildi
   ve şema/referans/hedef kapılarından geçti:
   [`CONTENT_GENERATION_POLICY.md`](CONTENT_GENERATION_POLICY.md).
10. P5c: A1–C1 için 50'şer özgün iki kelimeli phrase (toplam 250), her
    seviyede 2 grammar + 2 speaking dersi eklendi. Kelime yolu 21.845,
    ham veri 28.823, grammar 85, speaking 57, hedef alan 568/568.
    `validate_curriculum` 0 hata / 0 uyarı; C2 etiketleri ve mevcut ders
    metinleri değişmedi.
11. P6: ikinci dengeli tur; A1–C1 için 50'şer özgün phrase (`en-r7-*`),
    her seviyede 2 grammar (`gram3-*`) + 2 speaking (`spk3-*`) dersi eklendi.
    Kelime yolu 22.095, ham veri 29.073, grammar 97, speaking 69,
    hedef alan 664/664; `validate_curriculum` 0 hata / 0 uyarı. C2 etiketleri
    ve mevcut ders metinleri değişmedi; APK güncellenmedi. (P6 anlık görüntüsü.)
12. P7: üçüncü dengeli tur; A1–C1 için 50'şer özgün iki kelimeli phrase
    (`en-r8-*`), her seviyede 2 grammar (`gram4-*`) + 2 speaking (`spk4-*`)
    dersi eklendi. Üç dengeli turda toplam 750 phrase (`en-r6-*`, `en-r7-*`,
    `en-r8-*`); kelime yolu 22.345, ham veri 29.323, grammar 109, speaking 81.
    Writing Studio 12 görev, Listening Lab 12 öğe ve Topic Map (mevcut
    grammar/speaking/reading/writing/listening konularının seviye bazlı toplu
    görünümü; yeni veri seti yok) Öğren sekmesinde; alt navigasyon değişmedi.
    214 kayıt × 4 alan = 856/856 dolu, 0 eksik. Yöntem YZ destekli özgün
    yazarlık + editör/şema doğrulaması; üçüncü taraf tanım veya örnek
    kopyalanmadı; kaynaklar kapsam/rehber niteliğindedir, resmî CEFR onayı
    iddiası yoktur.
    Birleşik kapı `node scripts/check_all.mjs` geçti: `validate_curriculum`
    0 hata / 0 uyarı, provenance `unverified: 0`, secret taraması 0 bulgu,
    75 regresyon testi. C2 etiketleri ve mevcut ders metinleri değişmedi;
    APK yeniden derlenmedi. (P7 anlık görüntüsü.)
13. P8: C2 omurga boşlukları 106 özgün kayıtla (`en-r9-c2-001` …
    `en-r9-c2-106`) kapatıldı; hepsi arşivde, hiçbir müfredat yolunda değil.
    Yol sayıları (22.345), C1 yolu (5.350) ve oran (1,402) sabit kaldı; ham
    veri 29.429, arşiv 7.084. Writing Studio ve Listening Lab seviye başına
    4'e çıkarıldı (24 + 24); mevcut 12 + 12 görev/öğe metni değişmedi.
    Hedef alanlar 238 kayıtta 952/952 dolu. 583 P0 satırı için CSV ile aynı
    kuyruktan üretilen okunabilir `data/p0-review-report.md` ve Seviye Yol
    Haritası / Konu Paketi ekranları Öğren sekmesinde; alt navigasyon değişmedi.
    P0 kuyruğu manuel incelemede tutuldu; CEFR etiketleri otomatik
    düzeltilmedi. Birleşik kapı 77 regresyon testiyle temiz; APK yeniden
    derlenmedi. (P8 anlık görüntüsü.)
14. P9: C1/C2 grammar 36 yeni dersle (`gram9-*`) 145'e, her seviyeye 3'er
    speaking modülüyle (`spk9-*`) 99'a çıkarıldı. Writing Studio ve Listening
    Lab seviye başına 12'ye çıkarıldı (72 + 72); mevcut 24 + 24 görev/öğe
    metni değişmedi. 24 Lingua editörel teması (`public/datasets/themes/`)
    mevcut modül kimliklerine bağlanır; 36 can-do ifadesi
    (`public/datasets/cando/`) yalnızca yerel öz değerlendirme içindir ve puan
    üretmez. Can-do seçimleri `partialize`/`merge`/yedek dosyası üzerinden
    korunur; `PERSIST_VERSION` değişmedi. Hedef alanlar 388 kayıtta
    1552/1552 dolu; kelime yolu, mevcut CEFR etiketleri ve alt navigasyon
    sabit kaldı. Birleşik kapı 78 regresyon testiyle temiz; APK yeniden
    derlenmedi. (P9 anlık görüntüsü.)
15. P9 sonrası sertleştirme: `removeSample()` yalnızca imzalı `seed-session-*`
    oturumlarını siler, kullanıcı oturumları korunur. Grammar/Speaking/Learn/
    WordDetail ekranlarının sabit Türkçe metinleri `t()` sözlüğüne taşındı
    (TR/EN 837/837 anahtar) ve beş sosyal yüzey `repo.isMock` ise önizleme
    rozeti gösterir. Kapıda report-only adımlar ayrıldı, production build
    veri üreticilerinden sonraya alındı, themes/cando için
    `validate_p9_datasets.mjs` ve üretilmiş dosya/HEAD senkronu için
    `check_generated_sync.mjs` eklendi; secret taraması `data/` ve
    `public/datasets/` dosyalarını da kapsıyor. `polish_vocab_copy.mjs`
    üretilmiş fiil çekimlerini, şablon kopyayı ve boş `relatedWords`
    alanlarını düzeltti; kelime silinmedi, CEFR etiketi değişmedi. 14 okuma
    teması hedefi doldu (165/165 bağlantı geçerli). Birleşik kapı **81**
    regresyon testiyle temiz; APK güncellenmedi.
