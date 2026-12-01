import type { SessionUser } from '@/lib/auth/session-repository'
import { db } from '@/lib/db'
import type { PointCategoryBreakdown, PointDetails } from '@/features/points/types'

// Totals come from the database grouped by person and category, so the route reads one row per pair instead of every approved task.
export async function buildDetails(department: SessionUser['department'], onlyAssistantId?: string) {
  const [groups, categories] = await Promise.all([
    db.task.groupBy({
      by: ['assistantId', 'categoryId'],
      where: { assistant: { department }, status: 'approved', ...(onlyAssistantId ? { assistantId: onlyAssistantId } : {}) },
      _sum: { points: true },
      _count: { _all: true },
      _max: { date: true },
    }),
    db.pointCategory.findMany({ select: { id: true, name: true } }),
  ])
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]))
  const details = new Map<string, PointDetails>()
  for (const group of groups) {
    const points = group._sum.points ?? 0
    const count = group._count._all
    const item = details.get(group.assistantId) || emptyDetails()
    item.approvedTaskCount += count
    item.approvedPoints += points
    item.averagePoints = item.approvedPoints / item.approvedTaskCount
    const last = group._max.date?.toISOString() ?? null
    if (last && (!item.lastTaskDate || last > item.lastTaskDate)) item.lastTaskDate = last
    const categoryName = (group.categoryId && categoryNames.get(group.categoryId)) || 'Diğer'
    const category = item.categories.find((entry) => entry.name === categoryName)
    if (category) { category.points += points; category.count += count }
    else item.categories.push({ name: categoryName, points, count })
    details.set(group.assistantId, item)
  }
  for (const item of details.values()) item.categories.sort(compareCategories)
  return details
}

export function emptyDetails(): PointDetails {
  return { approvedTaskCount: 0, approvedPoints: 0, averagePoints: 0, lastTaskDate: null, categories: [] }
}

function compareCategories(a: PointCategoryBreakdown, b: PointCategoryBreakdown) {
  return b.points - a.points || a.name.localeCompare(b.name, 'tr')
}
