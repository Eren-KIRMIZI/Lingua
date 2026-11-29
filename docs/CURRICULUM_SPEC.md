# Lingua müfredat spesifikasyonu (ONAYLI)

> **Durum:** Kullanıcı onayı alındı: (1) C1 dengesizliği **müfredat yolu** ile
> çözülür, CEFR etiketi değiştirilmez ve kelime silinmez; (2) hedef eğri
> **C1 5.200 / C2 7.500**; (3) grammar + speaking'deki **312 hedef alanı**
> doldurulur. Uygulama tamamlandı; aşağıdaki P0–P3 kapandı.
> (4) Araştırma temelli denetim sonrası grammar **48 → 73**, speaking
> **30 → 45** çıkarıldı; kelime hedefleri değişmedi. Dayanak ve kaynaklar:
> [`RESEARCH_BACKED_CURRICULUM.md`](RESEARCH_BACKED_CURRICULUM.md).

## 1. Neden gerekiyor?

Şu an seviyeler "tur ekledikçe büyüyen" bir yapı:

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
   en fazla **1,6** olur (şu an 9,36).
2. **Etiket kırılması yok.** Mevcut CEFR etiketleri otomatik değiştirilmez.
   Değişiklik yalnızca gerekçeli, insan onaylı bir listeyle yapılır.
3. **Kelime silinmez.** 28.573 kimlik koleksiyon, SRS ve yedek anahtarıdır.
   Dengesizlik veriyi kırparak değil, **müfredat yolu** (curriculum path) ile
   çözülür; kalan kelimeler arşivde aranabilir durumda kalır.
4. **Hedef alanı zorunlu.** Her grammar/speaking dersinde 4 alan dolu olur;
   boşsa CI kırmızı döner.
5. **Özgünlük korunur.** Yeni içerik Lingua özgün yazımı olur; kaynak etiketi
   veya atıf yükümlülüğü eklenmez.
6. **Tek doğrulama kapısı.** Hedef sayılar ve hedef alanları CI'da doğrulanır.

## 3. Kelime hedef tablosu (öneri)

"Hedef", öğrencinin müfredat yolunda gördüğü kelime sayısıdır; ham veri
28.573 olarak kalır.

| Seviye | Mevcut | Hedef | Kabul aralığı | Delta | Not |
|---|---:|---:|---:|---:|---|
| A1 | 1.097 | 1.100 | 1.000–1.200 | ~0 | Mevcut düzen korunur |
| A2 | 1.638 | 1.650 | 1.500–1.800 | ~0 | Mevcut düzen korunur |
| B1 | 2.871 | 2.900 | 2.700–3.200 | ~0 | Mevcut düzen korunur |
| B2 | 3.289 | 3.300 | 3.100–3.600 | ~0 | Mevcut düzen korunur |
| **C1** | **1.900** | **5.200** | 4.800–5.600 | **+3.300** | C2 `r4` havuzundan seçilir |
| **C2** | **17.778** | **7.500** | 7.000–8.000 | **−10.278** | Kalan `r4` arşive alınır |
| **Toplam** | 28.573 | **21.595** | — | −6.978 | Arşiv = 6.978 kelime |

Sonuç: B1 → B2 → C1 → C2 = 2.871 → 3.289 → 5.200 → 7.500. C2 hâlâ en
büyük seviye ama C1'in yalnızca **1,44 katı**; artış eğrisi korunur.

**C1 havuzu:** 13.367 `en-r4-*` girdisinden `top10k`/`top5k`/`academic`/
`work`/`tech` ölçütleriyle seçilecek ~3.300'lük liste önce bir inceleme CSV'si
olarak üretilir; onay olmadan etiket veya koleksiyon değişmez.

## 4. Grammar / speaking hedef tablosu (öneri)

