# İçerik üretim politikası (YZ destekli özgün yazarlık)

> Durum: Uygulandı. Grammar, speaking, reading, mistakes, vocab phrase turları,
> writing ve listening modüllerindeki **yeni** içerikler bu politika ile üretildi.
> Kaynak metin kopyalanmadı.

## 1. Yöntem

Yeni içerik üretiminde yapay zekâya **konu, seviye, kısıt ve hedef alan**
verilir; telifli bir kaynağın metni, CEFR betimleyicisi, sözlük tanımı veya
ders kitabı örneği **verilmez ve paraphrase ettirilmez**. Modelden istenen şey
“şunu anlat”, örneğin:

> “B1 seviyesinde question tag konusunu anlat; 3 kural, 3 örnek, 2 quiz yaz;
> her alanı Türkçe ve İngilizce doldur.”

Çıktı Lingua şablonlarına (`scripts/lib/*_builders.mjs`) sokulur ve zorunlu
doğrulayıcılardan geçer:

- `scripts/build_and_validate_dataset.mjs` — şema, ID benzersizliği, seviye uyumu,
  referans çözümleme (`focusWords` gerçek kelime yüzey biçimine, `focusGrammar`
  gerçek derse bağlanır).
- `scripts/validate_content_references.mjs` — boş alan, kırık çapraz referans,
  paragraf/çeviri hizası.
- `scripts/validate_curriculum.mjs` — onaylı seviye hedefleri.
- `scripts/validate_content_provenance.mjs` — her modülün kaynak/metot kaydı.
- `node scripts/check_all.mjs` — hepsini tek kapıda çalıştırır.

Üretim betikleri idempotenttir: aynı ID tekrar eklenmez, mevcut dersin kural,
örnek veya quiz'i üzerine yazılmaz.

| Modül | Üretim betiği | Eklenen |
|---|---|---:|
| Grammar | `scripts/expand_curriculum_research.mjs` + `scripts/research_grammar_*.mjs` | 25 ders |
| Speaking | aynı betik + `scripts/research_speaking_*.mjs` | 15 modül |
| Reading | `scripts/expand_curriculum_content.mjs` + `scripts/content_reading.mjs` | 15 metin |
| Mistakes | aynı betik + `scripts/content_mistakes.mjs` | 7 kayıt |
| Vocab (P7 phrase turu) | `scripts/content_vocab_p7.mjs` + `scripts/expand_curriculum_vocab_p7.mjs` | 250 phrase |
| Grammar (P7) | `scripts/content_grammar_p7.mjs` + `scripts/expand_curriculum_p7.mjs` | 12 ders |
| Speaking (P7) | `scripts/content_speaking_p7.mjs` + `scripts/expand_curriculum_p7.mjs` | 12 modül |
| Writing | `scripts/content_writing.mjs` + `scripts/content_writing_p9.mjs` + `scripts/build_writing_listening_datasets.mjs` | 72 görev |
| Listening | `scripts/content_listening.mjs` + `scripts/content_listening_p9.mjs` + `scripts/build_writing_listening_datasets.mjs` | 72 öğe |
| Vocab (P8 C2 QA) | `scripts/content_vocab_p8.mjs` + `scripts/expand_curriculum_vocab_p8.mjs` | 106 C2 kaydı |
| Grammar (P9 C1/C2) | `scripts/content_grammar_p9_c1.mjs` + `scripts/content_grammar_p9_c2.mjs` + `scripts/expand_curriculum_p9.mjs` | 36 ders |
| Speaking (P9) | `scripts/content_speaking_p9.mjs` + `scripts/expand_curriculum_p9.mjs` | 18 modül |
| Themes (P9) | `scripts/content_themes_p9.mjs` + `scripts/build_themes_dataset.mjs` | 24 tema |
| Can-do (P9) | `scripts/content_cando_p9.mjs` + `scripts/build_cando_dataset.mjs` | 36 ifade |

Üç dengeli turda toplam 750 iki kelimeli özgün phrase (`en-r6-*`, `en-r7-*`,
`en-r8-*`); P7/P8/P9'da üçüncü taraf tanım/örnek kopyalanmadı. Mevcut grammar/speaking
derslerinin kural, örnek ve quiz metinleri; mevcut writing/listening görev, soru
ve transkript metinleri değiştirilmedi; yalnızca yeni dersler, görevler ve
öğeler eklendi. P8 C2 kayıtları (`en-r9-*`) dahili omurga boşluklarını kapatır ve
hiçbir müfredat yolunda yer almaz. P9 temaları mevcut ders kimliklerine bağlanan
editörel yollardır; can-do ifadeleri yalnızca yerel öz değerlendirme içindir,
otomatik puan üretmez ve resmî CEFR onayı iddiası taşımaz.

