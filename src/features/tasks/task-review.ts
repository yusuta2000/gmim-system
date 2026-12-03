export function reviewerSetsPoints(task: { points: number; category: object | null }): boolean {
  return task.points === 0 && task.category === null
}
