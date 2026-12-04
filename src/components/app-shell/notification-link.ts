import { peekHref } from '@/components/entity/peek-address'
import type { NotificationItem } from '@/features/notifications/types'
import { recordHref } from '@/lib/record-links'

type NotificationLinkInput = Pick<NotificationItem, 'title' | 'type' | 'relatedId' | 'taskDepartment'>

// The notices the announcements API writes, plus an explicit announcement type. A word in a title is not enough: a task
// called "Duyuru hazırlama" is a task.
const ANNOUNCEMENT_TITLES = ['yeni duyuru', 'duyurunuza yorum geldi']
export function isAnnouncementNotice(item: NotificationLinkInput) {
  return item.type === 'announcement' || ANNOUNCEMENT_TITLES.includes(item.title.trim().toLocaleLowerCase('tr-TR'))
}

export function notificationHref(item: NotificationLinkInput, role: string) {
  const context = `${item.type} ${item.title}`.toLocaleLowerCase('tr-TR')
  const manager = role === 'admin' || role === 'baskan' || role === 'dekan'

  if (isAnnouncementNotice(item)) return item.relatedId ? recordHref('announcement', item.relatedId) : '/announcements'
  // exam_assigned carries the exam id; /tasks/<examId> resolves to the reader's own supervision task.
  if (item.type === 'exam_assigned' && item.relatedId) return recordHref('task', item.relatedId)
  if (item.type === 'warning' && item.title === 'Sınav Bilgisi Değişti' && item.relatedId) return recordHref('exam', item.relatedId)
  if (context.includes('sınav') || context.includes('gözetmen') || context.includes('exam_')) return '/calendar?domain=exams'
  if (context.includes('daimi görev')) return manager ? '/management/approvals' : null
  if (context.includes('task_pending') || context.includes('onay bekleyen görev')) {
    if (!manager) return '/tasks'
    return peekHref('/management/approvals', '', item.type === 'task_pending' && item.relatedId && item.taskDepartment ? { kind: 'task', id: item.relatedId } : null)
  }
  if (context.includes('görev') || context.includes('task_')) return item.relatedId ? recordHref('task', item.relatedId) : '/tasks'
  if (manager && (context.includes('araş gör') || context.includes('personel'))) return '/people'

  return null
}
