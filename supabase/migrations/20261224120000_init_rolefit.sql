-- RoleFit AI initial schema migration
-- Tables: public.profiles, public.analyses
-- Security: Strict RLS + column-level privacy for public reports

create extension if not exists pgcrypto;

-- 1. Profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

revoke all on table public.profiles from anon;
grant select, insert, update on table public.profiles to authenticated;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Sync new Auth users into public.profiles automatically
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), '')
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(excluded.full_name, public.profiles.full_name);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Analyses table
create table if not exists public.analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  job_title text not null check (char_length(trim(job_title)) between 2 and 160),
  job_description text not null check (char_length(trim(job_description)) between 20 and 20000),
  resume_text text not null check (char_length(trim(resume_text)) between 20 and 30000),
  match_score integer not null check (match_score between 0 and 100),
  summary_json jsonb not null,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_analyses_user_created_at
  on public.analyses (user_id, created_at desc);

create index if not exists idx_analyses_public_id
  on public.analyses (id)
  where is_public = true;

alter table public.analyses enable row level security;

-- Lock down anonymous privileges to non-sensitive columns only
revoke all on table public.analyses from anon;
grant select (id, job_title, match_score, summary_json, is_public, created_at)
  on table public.analyses to anon;

grant select, insert, update, delete on table public.analyses to authenticated;

-- Owner-only policies for authenticated users
drop policy if exists "analyses_owner_select" on public.analyses;
create policy "analyses_owner_select"
  on public.analyses
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "analyses_owner_insert" on public.analyses;
create policy "analyses_owner_insert"
  on public.analyses
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "analyses_owner_update" on public.analyses;
create policy "analyses_owner_update"
  on public.analyses
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "analyses_owner_delete" on public.analyses;
create policy "analyses_owner_delete"
  on public.analyses
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- Public read policy for anon ONLY when is_public = true
-- (Column-level GRANT above prevents reading user_id, job_description, or resume_text)
drop policy if exists "analyses_public_select_anon" on public.analyses;
create policy "analyses_public_select_anon"
  on public.analyses
  for select
  to anon
  using (is_public = true);

-- 3. Safe RPC for reading any public report without exposing PII
-- Works identically for signed-out visitors AND other signed-in users
create or replace function public.get_public_analysis(report_id uuid)
returns table (
  id uuid,
  job_title text,
  match_score integer,
  summary_json jsonb,
  is_public boolean,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    a.id,
    a.job_title,
    a.match_score,
    a.summary_json,
    a.is_public,
    a.created_at
  from public.analyses a
  where a.id = report_id
    and a.is_public = true
  limit 1;
$$;

revoke all on function public.get_public_analysis(uuid) from public;
grant execute on function public.get_public_analysis(uuid) to anon, authenticated;
