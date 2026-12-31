-- Young Crafts Academy — Supabase Schema & Security Policies
-- Paste this entire script into Supabase Dashboard -> SQL Editor -> New query -> Run.

-- 0. Private schema for internal SECURITY DEFINER helpers (not exposed to the Data API)
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- 1. Create the profiles table (linked to Supabase Auth users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  role text not null default 'student' check (role in ('student', 'admin')),
  completed_lessons text[] not null default '{}',
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index if not exists profiles_created_at_idx on public.profiles (created_at desc);
create index if not exists profiles_role_idx on public.profiles (role);

-- 2. Helper function to check if the logged-in user is an admin.
--    Lives in private schema so it is NOT exposed as a public RPC endpoint.
--    SECURITY DEFINER avoids infinite recursion in Row Level Security policies.
create or replace function private.is_admin()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

-- 3. Prevent non-admin users from escalating their own role or changing account identity fields
create or replace function private.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Allow changes from the Supabase SQL Editor / service_role / existing admins
  if (select auth.uid()) is null
     or coalesce(current_setting('request.jwt.claim.role', true), '') = 'service_role'
     or private.is_admin() then
    return new;
  end if;

  if new.role is distinct from old.role then
    raise exception 'Only an admin can change user roles.';
  end if;

  if new.id is distinct from old.id
     or new.email is distinct from old.email
     or new.created_at is distinct from old.created_at then
    raise exception 'You cannot modify protected account fields.';
  end if;

  return new;
end;
$$;

revoke all on function private.protect_profile_fields() from public, anon, authenticated;

drop trigger if exists protect_profile_fields_trigger on public.profiles;
create trigger protect_profile_fields_trigger
  before update on public.profiles
  for each row
  execute function private.protect_profile_fields();

-- 4. Automatically create a profile row whenever a new user signs up
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function private.handle_new_user();

-- 5. Backfill profiles for any Auth users that existed before this script was run
insert into public.profiles (id, full_name, email, role)
select
  id,
  coalesce(nullif(trim(raw_user_meta_data->>'full_name'), ''), split_part(email, '@', 1)),
  email,
  'student'
from auth.users
on conflict (id) do nothing;

-- 6. Enable Row Level Security (RLS) so ONLY you (admin) can see all users
alter table public.profiles enable row level security;

revoke all on public.profiles from anon;
grant select, insert, update on public.profiles to authenticated;

drop policy if exists "Users can read own profile" on public.profiles;
drop policy if exists "Admins can read all profiles" on public.profiles;
drop policy if exists "Profiles select own or admin" on public.profiles;
create policy "Profiles select own or admin"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()));

drop policy if exists "Users can insert own student profile" on public.profiles;
create policy "Users can insert own student profile"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id and role = 'student');

drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Admins can update all profiles" on public.profiles;
drop policy if exists "Profiles update own or admin" on public.profiles;
create policy "Profiles update own or admin"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()))
  with check ((select auth.uid()) = id or (select private.is_admin()));

-- 7. Quiz attempts table (topic exercises + full 25-question Python quiz)
--    Immutable once saved: students can insert & read only their own attempts;
--    admin can read all attempts. Deleting a student cascades automatically.
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  quiz_type text not null check (quiz_type in ('topic', 'full')),
  topic text,
  score integer not null check (score >= 0),
  total_questions integer not null check (total_questions > 0 and score <= total_questions),
  created_at timestamptz not null default now()
);

create index if not exists quiz_attempts_user_id_created_at_idx
  on public.quiz_attempts (user_id, created_at desc);

create index if not exists quiz_attempts_created_at_idx
  on public.quiz_attempts (created_at desc);

alter table public.quiz_attempts enable row level security;

revoke all on public.quiz_attempts from anon;
grant select, insert on public.quiz_attempts to authenticated;

drop policy if exists "Quiz attempts select own or admin" on public.quiz_attempts;
create policy "Quiz attempts select own or admin"
  on public.quiz_attempts
  for select
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

drop policy if exists "Quiz attempts insert own" on public.quiz_attempts;
create policy "Quiz attempts insert own"
  on public.quiz_attempts
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- =====================================================================
-- MAKE YOURSELF THE ONLY ADMIN:
-- 1. Open your website and sign up with your own email address.
-- 2. Come back to Supabase -> SQL Editor, uncomment the line below,
--    replace the email with yours, and click Run:
--
-- update public.profiles set role = 'admin' where email = 'your-email@example.com';
-- =====================================================================
