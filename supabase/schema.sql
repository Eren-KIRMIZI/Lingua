-- Lingua Cloud Backup & Progress Schema (Supabase PostgreSQL)
-- Run this once in your Supabase SQL Editor.

-- 1. User Backup Snapshots Table (Primary Cloud Store)
create table if not exists public.lingua_user_backups (
  user_id uuid primary key references auth.users (id) on delete cascade,
  payload jsonb not null,
  words_count integer not null default 0,
  checksum text,
  updated_at timestamptz not null default now()
);

alter table public.lingua_user_backups enable row level security;

drop policy if exists "Users can read own backup" on public.lingua_user_backups;
create policy "Users can read own backup"
  on public.lingua_user_backups
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can upsert own backup" on public.lingua_user_backups;
create policy "Users can upsert own backup"
  on public.lingua_user_backups
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own backup" on public.lingua_user_backups;
create policy "Users can update own backup"
  on public.lingua_user_backups
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Required for "delete all my data": without this policy RLS silently deletes 0 rows.
drop policy if exists "Users can delete own backup" on public.lingua_user_backups;
create policy "Users can delete own backup"
  on public.lingua_user_backups
  for delete
  using (auth.uid() = user_id);

-- 2. Lightweight Keep-Alive Ping Table (Prevents Free-Tier Pause)
create table if not exists public.keepalive_ping (
  id integer primary key default 1,
  pinged_at timestamptz not null default now()
);

alter table public.keepalive_ping enable row level security;

drop policy if exists "Allow anon keepalive read" on public.keepalive_ping;
create policy "Allow anon keepalive read"
  on public.keepalive_ping
  for select
  using (true);

insert into public.keepalive_ping (id) values (1)
on conflict (id) do nothing;

-- 3. Private Storage Bucket for Backup Files
insert into storage.buckets (id, name, public)
values ('lingua-backups', 'lingua-backups', false)
on conflict (id) do nothing;

drop policy if exists "Users access own backup files" on storage.objects;
create policy "Users access own backup files"
  on storage.objects
  for all
  using (bucket_id = 'lingua-backups' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'lingua-backups' and auth.uid()::text = (storage.foldername(name))[1]);

-- 4. Social graph (Sprint 7)
-- All social rows are owned by auth.users; the client uses the anon key + user
-- JWT only. No service-role key is needed or stored in the web bundle.

create table if not exists public.lingua_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Lingua Learner',
  avatar_tone text not null default 'lime'
    check (avatar_tone in ('lime', 'green', 'blue', 'rose', 'amber', 'violet')),
  invite_code text not null unique default ('LG-' || upper(substr(md5(gen_random_uuid()::text), 1, 8))),
  weekly_goal integer not null default 100 check (weekly_goal between 1 and 10000),
  weekly_words integer not null default 0 check (weekly_words >= 0),
  weekly_activity jsonb not null default '[0,0,0,0,0,0,0]'::jsonb,
  total_words integer not null default 0 check (total_words >= 0),
  learned_words integer not null default 0 check (learned_words >= 0),
  current_streak integer not null default 0 check (current_streak >= 0),
  farm jsonb not null default '{"items":[],"ambience":"morning","rankTr":"","rankEn":""}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Covers projects where the table already existed before this default.
alter table public.lingua_profiles
  alter column invite_code set default ('LG-' || upper(substr(md5(gen_random_uuid()::text), 1, 8)));

create table if not exists public.lingua_friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users (id) on delete cascade,
  addressee_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (requester_id <> addressee_id)
);

-- One live relationship per unordered pair; declined requests may be retried.
create unique index if not exists lingua_friendship_live_pair_uq
  on public.lingua_friendships (least(requester_id::text, addressee_id::text), greatest(requester_id::text, addressee_id::text))
  where status in ('pending', 'accepted');
create index if not exists lingua_friendship_addressee_idx
  on public.lingua_friendships (addressee_id, status);

create table if not exists public.lingua_challenges (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_tr text not null,
  title_en text not null,
  description_tr text not null,
  description_en text not null,
  target integer not null check (target > 0),
  unit_tr text not null,
  unit_en text not null,
  reward integer not null default 0 check (reward >= 0),
  week_start date not null,
  active boolean not null default true
);

create table if not exists public.lingua_challenge_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  challenge_id uuid not null references public.lingua_challenges (id) on delete cascade,
  progress integer not null default 0 check (progress >= 0),
  joined boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, challenge_id)
);

