export type PlacementQuestion = {
  id: string
  subject: 'arithmetic' | 'fractions' | 'geometry' | 'science'
  prompt: string
  choices: string[]
  answer: number
}

export const placementQuestions: PlacementQuestion[] = [
  { id: 'p1', subject: 'arithmetic', prompt: 'A drawing has 12 points on the left and 7 points on the right. How many points are there altogether?', choices: ['5', '19', '84', '21'], answer: 1 },
  { id: 'p2', subject: 'arithmetic', prompt: 'What is 9 × 6?', choices: ['54', '45', '63', '56'], answer: 0 },
  { id: 'p3', subject: 'fractions', prompt: 'Which fraction equals 1/2?', choices: ['2/3', '3/6', '2/5', '4/6'], answer: 1 },
  { id: 'p4', subject: 'fractions', prompt: 'Add: 1/4 + 2/4', choices: ['1/8', '3/8', '3/4', '2/4'], answer: 2 },
  { id: 'p5', subject: 'geometry', prompt: 'A rectangle is 4 cm long and 3 cm wide. What is its area?', choices: ['7 cm²', '12 cm²', '14 cm²', '24 cm²'], answer: 1 },
  { id: 'p6', subject: 'geometry', prompt: 'How many sides does a triangle have?', choices: ['2', '3', '4', '5'], answer: 1 },
  { id: 'p7', subject: 'science', prompt: 'Which unit is commonly used to measure length?', choices: ['Metre', 'Second', 'Liter', 'Gram'], answer: 0 },
  { id: 'p8', subject: 'science', prompt: 'A machine changes energy from one form to another. This is an example of:', choices: ['A trick', 'Matter disappearing', 'A scientific principle', 'Colour mixing'], answer: 2 },
]