| Seviye | Grammar (mevcut → hedef) | Speaking (mevcut → hedef) | Reading (mevcut → hedef) | Mistakes (mevcut → hedef) |
|---|---:|---:|---:|---:|
| A1 | 8 → 10 | 5 → 6 | 2 → 4 | 10 → 10 |
| A2 | 10 → 12 | 6 → 8 | 2 → 4 | 12 → 12 |
| B1 | 10 → 14 | 6 → 9 | 2 → 5 | 12 → 13 |
| B2 | 10 → 15 | 6 → 9 | 2 → 5 | 10 → 12 |
| C1 | 6 → 12 | 4 → 7 | 2 → 5 | 8 → 10 |
| C2 | 4 → 10 | 3 → 6 | 2 → 4 | 6 → 8 |
| **Toplam** | **48 → 73** | **30 → 45** | **12 → 27** | **58 → 65** |

İleri seviyelerde yeni kural sayısı artsa da önceki seviyelerin tekrarı
(spiral tekrar) müfredatın parçası sayılır; hedef alanlar bu bağı tarif eder.

### Zorunlu hedef alanları (grammar + speaking)

Her ders şu 4 alanı içerir ve **hepsi dolu** olur:

- `learningObjectiveTr`, `learningObjectiveEn` — ders sonunda ne yapılabilir?
- `communicativeFunctionTr`, `communicativeFunctionEn` — hangi iletişim işlevi?

Şu an bu alanlar 78 dersin tamamında eksik. Eklenmesi grammar veri setine
dokunmayı gerektirir; bu yüzden ayrı onay kalemidir.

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

P1 tamamlandığında mevcut veri hedefleri karşılamadığı için doğrulama
"bilgi" (warn) modunda çalışır; P2/P3 tamamlandıktan sonra **yol bütünlüğü ve
hedef alanları hata (error) modunda** doğrulanır. P5a/P5b tamamlandıktan sonra
tüm modül sayıları hedeflere ulaştı: `validate_curriculum` **0 hata, 0 uyarı**.
Üretim yöntemi ve yasal sınırlar için
[`CONTENT_GENERATION_POLICY.md`](CONTENT_GENERATION_POLICY.md).

## 6. Doğrulama kuralları

- Seviye başına modül sayıları yukarıdaki kabul aralıklarında.
- `count(C2) / count(C1) ≤ 1,6` (kelime yolu için).
- A1 ≤ A2 ≤ B1 ≤ B2 ≤ C1 ≤ C2 (modül bazında, grammar/speaking için ±1 tolere).
- Her müfredat yolu kelimesi tam bir seviyede, arşiv kelimesi hiçbir yolda değil.
- Grammar/speaking: 4 hedef alanı dolu, boş alan = hata.
- Özgünlük: `unverified: 0`, tek `lingua-original-v24` kuralı.

## 7. Kararlar ve üretilen artefaktlar

1. **C1 dengesizliği müfredat yolu ile çözüldü.** CEFR etiketi değişmedi,
   kelime silinmedi; arşiv aranabilir durumda.
2. **Hedef eğri:** C1 5.200 / C2 7.500 (oran 1,44).
3. **312 hedef alanı dolduruldu** (78 ders × 4 alan).
4. `public/datasets/vocab/index.json`: 6 `col-en-path-*` koleksiyonu (17 → 23).
5. `data/curriculum-path-review.csv`: tüm 17.778 C2 kelimesi için
   `c1-promote` / `c2-path` / `archive` kararını ve seçim skorunu içerir.
6. `data/curriculum-validation.json`: her çalıştırmada yol bütünlüğü, oran ve
   hedef alan doluluğu raporu.
7. P4 (opsiyonel etiket güncellemesi) hâlâ ayrı kullanıcı onayı bekler; P5a ve
   P5b kullanıcının "YZ ile üretmeye devam" onayıyla tamamlandı.
8. Araştırma temelli denetim: 25 grammar ve 15 speaking dersi eklendi;
   118 grammar/speaking dersinde 472/472 hedef alanı dolu. Kelime yolu,
   etiketler ve mevcut ders içeriği değişmedi. Ayrıntı:
   [`RESEARCH_BACKED_CURRICULUM.md`](RESEARCH_BACKED_CURRICULUM.md).
9. P5b: 15 dereceli okuma metni ve 7 hata kaydı eklendi; reading 12 → 27,
   mistakes 58 → 65. Tüm yeni içerik YZ destekli özgün yazarlıkla üretildi
   ve şema/referans/hedef kapılarından geçti:
   [`CONTENT_GENERATION_POLICY.md`](CONTENT_GENERATION_POLICY.md).