## 2. Yasal sınır

- Telif, **fikir/bilgiyi değil ifade biçimini** korur. Dilbilgisi kuralı,
  kelime anlamı ve tipik öğrenci hatası olgu/bilgidir; bunları anlatan belirli
  bir kitabın cümleleri korunur. Biz ikincisini üretmiyoruz.
- Kaynak metin verilip “bunu sadeleştir / değiştir” denmez; bu, türev eser
  riski yaratır. Yalnızca araştırmanın **kapsam bulgusu** (hangi konu hangi
  seviyede) kullanılır. Ayrıntı: [`RESEARCH_BACKED_CURRICULUM.md`](RESEARCH_BACKED_CURRICULUM.md).
- Ünlü alıntı, şarkı sözü, film repliği veya hazır örnek cümle kullanılmaz.
- Uygulama, mağaza metni ve dokümanlarda **“English Profile informed”** veya
  resmî CEFR onayı / akreditasyon iddiası yer almaz. CEFR etiketleri mevcut
  dahili sınıflandırmadır.
- Sağlayıcı tarafından üretilen metnin ticari kullanımına izin veren bir plan
  kullanılmalı; telif tazminatı garantisi sunan plan tercih edilir. Bu, ürün
  sahibinin doğrulaması gereken bir sözleşme koşuludur; üretim betikleri bunu
  teknik olarak doğrulayamaz.
- Saf YZ çıktısında münhasır telif hakkı iddia edilmez. Lingua'nın katkısı
  yapı, kısıt, seçim, çeviri denetimi ve otomatik doğrulamadır; bu insan
  editörlüğü provenans kaydına yansıtılır.

## 3. Doğruluk ve kalite

YZ üretimi yüksek doğruluk oranına sahip olsa da tek başına güvenilmez:
IPA/phonetic alanları, çeviriler ve karmaşık kural açıklamaları hata
barındırabilir. Bu yüzden:

1. Otomatik kapılar **0 hata, 0 uyarı** vermeden içerik yayına alınmaz.
2. Seviye uygunluğu ve pedagojik sıralama onaylı spesifikasyona göre denetlenir.
3. Dilbilgisel doğruluk için öğretmen incelemesi önerilir; bu çalışma resmî
   onay veya gerçek öğrenci verisiyle kalibrasyon içermez.
4. Telaffuz alanları dinleme farkındalığı içindir; **otomatik telaffuz puanı**
   iddiası yoktur. Listening ses dosyası içermez; transcript'ten cihaz TTS ile
   ses üretilir. Writing'de plan + öz kontrol + model cevap vardır; otomatik
   yazma puanı yoktur.

## 4. Provenans kaydı

`data/provenance/vocab-v23.json` içindeki `contentSources` alanları artık
gerçek üretim yöntemini yazıyor:

- grammar → “YZ destekli özgün yazarlık + editör ve şema doğrulaması”
- speaking → “YZ destekli özgün diyalog yazarlığı + editör doğrulama”
- reading → “YZ destekli özgün dereceli metin ve çeviri yazarlığı + editör doğrulama”
- mistakes → “YZ destekli özgün hata/corrective feedback kayıtları + editör doğrulama”
- vocab (phrase turları) → “YZ destekli özgün iki kelimeli phrase yazarlığı + editör ve şema doğrulaması”
- writing → “YZ destekli özgün yazma görevi ve model cevap yazarlığı + editör ve şema doğrulaması”
- listening → “YZ destekli özgün dinleme metni yazarlığı + editör ve şema doğrulaması; ses cihaz TTS ile üretilir”

P7 kayıtları `scripts/content_vocab_p7.mjs`, `scripts/expand_curriculum_vocab_p7.mjs`,
`scripts/content_grammar_p7.mjs`, `scripts/content_speaking_p7.mjs`,
`scripts/expand_curriculum_p7.mjs`, `scripts/content_writing.mjs`,
`scripts/content_listening.mjs` ve
`scripts/build_writing_listening_datasets.mjs` ile üretildi. P8 kayıtları
`scripts/content_vocab_p8.mjs`, `scripts/expand_curriculum_vocab_p8.mjs` ve
aynı writing/listening üretim betiğiyle üretildi; 583 P0 satırının okunabilir
görünümü `scripts/generate_level_review_report.mjs` ile oluşturulur.

`verification: "internal"` ve `license: "Lingua internal original content"`
değişmedi; son `check_all` çalıştırmasında `unverified: 0` (78 regresyon testi,
secret taramasında 0 bulgu).
