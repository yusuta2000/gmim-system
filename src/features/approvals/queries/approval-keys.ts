export const approvalKeys = {
  all: ['approvals'] as const,
  department: (department: string) => [...approvalKeys.all, department] as const,
  tasks: (department: string) => [...approvalKeys.department(department), 'tasks'] as const,
  duties: (department: string) => [...approvalKeys.department(department), 'duties'] as const,
}
