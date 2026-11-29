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
  slug text not null,
  title_tr text not null,
  title_en text not null,
  description_tr text not null,
  description_en text not null,
  target integer not null check (target > 0),
  unit_tr text not null,
  unit_en text not null,
  reward integer not null default 0 check (reward >= 0),
  week_start date not null,
  active boolean not null default true,
  unique (slug, week_start)
);

create table if not exists public.lingua_challenge_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  challenge_id uuid not null references public.lingua_challenges (id) on delete cascade,
  progress integer not null default 0 check (progress >= 0),
  joined boolean not null default false,
  rewarded boolean not null default false,
  last_progressed_on date,
  updated_at timestamptz not null default now(),
  primary key (user_id, challenge_id)
);

create table if not exists public.lingua_activities (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('words', 'goal', 'farm', 'streak')),
  text_tr text not null check (char_length(text_tr) <= 280),
  text_en text not null check (char_length(text_en) <= 280),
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
  seen_request_ids jsonb not null default '[]'::jsonb check (jsonb_array_length(seen_request_ids) <= 200),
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
  -- Never derive display_name from email: invite/peer surfaces show this value.
  insert into public.lingua_profiles (user_id, display_name, avatar_tone, invite_code)
  values (
    new.id,
    'Lingua Learner',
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
-- Direct client writes are denied; progress changes go through SECURITY DEFINER RPCs
-- so ownership, week validation, and idempotent rewards are enforced server-side.
drop policy if exists "Own challenge progress" on public.lingua_challenge_progress;
drop policy if exists "Read own and friend challenge progress" on public.lingua_challenge_progress;
create policy "Read own and friend challenge progress" on public.lingua_challenge_progress for select
  using (user_id = auth.uid() or public.lingua_is_accepted_friend(user_id));
-- Account deletion removes own rows; progress values are still RPC-only.
drop policy if exists "Delete own challenge progress" on public.lingua_challenge_progress;
create policy "Delete own challenge progress" on public.lingua_challenge_progress for delete
  using (user_id = auth.uid());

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
    select count(*) into v_recent
      from public.lingua_friendships
     where addressee_id = new.addressee_id
       and status = 'pending';
    if v_recent >= 20 then
      raise exception 'recipient_limit';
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
  select count(*) into v_recent
    from public.lingua_friendships
   where addressee_id = v_target
     and status = 'pending';
  if v_recent >= 20 then
    raise exception 'recipient_limit';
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
-- p_local_date is the client's local day, validated within ±1 day of server
-- date so timezone boundaries are handled without allowing arbitrary backdating.
create or replace function public.lingua_complete_buddy_day(p_local_date date default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v_row public.lingua_buddy_streaks%rowtype;
  v_server_today date := current_date;
  v_today date := coalesce(p_local_date, v_server_today);
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;
  if v_today < v_server_today - 1 or v_today > v_server_today + 1 then
    raise exception 'invalid_request';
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
revoke all on function public.lingua_complete_buddy_day(date) from public;
grant execute on function public.lingua_complete_buddy_day(date) to authenticated;

-- Weekly challenges are week-scoped. Seeding/upsert creates the current week row;
-- progress rows reference challenge_id, so a new week starts fresh.
create or replace function public.lingua_ensure_weekly_challenges(p_week_start date)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.lingua_challenges
    (slug, title_tr, title_en, description_tr, description_en, target, unit_tr, unit_en, reward, week_start)
  values
    ('streak-5', '5 gün üst üste çalış', 'Study 5 days in a row',
     'Her gün en az bir kelime tekrar et.', 'Review at least one word every day.',
     5, 'gün', 'days', 60, p_week_start),
    ('words-100', '100 yeni kelime öğren', 'Learn 100 new words',
     'Bu hafta yeni kelime defterini büyüt.', 'Grow your new-word notebook this week.',
     100, 'kelime', 'words', 80, p_week_start),
    ('reading-30', '30 dakika Reading tamamla', 'Complete 30 minutes of reading',
     'Okuma atölyesinde dereceli metinleri bitir.', 'Finish graded texts in the reading studio.',
     30, 'dk', 'min', 50, p_week_start),
    ('buddy-7', 'Arkadaşınla 7 günlük seri', '7-day streak with a friend',
     'Buddy Streak''i birlikte tamamla.', 'Complete the buddy streak together.',
     7, 'gün', 'days', 100, p_week_start)
  on conflict (slug, week_start) do update set
    title_tr = excluded.title_tr,
    title_en = excluded.title_en,
    description_tr = excluded.description_tr,
    description_en = excluded.description_en,
    target = excluded.target,
    unit_tr = excluded.unit_tr,
    unit_en = excluded.unit_en,
    reward = excluded.reward,
    active = true;
end $$;
revoke all on function public.lingua_ensure_weekly_challenges(date) from public;
grant execute on function public.lingua_ensure_weekly_challenges(date) to authenticated;

-- Join/leave is server-validated: ownership is auth.uid(), challenge must be in
-- the current week, and direct client writes to progress are denied by RLS.
create or replace function public.lingua_set_challenge_joined(
  p_challenge_id uuid, p_joined boolean, p_local_date date default null
)
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_server_today date := current_date;
  v_local date := coalesce(p_local_date, v_server_today);
  v_week_start date := date_trunc('week', v_local)::date;
  v_challenge public.lingua_challenges%rowtype;
  v_awarded integer := 0;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;
  if v_local < v_server_today - 1 or v_local > v_server_today + 1 then
    raise exception 'invalid_request';
  end if;
  perform public.lingua_ensure_weekly_challenges(v_week_start);
  select * into v_challenge from public.lingua_challenges where id = p_challenge_id;
  if not found or v_challenge.active is not true or v_challenge.week_start <> v_week_start then
    raise exception 'invalid_request';
  end if;
  insert into public.lingua_challenge_progress (user_id, challenge_id, progress, joined, rewarded, updated_at)
  values (auth.uid(), p_challenge_id, 0, coalesce(p_joined, false), false, now())
  on conflict (user_id, challenge_id) do update
    set joined = excluded.joined,
        updated_at = now();

  -- If the user joins after reaching target, award idempotently.
  if coalesce(p_joined, false) then
    update public.lingua_challenge_progress p
       set rewarded = true, updated_at = now()
      from public.lingua_challenges c
     where p.user_id = auth.uid()
       and p.challenge_id = c.id
       and p.challenge_id = p_challenge_id
       and p.joined = true
       and p.rewarded = false
       and p.progress >= c.target
     returning c.reward into v_awarded;
    if v_awarded is null then v_awarded := 0; end if;
  end if;
  return v_awarded;
end $$;
revoke all on function public.lingua_set_challenge_joined(uuid, boolean, date) from public;
grant execute on function public.lingua_set_challenge_joined(uuid, boolean, date) to authenticated;

-- Records session-driven challenge progress for the current week. Week validation
-- uses server week; p_local_date is validated within ±1 day of server date to
-- avoid timezone edge cases while preventing arbitrary backdating.
-- Reward granting is idempotent via progress.rewarded.
create or replace function public.lingua_record_challenge_session(
  p_words integer default 0,
  p_reading_minutes integer default 0,
  p_local_date date default null
)
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_today date := current_date;
  v_local date := coalesce(p_local_date, v_today);
  v_week_start date;
  v_row record;
  v_progress integer;
  v_awarded integer := 0;
  v_buddy_days integer := 0;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;
  if v_local < v_today - 1 or v_local > v_today + 1 then
    raise exception 'invalid_request';
  end if;
  v_week_start := date_trunc('week', v_local)::date;
  perform public.lingua_ensure_weekly_challenges(v_week_start);

  select coalesce(days, 0) into v_buddy_days
    from public.lingua_buddy_streaks
   where user_id = auth.uid();

  for v_row in
    select c.id, c.slug, c.target, c.reward, coalesce(p.progress, 0) as progress,
           coalesce(p.joined, false) as joined, coalesce(p.rewarded, false) as rewarded,
           p.last_progressed_on
      from public.lingua_challenges c
      left join public.lingua_challenge_progress p
        on p.challenge_id = c.id and p.user_id = auth.uid()
     where c.week_start = v_week_start and c.active = true
  loop
    v_progress := v_row.progress;
    if v_row.slug = 'words-100' then
      v_progress := v_progress + greatest(coalesce(p_words, 0), 0);
    elsif v_row.slug = 'reading-30' then
      v_progress := v_progress + greatest(coalesce(p_reading_minutes, 0), 0);
    elsif v_row.slug = 'streak-5' then
      if v_row.last_progressed_on is distinct from v_local then
        v_progress := v_progress + 1;
      end if;
    elsif v_row.slug = 'buddy-7' then
      v_progress := greatest(v_progress, v_buddy_days);
    end if;
    v_progress := least(v_progress, v_row.target);

    if v_progress <> v_row.progress or (v_row.slug = 'streak-5' and v_row.last_progressed_on is distinct from v_local) then
      insert into public.lingua_challenge_progress
        (user_id, challenge_id, progress, joined, rewarded, last_progressed_on, updated_at)
      values (
        auth.uid(), v_row.id, v_progress, v_row.joined, v_row.rewarded,
        case when v_row.slug = 'streak-5' then v_local else v_row.last_progressed_on end,
        now()
      )
      on conflict (user_id, challenge_id) do update set
        progress = excluded.progress,
        last_progressed_on = coalesce(excluded.last_progressed_on, public.lingua_challenge_progress.last_progressed_on),
        updated_at = now();
    end if;

    if v_row.joined and not v_row.rewarded and v_progress >= v_row.target then
      update public.lingua_challenge_progress
         set rewarded = true, progress = v_progress, updated_at = now()
       where user_id = auth.uid() and challenge_id = v_row.id and rewarded = false;
      if found then
        v_awarded := v_awarded + greatest(v_row.reward, 0);
      end if;
    end if;
  end loop;

  return v_awarded;
end $$;
revoke all on function public.lingua_record_challenge_session(integer, integer, date) from public;
grant execute on function public.lingua_record_challenge_session(integer, integer, date) to authenticated;

-- Seed current week challenges. Safe to re-run.
select public.lingua_ensure_weekly_challenges(date_trunc('week', now())::date);
