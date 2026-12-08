-- Blueprint Academy Phase 1 schema
-- Apply in Supabase SQL editor. RLS policies use authenticated uid ownership.

create table if not exists public.student_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade unique not null,
  student_name text not null,
  daily_hours numeric(3,1) not null check (daily_hours > 0),
  available_days text[] not null,
  preferred_time text not null,
  academic_goal text not null default 'Mechanical Engineering',
  previous_background text not null default 'Visual Art',
  mathematics_proficiency text not null default 'beginner',
  science_proficiency text not null default 'beginner',
  current_stage_id text not null default 'stage-0',
  current_topic_id text,
  study_streak integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.academic_stages (
  id text primary key,
  title text not null,
  estimated_duration text not null,
  sequence integer not null,
  level_requirement text,
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id text primary key,
  stage_id text references public.academic_stages(id),
  title text not null,
  teacher_id text not null,
  sequence integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.topics (
  id text primary key,
  course_id text references public.courses(id) on delete cascade,
  title text not null,
  sequence integer not null,
  objectives jsonb not null default '[]',
  lesson_content jsonb not null default '{}',
  quiz jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table if not exists public.topic_unlocking (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  topic_id text references public.topics(id) on delete cascade not null,
  status text not null default 'locked' check (status in ('locked','available','in_progress','passed','revision')),
  unlocked_at timestamptz,
  completed_at timestamptz,
  best_score integer,
  unique(user_id, topic_id)
);

create table if not exists public.lesson_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  topic_id text references public.topics(id),
  teacher_id text not null,
  step integer not null check (step between 1 and 6),
  summary text,
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  topic_id text references public.topics(id) on delete cascade not null,
  answers jsonb not null,
  score integer not null check (score between 0 and 100),
  passed boolean generated always as (score >= 70) stored,
  created_at timestamptz not null default now()
);

create table if not exists public.revision_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  topic_id text references public.topics(id),
  reason text not null,
  status text not null default 'pending' check (status in ('pending','completed')),
  created_at timestamptz not null default now()
);

alter table public.student_profiles enable row level security;
alter table public.topic_unlocking enable row level security;
alter table public.lesson_sessions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.revision_tasks enable row level security;

create policy "Users manage their profile" on public.student_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their topic progress" on public.topic_unlocking
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their lessons" on public.lesson_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their quiz attempts" on public.quiz_attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their revision tasks" on public.revision_tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.handle_new_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.student_profiles (user_id, student_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'student_name', 'Student'))
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users for each row execute procedure public.handle_new_profile();
