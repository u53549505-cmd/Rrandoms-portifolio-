-- Run after schema.sql and phase-2.sql. Fix auth-trigger defaults so registration succeeds.
create or replace function public.handle_new_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.student_profiles (
    user_id, student_name, daily_hours, available_days, preferred_time
  ) values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'student_name', ''), 'Student'),
    2,
    array['Monday','Tuesday','Wednesday','Thursday','Friday'],
    'Evening'
  ) on conflict (user_id) do nothing;
  return new;
end;
$$;

-- Keep user identity immutable from client writes: profile ownership must match auth.uid().
-- Restrict table access to authenticated users; policies in schema.sql enforce row ownership.
grant select, insert, update, delete on public.student_profiles to authenticated;
grant select, insert, update, delete on public.topic_unlocking, public.lesson_sessions,
  public.quiz_attempts, public.revision_tasks, public.placement_attempts,
  public.timetable_entries, public.attendance to authenticated;
