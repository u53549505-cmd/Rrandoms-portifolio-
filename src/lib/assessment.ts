export function calculatePlacementScore(answers: number[], correctAnswers: number[]) {
  if (answers.length !== correctAnswers.length) throw new Error('Every placement question must be answered')
  const correct = answers.filter((answer, index) => answer === correctAnswers[index]).length
  return Math.round((correct / correctAnswers.length) * 100)
}
