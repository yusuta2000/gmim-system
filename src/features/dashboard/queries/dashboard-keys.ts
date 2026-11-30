export const dashboardKeys = {
  all: ['dashboard'] as const,
  department: (department: string) => [...dashboardKeys.all, department] as const,
}
