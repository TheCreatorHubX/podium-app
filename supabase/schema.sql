-- Podium: database schema. Paste this whole file into Supabase > SQL Editor > New query, then Run.
-- Safe to run again: it only creates what is missing and replaces functions.

-- 1. Profiles: one row per user (guest or signed up), with a summary for the admin and the full app state for sync.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  goal text not null default '',
  email text,
  is_admin boolean not null default false,
  xp integer not null default 0,
  stars integer not null default 0,
  streak integer not null default 0,
  lessons_done integer not null default 0,
  takes_count integer not null default 0,
  speak_seconds integer not null default 0,
  current_lesson text,
  state jsonb,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Events: what happens in the app, for analytics.
create table if not exists public.events (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  session_id text,
  name text not null,
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists events_created_idx on public.events (created_at desc);
create index if not exists events_user_idx on public.events (user_id, created_at desc);
create index if not exists events_name_idx on public.events (name, created_at desc);

-- 3. Who is an admin. Security definer so policies can call it without recursion.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

-- 4. Row level security: users see and change only their own rows; admins can read everything.
alter table public.profiles enable row level security;
alter table public.events enable row level security;

drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "own profile insert" on public.profiles;
create policy "own profile insert" on public.profiles for insert with check (id = auth.uid());
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "own events insert" on public.events;
create policy "own events insert" on public.events for insert with check (user_id = auth.uid());
drop policy if exists "admin events read" on public.events;
create policy "admin events read" on public.events for select using (user_id = auth.uid() or public.is_admin());

-- Users may never make themselves admin: only these columns are writable from the app.
revoke insert, update on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, name, goal, email, xp, stars, streak, lessons_done, takes_count, speak_seconds, current_lesson, state, last_seen_at, updated_at)
  on public.profiles to authenticated;
grant update (id, name, goal, email, xp, stars, streak, lessons_done, takes_count, speak_seconds, current_lesson, state, last_seen_at, updated_at)
  on public.profiles to authenticated;
grant select, insert on public.events to authenticated;

-- 5. Admin analytics. Each function refuses anyone who is not an admin.
create or replace function public.admin_daily(days integer default 30)
returns table (day date, active_users bigint, new_users bigint, lessons bigint, speeches bigint, speak_minutes numeric)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return query
  with d as (select generate_series((now() at time zone 'Africa/Lagos')::date - (days - 1), (now() at time zone 'Africa/Lagos')::date, interval '1 day')::date as day)
  select d.day,
    (select count(distinct e.user_id) from events e where (e.created_at at time zone 'Africa/Lagos')::date = d.day),
    (select count(*) from profiles p where (p.created_at at time zone 'Africa/Lagos')::date = d.day),
    (select count(*) from events e where e.name = 'lesson_complete' and (e.created_at at time zone 'Africa/Lagos')::date = d.day),
    (select count(*) from events e where e.name = 'take_saved' and (e.created_at at time zone 'Africa/Lagos')::date = d.day),
    (select round(coalesce(sum((e.props->>'seconds')::numeric), 0) / 60, 1) from events e where e.name = 'take_saved' and (e.created_at at time zone 'Africa/Lagos')::date = d.day)
  from d order by d.day;
end $$;

create or replace function public.admin_lessons()
returns table (lesson_id text, starts bigint, completions bigint, learners bigint, avg_accuracy numeric, avg_seconds numeric)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return query
  select coalesce(s.lid, c.lid), coalesce(s.n, 0), coalesce(c.n, 0), coalesce(c.users, 0), c.acc, c.secs
  from (select props->>'lessonId' lid, count(*) n from events where name = 'lesson_start' group by 1) s
  full join (select props->>'lessonId' lid, count(*) n, count(distinct user_id) users,
               round(avg((props->>'accuracy')::numeric), 0) acc, round(avg((props->>'seconds')::numeric), 0) secs
             from events where name = 'lesson_complete' group by 1) c on c.lid = s.lid;
end $$;

create or replace function public.admin_exercises()
returns table (lesson_id text, ex_index integer, ex_type text, attempts bigint, first_try_correct numeric)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return query
  select props->>'lessonId', (props->>'index')::int, props->>'type', count(*),
    round(100.0 * avg(case when (props->>'correct')::boolean then 1 else 0 end), 0)
  from events where name = 'exercise_result' and props ? 'correct' and props->>'correct' is not null and (props->>'firstTry')::boolean
  group by 1, 2, 3;
end $$;

create or replace function public.admin_summary()
returns table (users bigint, signed_up bigint, active_today bigint, active_7d bigint, active_30d bigint,
               lessons bigint, speeches bigint, speak_minutes numeric, avg_streak numeric, avg_wpm numeric, avg_fillers_per_min numeric)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return query select
    (select count(*) from profiles),
    (select count(*) from profiles where email is not null),
    (select count(distinct user_id) from events where created_at > now() - interval '1 day'),
    (select count(distinct user_id) from events where created_at > now() - interval '7 days'),
    (select count(distinct user_id) from events where created_at > now() - interval '30 days'),
    (select count(*) from events where name = 'lesson_complete'),
    (select count(*) from events where name = 'take_saved'),
    (select round(coalesce(sum((props->>'seconds')::numeric), 0) / 60, 1) from events where name = 'take_saved'),
    (select round(avg(streak), 1) from profiles where streak > 0),
    (select round(avg((props->>'wpm')::numeric), 0) from events where name = 'take_saved' and (props->>'wpm')::numeric > 0),
    (select round(avg((props->>'fillers')::numeric / greatest((props->>'seconds')::numeric / 60, 0.25)), 1) from events where name = 'take_saved');
end $$;

grant execute on function public.admin_daily(integer), public.admin_lessons(), public.admin_exercises(), public.admin_summary(), public.is_admin() to authenticated;
