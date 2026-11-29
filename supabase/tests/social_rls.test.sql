-- pgTAP iskeleti (ÇALIŞTIRILABİLİR DEĞİL — iskelet)
--
-- Kapsam: sosyal RLS ve SECURITY DEFINER güvenlik senaryoları.
-- Yalnızca disposable local Supabase veritabanında çalıştırın. auth.users
-- kolonları / auth.uid() claim anahtarı yerel Supabase sürümüne göre uyarlanmalı.
-- CI'a bağlı değildir; bkz. supabase/tests/README.md.
--
-- Senaryolar:
--   1) Arkadaş olmayan kullanıcı başkasının profilini okuyamaz.
--   2) Başkasının arkadaşlık isteğini kabul edemez.
--   3) Başkasının challenge progress satırına doğrudan yazamaz.
--   4) Hesap silme sosyal satırları cascade ile kaldırır.
--   5) SECURITY DEFINER fonksiyonlar yetkisiz çağırıcıyı reddeder.

begin;

select plan(12);

-- Sabit test kimlikleri (bu transaction içinde gerçek veri varsayılmaz).
-- TODO: yerel auth.users şemasına göre kolon listesini uyarla.
insert into auth.users
  (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
   raw_user_meta_data, created_at, updated_at)
values
  ('00000000-0000-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111', 'authenticated', 'authenticated', 'rls-alice@example.test', '', now(), '{}'::jsonb, now(), now()),
  ('00000000-0000-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222', 'authenticated', 'authenticated', 'rls-bob@example.test', '', now(), '{}'::jsonb, now(), now()),
  ('00000000-0000-0000-0000-000000000000', '33333333-3333-3333-3333-333333333333', 'authenticated', 'authenticated', 'rls-mallory@example.test', '', now(), '{}'::jsonb, now(), now());

-- lingua_on_auth_user_created trigger'ı profilleri açar; aşağıdaki satırlar
-- RLS'i bypass eden superuser bağlamında kurulur.
insert into public.lingua_friendships (id, requester_id, addressee_id, status)
values ('44444444-4444-4444-4444-444444444444',
        '11111111-1111-1111-1111-111111111111',
        '22222222-2222-2222-2222-222222222222', 'pending');

insert into public.lingua_challenges
  (id, slug, title_tr, title_en, description_tr, description_en,
   target, unit_tr, unit_en, reward, week_start, active)
values ('55555555-5555-5555-5555-555555555555', 'rls-test', 'RLS testi', 'RLS test',
        'Salt okunur test', 'Read-only test', 1, 'gün', 'day', 0,
        date_trunc('week', now())::date, true);

insert into public.lingua_challenge_progress (user_id, challenge_id, progress, joined)
values ('22222222-2222-2222-2222-222222222222',
        '55555555-5555-5555-5555-555555555555', 3, true);

insert into public.lingua_activities (id, actor_id, kind, text_tr, text_en)
values ('66666666-6666-6666-6666-666666666666',
        '11111111-1111-1111-1111-111111111111', 'words', 'test', 'test');

insert into public.lingua_buddy_streaks (user_id, friend_id, days)
values ('11111111-1111-1111-1111-111111111111',
        '22222222-2222-2222-2222-222222222222', 1);

insert into public.lingua_social_seen (user_id, last_seen_at, seen_request_ids)
values ('22222222-2222-2222-2222-222222222222', now(),
        '["44444444-4444-4444-4444-444444444444"]'::jsonb);

-- Mallory olarak authenticated JWT: ne arkadaş ne de request peer.
set local role authenticated;
set local request.jwt.claims = '{"sub":"33333333-3333-3333-3333-333333333333","role":"authenticated"}';
set local request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';

select is(
  (select count(*)::int from public.lingua_profiles
    where user_id = '22222222-2222-2222-2222-222222222222'),
  0,
  'arkadaş olmayan kullanıcı başkasının profilini okuyamaz'
);

-- SECURITY DEFINER RPC, alıcı olmayan çağırıcıda invalid_request fırlatmalı.
select throws_ok(
  $$select public.lingua_respond_friend_request('44444444-4444-4444-4444-444444444444', true)$$,
  'P0001', 'invalid_request',
  'başkasının arkadaşlık isteği kabul edilemez'
);

-- RLS with check (user_id = auth.uid()) başkasına progress yazımını engeller.
select throws_ok(
  $$insert into public.lingua_challenge_progress (user_id, challenge_id, progress)
    values ('22222222-2222-2222-2222-222222222222',
            '55555555-5555-5555-5555-555555555555', 99)$$,
  '42501',
  'başkasının challenge progress satırına doğrudan yazılamaz'
);

-- Authenticated rol ama JWT claim yok: SECURITY DEFINER fonksiyonlar auth.uid() null reddi.
reset request.jwt.claims;
reset request.jwt.claim.sub;

select throws_ok(
  $$select public.lingua_send_friend_request('LG-RLS-TEST')$$,
  'P0001', 'not_authenticated',
  'claim yok: send_friend_request reddedilir'
);

select throws_ok(
  $$select public.lingua_complete_buddy_day()$$,
  'P0001', 'not_authenticated',
  'claim yok: complete_buddy_day reddedilir'
);

-- anon rolü bu fonksiyonlar için EXECUTE iznine sahip olmamalı.
set local role anon;

select throws_ok(
  $$select public.lingua_send_friend_request('LG-RLS-TEST')$$,
  '42501',
  'anon rolü SECURITY DEFINER RPC çalıştıramaz'
);

-- Hesap silme: auth.users FK'leri ON DELETE CASCADE olduğu için sosyal satırlar kalkmalı.
reset role;

delete from auth.users
 where id in ('11111111-1111-1111-1111-111111111111',
              '22222222-2222-2222-2222-222222222222');

select is(
  (select count(*)::int from public.lingua_profiles
    where user_id in ('11111111-1111-1111-1111-111111111111',
                      '22222222-2222-2222-2222-222222222222')),
  0, 'silme sonrası profil satırı kalmaz'
);
select is(
  (select count(*)::int from public.lingua_friendships
    where requester_id in ('11111111-1111-1111-1111-111111111111',
                           '22222222-2222-2222-2222-222222222222')
       or addressee_id in ('11111111-1111-1111-1111-111111111111',
                           '22222222-2222-2222-2222-222222222222')),
  0, 'silme sonrası arkadaşlık satırı kalmaz'
);
select is(
  (select count(*)::int from public.lingua_challenge_progress
    where user_id in ('11111111-1111-1111-1111-111111111111',
                      '22222222-2222-2222-2222-222222222222')),
  0, 'silme sonrası challenge progress satırı kalmaz'
);
select is(
  (select count(*)::int from public.lingua_activities
    where actor_id in ('11111111-1111-1111-1111-111111111111',
                       '22222222-2222-2222-2222-222222222222')),
  0, 'silme sonrası aktivite satırı kalmaz'
);
select is(
  (select count(*)::int from public.lingua_buddy_streaks
    where user_id in ('11111111-1111-1111-1111-111111111111',
                      '22222222-2222-2222-2222-222222222222')
       or friend_id in ('11111111-1111-1111-1111-111111111111',
                        '22222222-2222-2222-2222-222222222222')),
  0, 'silme sonrası buddy streak satırı kalmaz'
);
select is(
  (select count(*)::int from public.lingua_social_seen
    where user_id in ('11111111-1111-1111-1111-111111111111',
                      '22222222-2222-2222-2222-222222222222')),
  0, 'silme sonrası okunma durumu satırı kalmaz'
);

select * from finish();
rollback;
