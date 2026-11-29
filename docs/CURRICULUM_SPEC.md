# Lingua müfredat spesifikasyonu (ONAYLI)

> **Durum:** Kullanıcı onayı alındı: (1) C1 dengesizliği **müfredat yolu** ile
> çözülür, CEFR etiketi değiştirilmez ve kelime silinmez; (2) hedef eğri
> **C1 5.200 / C2 7.500**; (3) grammar + speaking'deki **312 hedef alanı**
> doldurulur. Uygulama tamamlandı; aşağıdaki P0–P3 kapandı.
> (4) Araştırma temelli denetim sonrası grammar **48 → 73**, speaking
> **30 → 45** çıkarıldı. (5) İki dengeli turda A1–C1 için 500 özgün phrase,
> her seviyeye tur başına 2 grammar + 2 speaking dersi eklendi: grammar **97**,
> speaking **69**, kelime yolu **22.095**, ham kelime **29.073**. CEFR etiketleri
> sabit, C2'ye yeni kelime eklenmedi. Dayanak ve kaynaklar:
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
   en fazla **1,6** olur (şu an 9,36).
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

"Hedef", öğrencinin müfredat yolunda gördüğü kelime sayısıdır. Dengeli tur
sonrası ham veri **29.073**'tür (iki turda 500 yeni phrase); hedefler aşağıdadır.

| Seviye | Ham veri | Hedef | Kabul aralığı | Delta | Not |
|---|---:|---:|---:|---:|---|
| A1 | 1.197 | 1.197 | 1.000–1.200 | +100 | 2-kelimeli özgün phrase |
| A2 | 1.738 | 1.738 | 1.500–1.800 | +100 | 2-kelimeli özgün phrase |
| B1 | 2.971 | 2.971 | 2.700–3.200 | +100 | 2-kelimeli özgün phrase |
| B2 | 3.389 | 3.389 | 3.100–3.600 | +100 | 2-kelimeli özgün phrase |
| **C1** | **2.000** | **5.300** | 4.800–5.600 | **+100 +3.300** | Phrase + C2 `r4` havuzu |
| **C2** | **17.778** | **7.500** | 7.000–8.000 | **0** | Yeni C2 etiketli kelime yok |
| **Toplam** | 29.073 | **22.095** | — | +500 / −6.978 | Arşiv = 6.978 kelime |

Sonuç: B1 → B2 → C1 → C2 = 2.971 → 3.389 → 5.300 → 7.500. C2 hâlâ en
büyük seviye ama C1'in yalnızca **1,415 katı**; artış eğrisi korunur.

**C1 havuzu:** 13.367 `en-r4-*` girdisinden `top10k`/`top5k`/`academic`/
`work`/`tech` ölçütleriyle seçilecek ~3.300'lük liste önce bir inceleme CSV'si
olarak üretilir; onay olmadan etiket veya koleksiyon değişmez.

## 4. Grammar / speaking hedef tablosu (öneri)

| Seviye | Grammar (mevcut → hedef) | Speaking (mevcut → hedef) | Reading (mevcut → hedef) | Mistakes (mevcut → hedef) |
|---|---:|---:|---:|---:|
| A1 | 8 → 14 | 5 → 10 | 2 → 4 | 10 → 10 |
| A2 | 10 → 16 | 6 → 12 | 2 → 4 | 12 → 12 |
| B1 | 10 → 18 | 6 → 13 | 2 → 5 | 12 → 13 |
| B2 | 10 → 19 | 6 → 13 | 2 → 5 | 10 → 12 |
| C1 | 6 → 16 | 4 → 11 | 2 → 5 | 8 → 10 |
| C2 | 4 → 14 | 3 → 10 | 2 → 4 | 6 → 8 |
| **Toplam** | **48 → 97** | **30 → 69** | **12 → 27** | **58 → 65** |

İleri seviyelerde yeni kural sayısı artsa da önceki seviyelerin tekrarı
(spiral tekrar) müfredatın parçası sayılır; hedef alanlar bu bağı tarif eder.

Dengeli turlar (P5c, P6) her seviyeye tur başına +2 grammar ve +2 speaking
dersi ekledi; nihai sayılar: grammar **14 / 16 / 18 / 19 / 16 / 14 = 97**,
speaking **10 / 12 / 13 / 13 / 11 / 10 = 69** (A1 → C2). Yeni ders kimlikleri
`gram2-*`, `gram3-*`, `spk2-*` ve `spk3-*` önekini taşır; mevcut derslerin
içeriği değişmedi.

### Zorunlu hedef alanları (grammar + speaking)

Her ders şu 4 alanı içerir ve **hepsi dolu** olur:

- `learningObjectiveTr`, `learningObjectiveEn` — ders sonunda ne yapılabilir?
- `communicativeFunctionTr`, `communicativeFunctionEn` — hangi iletişim işlevi?

Başlangıçta bu alanlar 78 dersin tamamında eksikti; P2 ile dolduruldu. Yeni
dersler de aynı zorunlulukla üretilir.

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

P1 tamamlandığında mevcut veri hedefleri karşılamadığı için doğrulama
"bilgi" (warn) modunda çalışır; P2/P3 tamamlandıktan sonra **yol bütünlüğü ve
hedef alanları hata (error) modunda** doğrulanır. P5a/P5b/P5c tamamlandıktan
sonra tüm modül sayıları hedeflere ulaştı: `validate_curriculum` **0 hata,
0 uyarı**.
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
2. **Hedef eğri:** C1 5.250 / C2 7.500 (oran 1,429). Başlangıç onayı
   5.200 / 1,44'tü; dengeli turdaki +50 phrase ile güncellendi.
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
    ve mevcut ders metinleri değişmedi; APK güncellenmedi.
