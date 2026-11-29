# Supabase testleri (iskelet)

Bu klasör, sosyal özellikler için pgTAP tabanlı RLS testlerinin **iskeletini** içerir.

> **Durum:** `social_rls.test.sql` henüz CI’a bağlı değildir ve production/staging üzerinde çalıştırılmak üzere yazılmamıştır. Yerel, disposable bir Supabase veritabanında uyarlanarak kullanılmalıdır. “CI’da çalışıyor” iddiası yoktur.

## Dosyalar

| Dosya | Kapsam |
|---|---|
| `social_rls.test.sql` | Arkadaş olmayan kullanıcının profil okuyamaması, başkasının isteğini kabul edememesi, başkasının challenge progress’ine doğrudan yazamaması, hesap silmenin sosyal satırları kaldırması, `SECURITY DEFINER` fonksiyonların yetkisiz çağırıcıyı reddetmesi. |

Test dosyası `begin;` / `rollback;` içinde çalışır; sabit UUID’ler kullanır ve `select plan(12)` ile pgTAP sayısını eşleştirir.

## Yerel çalıştırma (opsiyonel)

```bash
supabase start
supabase db reset
supabase test db        # pgTAP extension gerektirir; yalnızca local
```

`supabase test db` bu klasördeki `*.test.sql` dosyalarını pgTAP ile çalıştırır. Extension yoksa veya `auth.users` kolonları farklıysa test **hata verir**; bu beklenir. Senaryoları uyarlamadan production’a uygulamayın.

## Uyarlama notları

- `auth.users` insert kolon listesi yerel Supabase sürümüne göre değişebilir.
- `auth.uid()` claim anahtarı (`request.jwt.claims` / `request.jwt.claim.sub`) sürüme göre kontrol edilmelidir.
- `SECURITY DEFINER` fonksiyonlar `authenticated` rolüne `EXECUTE` verir; `anon` için beklenen hata `42501`, JWT’siz `authenticated` için `P0001 / not_authenticated`.
- `delete from auth.users` yalnızca disposable DB’de güvenlidir; gerçek kullanıcı verisi asla silinmez.

## Henüz yapılmayanlar

- CI job’ı pgTAP çalıştırmıyor.
- Migration dosyaları versioned değil; bkz. `docs/SUPABASE_MIGRATION_PLAN.md`.
- Canlı RLS politika değişiklikleri bu testlerle otomatik doğrulanmıyor.
