-- Phase 2: placement, timetable, attendance and academic history

create table if not exists public.placement_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  answers jsonb not null,
  score integer not null check (score between 0 and 100),
  subject_scores jsonb not null default '{}',
  weak_areas text[] not null default '{}',
  completed_at timestamptz not null default now()
);

create table if not exists public.timetable_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  day_of_week text not null,
  start_time time not null,
  entry_type text not null check (entry_type in ('lesson','revision','examination')),
  title text not null,
  status text not null default 'scheduled' check (status in ('scheduled','attended','missed','revision')),
  scheduled_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  scheduled_date date not null,
  status text not null check (status in ('attended','missed','excused')),
  lesson_session_id uuid references public.lesson_sessions(id),
  created_at timestamptz not null default now(),
  unique(user_id, scheduled_date)
);

alter table public.placement_attempts enable row level security;
alter table public.timetable_entries enable row level security;
alter table public.attendance enable row level security;

create policy "Users manage placement attempts" on public.placement_attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage timetable" on public.timetable_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage attendance" on public.attendance
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
