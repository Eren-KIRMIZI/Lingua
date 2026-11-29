# Supabase migrasyon planı (iskelet)

Bu belge, mevcut tek dosyalık `supabase/schema.sql` tabanını **versioned migration** akışına taşımak için önerilen düzeni tarif eder. Henüz uygulanmış bir migration, otomatik smoke test veya CI işi **yoktur**; aşağıdaki komutlar birer plan/adımdır.

## 1. Versioned migrations

- Yeni şema değişiklikleri `supabase/schema.sql` içine doğrudan eklenmez; `supabase/migrations/<UTC_timestamp>_<kısa_aciklama>.sql` dosyası olarak eklenir.
- Her migration **ileri yönlü** ve tekrar çalıştırılabilir (`if not exists`, `drop policy if exists`, `create or replace`) olmalı; uygulama koduyla aynı PR’da gelmelidir.
- `supabase/schema.sql` yalnızca ilk kurulum için okunabilir başlangıç referansı olarak kalır; yeni değişikliklerin kaynağı migration klasörüdür.
- Yerel geliştirmede `supabase start` + `supabase db reset` migration’ları sıfırdan uygular; `supabase db diff` beklenmeyen sapmaları yakalar.
- Rollback için her ileri migration’a karşılık `supabase/migrations/<timestamp>_<kısa_aciklama>_down.sql` tutulur; `down` dosyası yalnızca geri alma gerektiğinde uygulanır.

## 2. Ortam ayrımı

| Ortam | Kullanım | Kurallar |
|---|---|---|
| **Dev** | `supabase start`, `supabase db reset` | Yerel veri; migration’lar serbestçe denenir. `supabase/tests/` burada uyarlanır. |
| **Staging** | Ayrı Supabase projesi, `supabase link --project-ref <staging-ref>` | Production ile aynı migration sırası; schema diff ve smoke test zorunlu. Gerçek kullanıcı verisi kopyalanmaz. |
| **Prod** | Ayrı Supabase projesi, `supabase link --project-ref <prod-ref>` | Yalnızca staging’de onaylanmış migration’lar; değişiklik penceresi ve yedek alma öncesinde onay. Service-role anahtarı yalnızca CI/ops tarafında tutulur, istemciye girmez. |

Ortamlar arasında RLS politikaları, `auth.uid()` davranışı ve trigger’lar aynı olmalı; farklı Supabase sürümleri test edilerek doğrulanır.

## 3. Smoke testleri

Her migration sonrası (dev/staging) en az:

1. `supabase db reset` hatasız; migration sırası uygulanıyor.
2. İki test kullanıcısıyla arkadaşlık isteği gönderimi/kabulü; üçüncü kullanıcı profili okuyamıyor.
3. Arkadaş olmayan kullanıcı `lingua_challenge_progress` satırına doğrudan yazamıyor.
4. Hesap silme sonrası sosyal satırlar (`profiles`, `friendships`, `progress`, `activities`, `buddy_streaks`, `social_seen`) kalmıyor.
5. `SECURITY DEFINER` fonksiyonları JWT’siz/anon çağırıcıyı reddediyor.
6. Yedek geri yükleme (`lingua_user_backups` ve Storage) doğrulanıyor.

`supabase/tests/social_rls.test.sql` bu senaryoların pgTAP iskeletidir; **CI’a bağlı değildir** ve auth.users şemasına göre uyarlanmalıdır (bkz. `supabase/tests/README.md`).

## 4. Rollback

- Migration öncesi staging/prod için otomatik yedek veya PITR kontrol edilir.
- Küçük değişiklikler `down` dosyasıyla geri alınır; veri kaybı içeren değişikliklerde `down` yalnızca onaylıdır.
- RLS politikası değişikliklerinde eski politika `drop policy if exists` + `create policy ...` ile geri getirilir; izinler (`grant`/`revoke`) kontrol edilir.
- Geri alma sonrası smoke testleri tekrar çalıştırılır ve olay kaydı tutulur.

## 5. Bekletme (retention)

- `public.lingua_activities`: etkinlik geçmişi **30–90 gün** aralığında tutulur; ürün kararıyla bu aralıkta bir değer seçilir ve saklama süresi gizlilik metnine yansıtılır. Temizlik önerisi: `created_at < now() - interval '30 days'` (veya onaylanan üst sınır) satırları periyodik silinir.
- `public.lingua_social_seen.seen_request_ids`: kullanıcı başına **sınırlandırılmalı** (öneri: en fazla 200 kimlik). Yeni kimlik eklenirken liste `jsonb_array_length` ile kontrol edilip eski kimliklerden düşürülür; gereksiz büyüme engellenir.
- `lingua_user_backups` ve Storage nesneleri için ayrı saklama süresi/KVKK metni onayı gerekir; bu belge otomatik silme iddiası içermez.

## 6. Durum

- Bu dosya bir plandır; `supabase/migrations/` klasörü henüz oluşturulmadı.
- Retention temizliği ve `seen_request_ids` cap’i henüz kodda/migration’da uygulanmadı.
- pgTAP testleri ve smoke testleri henüz CI job’ına bağlanmadı.
