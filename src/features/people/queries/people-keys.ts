export const peopleKeys = {
  all: ['people'] as const,
  list: (department: string) => [...peopleKeys.all, department] as const,
  options: (department: string) => [...peopleKeys.list(department), 'options'] as const,
  assistants: (department: string) => [...peopleKeys.list(department), 'assistants'] as const,
}
