export type PointCategoryBreakdown = {
  name: string
  points: number
  count: number
}

export type PointDetails = {
  approvedTaskCount: number
  approvedPoints: number
  averagePoints: number
  lastTaskDate: string | null
  categories: PointCategoryBreakdown[]
}

export type PointPerson = {
  id: string
  name: string
  totalPoints: number
  isActive: boolean
  role: 'admin' | 'user'
  isCurrentUser: boolean
  // Görevlendirme sırası from rankPeople; null for passive people.
  rank: number | null
  // Total − equal share, one decimal (ADR-0025); every reader gets it for every active person, passive people have none.
  deviation?: number
  // This period's approved tasks and the date of the last one (ADR-0025); every reader, active people only.
  periodTaskCount?: number
  lastTaskDate?: string | null
  details?: PointDetails
}

// The department's equal share and how it is worked out (ADR-0025); null when nobody is active.
// periodStart is the Istanbul day "this period" counts from ('YYYY-MM-DD'), or null when every task counts.
export type PointsFairShare = { share: number; departmentPoints: number; count: number; periodStart: string | null }

export type PointsResponse = {
  department: 'GMIM' | 'DUIM'
  canViewDetails: boolean
  // How many people are ranked (active ones), for "3 / 10".
  rankedCount: number
  fairShare: PointsFairShare | null
  people: PointPerson[]
}

// GET /api/people/[id]/summary. Fields appear only for readers allowed to see them (ADR-0002); see the route.
export type PersonSummary = {
  id: string
  name: string
  department?: 'GMIM' | 'DUIM'
  totalPoints?: number
  rank?: number | null
  total?: number
  // Active, ranked people only (E3, ADR-0023 madde 1): the points table's values for this person.
  deviation?: number
  periodTaskCount?: number
  lastTaskDate?: string | null
  breakdown?: PointCategoryBreakdown[]
  role?: 'user' | 'admin' | 'baskan' | 'dekan'
  isActive?: boolean
  contact?: { email: string | null; phone: string | null }
  recentTasks?: { id: string; description: string; status: string; date: string | Date; points: number; source: string }[]
  upcomingSupervisions?: { id: string; courseCode: string; courseName: string; date: string | Date; timeSlot: string; status: 'pending' | 'accepted' }[]
  // Managers only.
  permanentDuties?: { id: string; name: string; description: string | null }[]
}
