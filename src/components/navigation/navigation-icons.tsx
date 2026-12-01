import {
  Award,
  CalendarDays,
  Check,
  Ellipsis,
  FileUp,
  Inbox,
  ListChecks,
  ListOrdered,
  Megaphone,
  Plane,
  RotateCcw,
  ScrollText,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { NavigationIcon } from '@/components/navigation/nav-config'

// Brief 9.5: one stroke set for the canvas items; the management items keep their own pictures.
export const navigationIcons: Record<NavigationIcon, LucideIcon> = {
  inbox: Inbox,
  tasks: ListChecks,
  calendar: CalendarDays,
  points: ListOrdered,
  announcements: Megaphone,
  approvals: Check,
  people: Users,
  more: Ellipsis,
  import: FileUp,
  categories: Award,
  periods: RotateCcw,
  absence: Plane,
  reports: ScrollText,
}
