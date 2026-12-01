export const reportKeys = {
  all: ['reports'] as const,
  examSupervision: (department: string) => [...reportKeys.all, 'exam-supervision', department] as const,
  fixPlan: () => [...reportKeys.all, 'fix-plan'] as const,
}
