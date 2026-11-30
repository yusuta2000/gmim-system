export const pointsKeys = {
  all: ['points'] as const,
  department: (department: string) => [...pointsKeys.all, department] as const,
}
