-- ============================================================
-- FitPath — Supabase schema
-- Run this in the Supabase SQL Editor (one shot).
-- ============================================================

-- ---------- 1. Tables ----------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  avatar text,
  role text not null default 'student' check (role in ('student','coach')),
  coach_id uuid references public.profiles(id) on delete set null,
  coherence int default 0,
  missed int default 0,
  last_seen timestamptz default now(),
  note text,
  needs_attention boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.sessions (
  id text primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  week int not null default 1,
  day_index int not null default 0,
  title text,
  started_at timestamptz,
  ended_at timestamptz,
  status text check (status in ('active','done','abandoned')) default 'active',
  duration_sec int default 0,
  coherence jsonb,
  created_at timestamptz default now()
);

create index if not exists sessions_user_idx on public.sessions(user_id, created_at desc);

create table if not exists public.set_logs (
  id text primary key,
  session_id text references public.sessions(id) on delete cascade,
  exercise_id text,
  set_index int,
  weight numeric,
  reps int,
  rpe int,
  ts timestamptz default now()
);

create index if not exists logs_session_idx on public.set_logs(session_id);

create table if not exists public.nudges (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles(id) on delete cascade,
  coach_id uuid references public.profiles(id) on delete set null,
  tone text,
  text text not null,
  read boolean default false,
  created_at timestamptz default now()
);

create index if not exists nudges_student_idx on public.nudges(student_id, created_at desc);

create table if not exists public.clips (
  id text primary key,
  student_id uuid references public.profiles(id) on delete cascade,
  exercise_id text,
  exercise_name text,
  meta text,
  icon text,
  status text check (status in ('wait','ok','rev')) default 'wait',
  coach_note text,
  created_at timestamptz default now(),
  reviewed_at timestamptz
);

create index if not exists clips_student_idx on public.clips(student_id, created_at desc);

-- ---------- 2. Leaderboard view ----------

create or replace view public.leaderboard as
select
  p.id,
  p.name,
  coalesce(
    (select count(*) from public.sessions s
     where s.user_id = p.id
       and s.status = 'done'
       and s.ended_at >= now() - interval '7 days'),
    0
  )::int as sessions_done,
  3 as sessions_target,
  coalesce(p.coherence, 0) as streak,
  coalesce(
    (select round(avg((s.coherence->>'overall')::int))
     from public.sessions s
     where s.user_id = p.id and s.status = 'done'),
    0
  )::int as score,
  'A'::text as group_name,
  false as is_me
from public.profiles p
where p.role = 'student';

-- ---------- 3. Row Level Security ----------

alter table public.profiles   enable row level security;
alter table public.sessions   enable row level security;
alter table public.set_logs   enable row level security;
alter table public.nudges     enable row level security;
alter table public.clips      enable row level security;

-- Profiles ---------------------------------------------------
drop policy if exists "profiles self read" on public.profiles;
create policy "profiles self read"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self update"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "profiles coach read" on public.profiles;
create policy "profiles coach read"
  on public.profiles for select
  using (
    exists (
      select 1 from public.profiles c
      where c.id = auth.uid()
        and c.role = 'coach'
        and public.profiles.coach_id = c.id
    )
  );

-- Sessions ---------------------------------------------------
drop policy if exists "sessions self all" on public.sessions;
create policy "sessions self all"
  on public.sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Set logs ---------------------------------------------------
drop policy if exists "logs self all" on public.set_logs;
create policy "logs self all"
  on public.set_logs for all
  using (
    exists (
      select 1 from public.sessions s
      where s.id = public.set_logs.session_id
        and s.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.sessions s
      where s.id = public.set_logs.session_id
        and s.user_id = auth.uid()
    )
  );

-- Nudges -----------------------------------------------------
drop policy if exists "nudges student read" on public.nudges;
create policy "nudges student read"
  on public.nudges for select
  using (auth.uid() = student_id);

drop policy if exists "nudges coach insert" on public.nudges;
create policy "nudges coach insert"
  on public.nudges for insert
  with check (auth.uid() = coach_id);

drop policy if exists "nudges coach read" on public.nudges;
create policy "nudges coach read"
  on public.nudges for select
  using (auth.uid() = coach_id);

-- Clips ------------------------------------------------------
drop policy if exists "clips student all" on public.clips;
create policy "clips student all"
  on public.clips for all
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

drop policy if exists "clips coach read" on public.clips;
create policy "clips coach read"
  on public.clips for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = public.clips.student_id
        and p.coach_id = auth.uid()
    )
  );

drop policy if exists "clips coach update" on public.clips;
create policy "clips coach update"
  on public.clips for update
  using (
    exists (
      select 1 from public.profiles p
      where p.id = public.clips.student_id
        and p.coach_id = auth.uid()
    )
  );

-- ---------- 4. Trigger: create profile on signup ----------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, name, avatar, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    upper(substring(coalesce(new.raw_user_meta_data->>'name', new.email) from 1 for 1)),
    coalesce(new.raw_user_meta_data->>'role', 'student')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------- 5. Seed demo data (optional) ----------

-- Uncomment after creating at least one coach account and replacing the UUID:

-- insert into public.profiles (id, name, avatar, role, coach_id, coherence, missed, note, needs_attention)
-- values
--   ('00000000-0000-0000-0000-000000000001', 'رضا محمدی',  'ر', 'student', '<COACH_UUID>', 54, 2, '۲ جلسه غیبت', true),
--   ('00000000-0000-0000-0000-000000000002', 'سارا کریمی', 'س', 'student', '<COACH_UUID>', 61, 1, 'پرش وزنه ۳۵٪ • کلیپ منتظر', true),
--   ('00000000-0000-0000-0000-000000000003', 'مهدی رستمی', 'م', 'student', '<COACH_UUID>', 68, 0, 'جلسه ناتمام ۳ روز پیش', true),
--   ('00000000-0000-0000-0000-000000000004', 'نگار احمدی', 'ن', 'student', '<COACH_UUID>', 88, 0, 'کلیپ ددلیفت آماده بازبینی', false),
--   ('00000000-0000-0000-0000-000000000005', 'امیر توکلی', 'ا', 'student', '<COACH_UUID>', 94, 0, '۳ جلسه کامل • رکورد جدید', false);
