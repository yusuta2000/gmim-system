import type { Prisma } from '@prisma/client'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { requireSession, UnauthenticatedError } from '@/lib/auth/session'
import { assertDepartmentAccess } from '@/lib/authorization/department'
import { AuthorizationError } from '@/lib/authorization/errors'
import { isManager } from '@/lib/authorization/roles'
import { fairShareOf, rankPeople } from '@/features/points/rank'
import { buildDetails, emptyDetails } from '@/features/points/server/point-details'
import { readPeriodTasks } from '@/features/points/server/period-tasks'
import type { PointPerson, PointsResponse } from '@/features/points/types'

const querySchema = z.object({ department: z.enum(['GMIM', 'DUIM']).optional() })

const pointPersonSelect = {
  id: true, name: true, totalPoints: true, order: true, isActive: true, role: true,
} satisfies Prisma.ResearchAssistantSelect

export async function GET(request: Request) {
  try {
    const user = await requireSession()
    const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams))
    if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 })

    const department = parsed.data.department || user.department
    assertDepartmentAccess(user, department)
    // ADR-0002: everyone sees active people's scores; an Ar.Gör sees only their own breakdown, managers see all and passive people.
    const canViewDetails = isManager(user)
    const assistants = await db.researchAssistant.findMany({
      where: canViewDetails ? { department, role: { in: ['admin', 'user'] } } : { department, role: { in: ['admin', 'user'] }, OR: [{ isActive: true }, { id: user.id }] },
      orderBy: [{ isActive: 'desc' }, { totalPoints: 'asc' }, { order: 'asc' }, { id: 'asc' }],
      select: pointPersonSelect,
    })

    const ranks = new Map(rankPeople(assistants).map((entry) => [entry.id, entry.rank]))
    const fair = fairShareOf(assistants)
    const [details, period] = await Promise.all([
      buildDetails(department, canViewDetails ? undefined : user.id),
      readPeriodTasks(department, [...ranks.keys()]),
    ])
    const people: PointPerson[] = assistants.map((assistant) => ({
      id: assistant.id,
      name: assistant.name,
      totalPoints: assistant.totalPoints,
      isActive: assistant.isActive,
      role: assistant.role as PointPerson['role'],
      isCurrentUser: assistant.id === user.id,
      rank: ranks.get(assistant.id) ?? null,
      ...(fair?.deviations.has(assistant.id) ? {
        deviation: fair.deviations.get(assistant.id),
        periodTaskCount: period.byPerson.get(assistant.id)?.count ?? 0,
        lastTaskDate: period.byPerson.get(assistant.id)?.last ?? null,
      } : {}),
      ...(canViewDetails || assistant.id === user.id ? { details: details.get(assistant.id) || emptyDetails() } : {}),
    }))
    const fairShare = fair && { share: fair.share, departmentPoints: fair.departmentPoints, count: fair.count, periodStart: period.periodStart }
    const response: PointsResponse = { department, canViewDetails, rankedCount: ranks.size, fairShare, people }
    return NextResponse.json(response)
  } catch (error) {
    if (error instanceof UnauthenticatedError) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 })
    if (error instanceof AuthorizationError) return NextResponse.json({ error: error.code }, { status: 403 })
    console.error('Error fetching points table', error)
    return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 })
  }
}
