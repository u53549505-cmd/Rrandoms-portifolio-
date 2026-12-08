export type StudentProfile = {
  studentName: string
  dailyHours: number
  availableDays: string[]
  preferredTime: string
  academicGoal: 'Mechanical Engineering'
  previousBackground: 'Visual Art'
  mathematicsProficiency: 'beginner'
  scienceProficiency: 'beginner'
  currentStageId: 'stage-0'
  currentTopicId: string
}

export type Course = {
  id: string
  title: string
  subjects: string[]
}

export type AcademicStage = {
  id: string
  title: string
  duration: string
  sequence: number
  courses: Course[]
}

export const stages: AcademicStage[] = [
  {
    id: 'stage-0', title: 'Foundation and Catch-up', duration: '3–6 months', sequence: 0,
    courses: [
      { id: 'arithmetic', title: 'Arithmetic', subjects: ['Number Sense', 'Whole Numbers', 'Addition and Subtraction', 'Multiplication and Division'] },
      { id: 'fractions', title: 'Fractions', subjects: ['Fraction Meaning', 'Equivalent Fractions', 'Adding Fractions', 'Subtracting Fractions'] },
      { id: 'decimals', title: 'Decimals', subjects: ['Place Value', 'Decimal Operations'] },
      { id: 'percentages', title: 'Percentages', subjects: ['Percent Meaning', 'Percentage Problems'] },
      { id: 'basic-algebra', title: 'Basic Algebra', subjects: ['Symbols and Variables', 'Simple Equations'] },
      { id: 'geometry', title: 'Geometry', subjects: ['Shapes', 'Area and Perimeter'] },
      { id: 'measurement', title: 'Measurement and Units', subjects: ['Length', 'Mass', 'Time', 'Unit Conversion'] },
      { id: 'science', title: 'Introduction to Science', subjects: ['Observation', 'Matter', 'Energy'] },
    ],
  },
  { id: 'stage-1', title: 'Pre-Engineering', duration: 'One semester', sequence: 1, courses: [
    { id: 'algebra', title: 'Algebra', subjects: ['Expressions', 'Functions'] },
    { id: 'trigonometry', title: 'Trigonometry', subjects: ['Triangles', 'Trigonometric Ratios'] },
  ] },
]

export const lockedStages = [
  { id: 'level-100', title: 'Level 100', label: 'CLASSIFIED', sequence: 2 },
  { id: 'level-200', title: 'Level 200', label: 'CLASSIFIED', sequence: 3 },
  { id: 'level-300', title: 'Level 300', label: 'CLASSIFIED', sequence: 4 },
  { id: 'level-400', title: 'Level 400', label: 'CLASSIFIED', sequence: 5 },
]