create table if not exists public.lingua_activities (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('words', 'goal', 'farm', 'streak')),
  text_tr text not null,
  text_en text not null,
  created_at timestamptz not null default now()
);
create index if not exists lingua_activities_feed_idx
  on public.lingua_activities (actor_id, created_at desc);

create table if not exists public.lingua_buddy_streaks (
  user_id uuid primary key references auth.users (id) on delete cascade,
  friend_id uuid not null references auth.users (id) on delete cascade,
  days integer not null default 0 check (days >= 0),
  weekly_done integer not null default 0 check (weekly_done >= 0),
  weekly_target integer not null default 7 check (weekly_target > 0),
  last_completed_date date,
  updated_at timestamptz not null default now()
);

create table if not exists public.lingua_social_seen (
  user_id uuid primary key references auth.users (id) on delete cascade,
  last_seen_at timestamptz,
  seen_request_ids jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- SECURITY DEFINER avoids recursive RLS between profiles and friendships.
-- It only answers "is p_other an accepted friend of the caller?".
create or replace function public.lingua_is_accepted_friend(p_other uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.lingua_friendships f
    where f.status = 'accepted'
      and ((f.requester_id = auth.uid() and f.addressee_id = p_other)
        or (f.addressee_id = auth.uid() and f.requester_id = p_other))
  );
$$;
revoke all on function public.lingua_is_accepted_friend(uuid) from public;
grant execute on function public.lingua_is_accepted_friend(uuid) to authenticated;

-- Pending request peers are readable so an invitation shows the real name,
-- while unrelated profiles stay hidden. SECURITY DEFINER avoids RLS recursion.
create or replace function public.lingua_is_friend_request_peer(p_other uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.lingua_friendships f
    where f.status = 'pending'
      and ((f.requester_id = auth.uid() and f.addressee_id = p_other)
        or (f.addressee_id = auth.uid() and f.requester_id = p_other))
  );
$$;
revoke all on function public.lingua_is_friend_request_peer(uuid) from public;
grant execute on function public.lingua_is_friend_request_peer(uuid) to authenticated;

-- A profile is created on signup so every user has a stable invite code.
create or replace function public.lingua_on_auth_user_created()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_code text;
  v_tones text[] := array['lime', 'green', 'blue', 'rose', 'amber', 'violet'];
begin
  loop
    v_code := 'LG-' || upper(substr(md5(new.id::text || random()::text), 1, 8));
    exit when not exists (select 1 from public.lingua_profiles where invite_code = v_code);
  end loop;
  insert into public.lingua_profiles (user_id, display_name, avatar_tone, invite_code)
  values (
    new.id,
    coalesce(nullif(split_part(coalesce(new.email, ''), '@', 1), ''), 'Lingua Learner'),
    v_tones[1 + (abs(hashtext(new.id::text)::bigint) % 6)::int],
    v_code
  )
  on conflict (user_id) do nothing;
  return new;
end $$;

drop trigger if exists lingua_create_profile on auth.users;
create trigger lingua_create_profile
  after insert on auth.users
  for each row execute function public.lingua_on_auth_user_created();

-- RLS: profiles are visible to the owner and accepted friends only.
alter table public.lingua_profiles enable row level security;
drop policy if exists "Read own or friend profile" on public.lingua_profiles;
create policy "Read own or friend profile" on public.lingua_profiles for select
  using (
    user_id = auth.uid()
    or public.lingua_is_accepted_friend(user_id)
    or public.lingua_is_friend_request_peer(user_id)
  );
drop policy if exists "Insert own profile" on public.lingua_profiles;
create policy "Insert own profile" on public.lingua_profiles for insert
  with check (user_id = auth.uid());
drop policy if exists "Update own profile" on public.lingua_profiles;
create policy "Update own profile" on public.lingua_profiles for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "Delete own profile" on public.lingua_profiles;
create policy "Delete own profile" on public.lingua_profiles for delete
  using (user_id = auth.uid());

alter table public.lingua_friendships enable row level security;
drop policy if exists "Read own friendships" on public.lingua_friendships;
create policy "Read own friendships" on public.lingua_friendships for select
  using (requester_id = auth.uid() or addressee_id = auth.uid());
drop policy if exists "Send own request" on public.lingua_friendships;
create policy "Send own request" on public.lingua_friendships for insert
  with check (requester_id = auth.uid());
drop policy if exists "Respond to request" on public.lingua_friendships;
create policy "Respond to request" on public.lingua_friendships for update
  using (addressee_id = auth.uid()) with check (addressee_id = auth.uid());
drop policy if exists "Remove own friendship" on public.lingua_friendships;
create policy "Remove own friendship" on public.lingua_friendships for delete
  using (requester_id = auth.uid() or addressee_id = auth.uid());

alter table public.lingua_challenges enable row level security;
drop policy if exists "Authenticated users read challenges" on public.lingua_challenges;
create policy "Authenticated users read challenges" on public.lingua_challenges for select
  using (auth.role() = 'authenticated');

alter table public.lingua_challenge_progress enable row level security;
drop policy if exists "Own challenge progress" on public.lingua_challenge_progress;
create policy "Own challenge progress" on public.lingua_challenge_progress for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "Read own and friend challenge progress" on public.lingua_challenge_progress;
create policy "Read own and friend challenge progress" on public.lingua_challenge_progress for select
  using (user_id = auth.uid() or public.lingua_is_accepted_friend(user_id));

alter table public.lingua_activities enable row level security;
drop policy if exists "Read own and friend activities" on public.lingua_activities;
create policy "Read own and friend activities" on public.lingua_activities for select
  using (actor_id = auth.uid() or public.lingua_is_accepted_friend(actor_id));
drop policy if exists "Write own activities" on public.lingua_activities;
create policy "Write own activities" on public.lingua_activities for insert
  with check (actor_id = auth.uid());
drop policy if exists "Delete own activities" on public.lingua_activities;
create policy "Delete own activities" on public.lingua_activities for delete
  using (actor_id = auth.uid());

alter table public.lingua_buddy_streaks enable row level security;
drop policy if exists "Own buddy streak" on public.lingua_buddy_streaks;
create policy "Own buddy streak" on public.lingua_buddy_streaks for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

alter table public.lingua_social_seen enable row level security;
drop policy if exists "Own social read state" on public.lingua_social_seen;
create policy "Own social read state" on public.lingua_social_seen for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Table-level guard: direct client writes and RPC writes both pass through it.
-- Without this, a client could skip the RPC and the hourly invite cap.
create or replace function public.lingua_friendships_write_guard()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_recent integer;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;
  if tg_op = 'INSERT' then
    if new.requester_id <> auth.uid() then
      raise exception 'invalid_request';
    end if;
    select count(*) into v_recent
      from public.lingua_friendships
     where requester_id = auth.uid()
       and created_at > now() - interval '1 hour';
    if v_recent >= 10 then
      raise exception 'rate_limited';
    end if;
  elsif tg_op = 'UPDATE' then
    -- The addressee may only respond once, and may not rewrite the pair.
    if new.requester_id <> old.requester_id
       or new.addressee_id <> old.addressee_id
       or old.status <> 'pending'
       or new.status not in ('accepted', 'declined')
       or new.addressee_id <> auth.uid() then
      raise exception 'invalid_request';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists lingua_friendships_write_guard on public.lingua_friendships;
create trigger lingua_friendships_write_guard
  before insert or update on public.lingua_friendships
  for each row execute function public.lingua_friendships_write_guard();

-- Removing a friendship must not leave a stale buddy streak on the other side.
create or replace function public.lingua_on_friendship_delete()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from public.lingua_buddy_streaks
   where (user_id = old.requester_id and friend_id = old.addressee_id)
      or (user_id = old.addressee_id and friend_id = old.requester_id);
  return old;
end $$;

drop trigger if exists lingua_friendships_cleanup on public.lingua_friendships;
create trigger lingua_friendships_cleanup
  after delete on public.lingua_friendships
  for each row execute function public.lingua_on_friendship_delete();

-- Invite by code: RLS hides other profiles, so lookup runs as SECURITY DEFINER
-- with explicit caller checks. The hourly cap is enforced by the trigger above,
-- so direct client inserts cannot bypass it; the UI cooldown is cosmetic.
create or replace function public.lingua_send_friend_request(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_target uuid;
  v_existing uuid;
  v_recent integer;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;
  if p_code is null or btrim(p_code) = '' then
    raise exception 'invalid_code';
  end if;
  select user_id into v_target
    from public.lingua_profiles
   where invite_code = upper(btrim(p_code));
  if v_target is null then
    raise exception 'invalid_code';
  end if;
  if v_target = auth.uid() then
    raise exception 'self_invite';
  end if;
  select count(*) into v_recent
    from public.lingua_friendships
   where requester_id = auth.uid()
     and created_at > now() - interval '1 hour';
  if v_recent >= 10 then
    raise exception 'rate_limited';
  end if;
  select id into v_existing
    from public.lingua_friendships
   where status in ('pending', 'accepted')
     and ((requester_id = auth.uid() and addressee_id = v_target)
       or (requester_id = v_target and addressee_id = auth.uid()));
  if v_existing is not null then
    raise exception 'already_related';
  end if;
  insert into public.lingua_friendships (requester_id, addressee_id)
  values (auth.uid(), v_target)
  returning id into v_existing;
  insert into public.lingua_activities (actor_id, kind, text_tr, text_en)
  values (auth.uid(), 'goal', 'Arkadaşlık isteği gönderildi.', 'Friend request sent.');
  return v_existing;
end $$;
revoke all on function public.lingua_send_friend_request(text) from public;
grant execute on function public.lingua_send_friend_request(text) to authenticated;

-- Accept/decline must be atomic with buddy rows and the feed entry; the
-- ownership check is explicit because this function is SECURITY DEFINER.
create or replace function public.lingua_respond_friend_request(p_id uuid, p_accept boolean)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v_row public.lingua_friendships%rowtype;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;
  select * into v_row from public.lingua_friendships where id = p_id for update;
  if not found or v_row.addressee_id <> auth.uid() or v_row.status <> 'pending' then
    raise exception 'invalid_request';
  end if;
  update public.lingua_friendships
     set status = case when p_accept then 'accepted' else 'declined' end,
         updated_at = now()
   where id = p_id;
  if p_accept then
    insert into public.lingua_buddy_streaks (user_id, friend_id)
    values (auth.uid(), v_row.requester_id)
    on conflict (user_id) do update set friend_id = excluded.friend_id;
    insert into public.lingua_buddy_streaks (user_id, friend_id)
    values (v_row.requester_id, auth.uid())
    on conflict (user_id) do update set friend_id = excluded.friend_id;
    insert into public.lingua_activities (actor_id, kind, text_tr, text_en)
    values (v_row.requester_id, 'streak', 'Yeni bir arkadaşlık kuruldu.', 'A new friendship started.');
  end if;
  return p_accept;
end $$;
revoke all on function public.lingua_respond_friend_request(uuid, boolean) from public;
grant execute on function public.lingua_respond_friend_request(uuid, boolean) to authenticated;

-- Idempotent daily buddy check-in; a missed day restarts the streak at 1.
create or replace function public.lingua_complete_buddy_day()
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v_row public.lingua_buddy_streaks%rowtype;
  v_today date := current_date;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;
  select * into v_row from public.lingua_buddy_streaks where user_id = auth.uid();
  if not found then
    return false;
  end if;
  if v_row.last_completed_date = v_today then
    return true;
  end if;
  update public.lingua_buddy_streaks
     set days = case when v_row.last_completed_date = v_today - 1 then v_row.days + 1 else 1 end,
         weekly_done = weekly_done + 1,
         last_completed_date = v_today,
         updated_at = now()
   where user_id = auth.uid();
  return true;
end $$;
revoke all on function public.lingua_complete_buddy_day() from public;
grant execute on function public.lingua_complete_buddy_day() to authenticated;

-- Seed one week of challenges. Safe to re-run.
insert into public.lingua_challenges
  (slug, title_tr, title_en, description_tr, description_en, target, unit_tr, unit_en, reward, week_start)
values
  ('streak-5', '5 gün üst üste çalış', 'Study 5 days in a row',
   'Her gün en az bir kelime tekrar et.', 'Review at least one word every day.',
   5, 'gün', 'days', 60, date_trunc('week', now())::date),
  ('words-100', '100 yeni kelime öğren', 'Learn 100 new words',
   'Bu hafta yeni kelime defterini büyüt.', 'Grow your new-word notebook this week.',
   100, 'kelime', 'words', 80, date_trunc('week', now())::date),
  ('reading-30', '30 dakika Reading tamamla', 'Complete 30 minutes of reading',
   'Okuma atölyesinde dereceli metinleri bitir.', 'Finish graded texts in the reading studio.',
   30, 'dk', 'min', 50, date_trunc('week', now())::date),
  ('buddy-7', 'Arkadaşınla 7 günlük seri', '7-day streak with a friend',
   'Buddy Streak''i birlikte tamamla.', 'Complete the buddy streak together.',
   7, 'gün', 'days', 100, date_trunc('week', now())::date)
on conflict (slug) do nothing;
