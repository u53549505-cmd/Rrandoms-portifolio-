export type AttendanceStatus = 'scheduled' | 'attended' | 'missed' | 'revision'

export type TimetableEntry = {
  id: string
  day: string
  time: string
  type: 'lesson' | 'revision' | 'examination'
  title: string
  status: AttendanceStatus
}

const timeToLabel = (time: string) => {
  if (time === 'Morning') return '07:30'
  if (time === 'Afternoon') return '14:00'
  return '18:30'
}

export function createTimetable(days: string[], preferredTime: string): TimetableEntry[] {
  return days.map((day, index) => ({
    id: `${day.toLowerCase()}-study`,
    day,
    time: timeToLabel(preferredTime),
    type: day === 'Saturday' ? 'examination' : 'lesson',
    title: day === 'Saturday' ? 'Weekly Academic Examination' : index % 3 === 0 ? 'Arithmetic: Number Sense' : 'Arithmetic: Practice and Revision',
    status: 'scheduled',
  }))
}
