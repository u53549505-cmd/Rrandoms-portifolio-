import type { StudentProfile } from '../data/curriculum'
import { supabase } from './supabase'

export async function fetchStudentProfile(userId: string): Promise<StudentProfile | null> {
  if (!supabase) return null
  const { data, error } = await supabase.from('student_profiles').select('*').eq('user_id', userId).maybeSingle()
  if (error) throw error
  if (!data || !data.daily_hours || !data.available_days?.length || !data.preferred_time) return null
  return {
    studentName: data.student_name,
    dailyHours: Number(data.daily_hours),
    availableDays: data.available_days,
    preferredTime: data.preferred_time,
    academicGoal: 'Mechanical Engineering',
    previousBackground: 'Visual Art',
    mathematicsProficiency: data.mathematics_proficiency ?? 'beginner',
    scienceProficiency: data.science_proficiency ?? 'beginner',
    currentStageId: data.current_stage_id ?? 'stage-0',
    currentTopicId: data.current_topic_id ?? 'arithmetic-number-sense',
  }
}

export async function saveStudentProfile(userId: string, profile: StudentProfile): Promise<void> {
  if (!supabase) return
  const { error } = await supabase.from('student_profiles').upsert({
    user_id: userId,
    student_name: profile.studentName,
    daily_hours: profile.dailyHours,
    available_days: profile.availableDays,
    preferred_time: profile.preferredTime,
    academic_goal: profile.academicGoal,
    previous_background: profile.previousBackground,
    mathematics_proficiency: profile.mathematicsProficiency,
    science_proficiency: profile.scienceProficiency,
    current_stage_id: profile.currentStageId,
    current_topic_id: profile.currentTopicId,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id' })
  if (error) throw error
}
