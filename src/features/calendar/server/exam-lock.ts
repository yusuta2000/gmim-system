import type { Prisma } from '@prisma/client'

export async function lockExamRow(tx: Prisma.TransactionClient, examId: string) {
  await tx.$queryRaw`SELECT id FROM "Exam" WHERE id = ${examId} FOR UPDATE`
}
