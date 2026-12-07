import { z } from 'zod'

const emptyToUndefined = (value: unknown) => value === '' || value === null ? undefined : value
const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tarih YYYY-AA-GG biçiminde olmalı')

export const taskListQuerySchema = z.object({
  department: z.enum(['GMIM', 'DUIM']).optional(),
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).default(1)),
  pageSize: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(50).default(20)),
  search: z.preprocess(emptyToUndefined, z.string().trim().min(1).max(100).optional()),
  // One status, or several joined by commas ("approved,rejected"): the Görevler sections ask for theirs (D3).
  status: z.preprocess(
    (value) => (typeof value === 'string' && value !== '' ? value.split(',') : undefined),
    z.array(z.enum(['pending', 'assigned', 'approved', 'rejected'])).min(1).optional(),
  ),
  assistantId: z.preprocess(emptyToUndefined, z.string().trim().min(1).max(100).optional()),
  categoryId: z.preprocess(emptyToUndefined, z.string().trim().min(1).max(100).optional()),
  dateFrom: z.preprocess(emptyToUndefined, dateString.optional()),
  dateTo: z.preprocess(emptyToUndefined, dateString.optional()),
  // E1: the person's tasks of the open period; `benzer` (a task id) puts the tasks like that one first.
  donem: z.preprocess(emptyToUndefined, z.enum(['acik']).optional()),
  benzer: z.preprocess(emptyToUndefined, z.string().trim().min(1).max(100).optional()),
}).refine((value) => !value.dateFrom || !value.dateTo || value.dateFrom <= value.dateTo, {
  message: 'Başlangıç tarihi bitiş tarihinden sonra olamaz',
  path: ['dateTo'],
}).refine((value) => !value.benzer || value.donem, {
  message: 'benzer yalnız donem=acik ile verilir',
  path: ['benzer'],
}).refine((value) => !value.donem || (!value.dateFrom && !value.dateTo), {
  message: 'donem=acik tarih aralığıyla birlikte verilmez',
  path: ['donem'],
})

export const createTaskSchema = z.object({
  description: z.string().trim().min(3, 'Görev başlığı en az 3 harf olmalı.').max(1000),
  date: dateString,
  assistantId: z.string().trim().min(1).max(100),
  categoryId: z.string().trim().min(1).max(100).nullable().optional(),
  hoursWorked: z.string().trim().max(100).nullable().optional(),
  points: z.coerce.number().int().min(0).max(1000).default(0),
  notes: z.string().trim().max(1000).nullable().optional(),
  kind: z.enum(['report', 'assign', 'accepted']).optional(),
})

export type TaskListQuery = z.infer<typeof taskListQuerySchema>
export type CreateTaskInput = z.infer<typeof createTaskSchema>
