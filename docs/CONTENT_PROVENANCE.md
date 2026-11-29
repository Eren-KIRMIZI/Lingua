# Lingua — içerik kökeni

Lingua'nın dağıtılan kelime verisinde **üçüncü taraf kaynak metni yoktur**.

- **Başlıklar, IPA, kelime türü, seviye ve kelime ailesi bilgileri** İngilizce
  dilinin kamuya açık fakttır. Bir kelimenin varlığı, telif konusu olamaz.
- **Tanımlar, örnek cümleler, collocation'lar ve kullanım notları** Lingua
  tarafından özgün olarak yazılmıştır. Hiçbir sözlük, korpus, PDF veya listeden
  metin kopyalanmamıştır.
- **Manifest:** `data/provenance/vocab-v23.json` içinde tek kural vardır
  (`lingua-original-v24`); tüm 29.323 kayıt `internal` olarak sınıflanır.

Bu nedenle dağıtımda `attributed` veya `unverified` içerik bulunmaz; atıf,
share-alike veya yayın izni yükümlülüğü doğmaz.

## Nasıl doğrulanır?

```bash
node scripts/validate_content_provenance.mjs
# veya tüm doğrulama akışı:
npm run check
```

Rapor: `data/provenance-report.json` — `unverified words: 0`.

## İçerik yeniden üretimi

`scripts/regenerate_original_vocab.mjs` tüm tanım/örnek/collocation alanlarını
özgün metinle yeniden yazar; başlık, kimlik, seviye, Türkçe karşılık ve SRS
uyumluluğu korunur. Yeni kelime eklenirken aynı kural uygulanır: dışarıdan
metin kopyalanmaz, kaynak etiketi eklenmez, mevcut `lingua-original-v24`
kuralı yeterlidir.

## Kimlik önekleri

`en-pdf-*`, `en-r4-*`, `en-core-*` gibi kimlik önekleri yalnızca dahili,
kararlı anahtarlardır; **kaynak veya lisans bildirimi değildir**. Koleksiyonlar,
SRS ilerlemesi ve yedekler bu kimliklere bağlı olduğu için korunur. İçerik
kökeni yalnızca yukarıdaki manifest ve bu belgeyle belirlenir.

## Kapsam dışı

- `data/reference/cefr-backbone-v1.json` yalnızca geliştirme zamanında
  müfredat boşluğu analizi için kullanılan bir QA referansıdır; uygulamaya
  paketlenmez ve dağıtılan veri setinin parçası değildir.
- Grammar, Speaking, Reading, Mistakes, Writing ve Listening içerikleri Lingua
  tarafından yazılmıştır; manifest'te `internal` olarak kayıtlıdır. Listening
  sesi cihaz TTS ile üretilir; dağıtımda ses dosyası yoktur.
