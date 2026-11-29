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
