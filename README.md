# Lingua

A1–C2 seviyelerini kapsayan Türkçe arayüzlü İngilizce öğrenme uygulaması. Kelime, dilbilgisi, konuşma, okuma stüdyosu, seviye belirleme testi, istatistikler ve 3D çiftlik modüllerini içerir.

## Geliştirme

```bash
npm install
npm run dev
```

Üretim derlemesi ve önizleme:

```bash
npm run build
npm run preview
```

PowerShell’de `npm.ps1` çalıştırma politikası engelleniyorsa doğrudan Node komutları kullanılabilir:

```bash
node node_modules/typescript/bin/tsc -b
node node_modules/vite/bin/vite.js build
```

## Ortam değişkenleri

`.env.example` dosyasını `.env.local` olarak kopyalayıp değerleri doldurun.

- `VITE_` ile başlayan değerler istemciye dahil olur; yalnızca herkese açık Supabase anahtarı gibi güvenli değerler kullanın.
- `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_TOKEN` ve `PING_SECRET` gibi sunucu sırlarını asla `VITE_` ile prefixlemeyin ve depoya eklemeyin.
- `.env`, `.env.*` ve özel anahtar dosyaları `.gitignore` tarafından hariç tutulur.

## Veri setleri

Beş bağımsız A1–C2 veri yolu bulunur: `vocab`, `grammar`, `speaking`, `mistakes`, `reading`. Şemayı doğrulamak için:

```bash
node scripts/build_and_validate_dataset.mjs
```

Kelime içeriği kalitesini (tanım, anlam, örnek, IPA, collocation, yineleme) denetlemek için:

```bash
node scripts/audit_vocab_quality.mjs
```

Rapor `data/quality-audit.json` dosyasına yazılır; şema doğrulamasından bağımsız, üretim zamanında kullanılan bir içerik kontrolüdür.

Müfredat referans dosyaları `data/reference/` altında, kaynak attribution bilgisi `docs/CURRICULUM_ATTRIBUTION.md` içindedir.

## Mobil (Capacitor / Android)

Android kaynak dosyaları depoda tutulur; `dist`, `node_modules`, `local.properties`, keystore dosyaları ve `android/app/src/main/assets/public/` gibi üretilmiş veya yerel dosyalar commit edilmez. Android derlemesinden önce web varlıkları üretim derlemesinden kopyalanır.
