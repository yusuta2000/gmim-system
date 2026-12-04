import { describe, expect, it } from 'vitest'
import { notificationHref } from './notification-link'

const item = (title: string, type = 'info') => ({ title, type, relatedId: 'related-1' })

describe('notificationHref', () => {
  it('routes announcements, tasks and exams to their related pages', () => {
    expect(notificationHref(item('Yeni Duyuru'), 'user')).toBe('/announcements/related-1')
    expect(notificationHref(item('Yeni Sınav Eklendi', 'info'), 'user')).toBe('/calendar?domain=exams')
  })

  it('only the announcement notices the server writes open an announcement', () => {
    expect(notificationHref(item('Duyurunuza Yorum Geldi'), 'admin')).toBe('/announcements/related-1')
    expect(notificationHref(item('Haber', 'announcement'), 'user')).toBe('/announcements/related-1')
  })

  it('a task notification with duyuru in its title still opens the task record', () => {
    expect(notificationHref(item('Duyuru hazırlama görevi atandı', 'task_assigned'), 'user')).toBe('/tasks/related-1')
    expect(notificationHref(item('Görev Onaylandı: Duyuru hazırlama', 'success'), 'user')).toBe('/tasks/related-1')
  })

  it('links a task notification with relatedId to /tasks/<id>', () => {
    expect(notificationHref(item('Yeni Görev Atandı', 'task_assigned'), 'user')).toBe('/tasks/related-1')
    expect(notificationHref(item('Görev Reddedildi', 'task_rejected'), 'admin')).toBe('/tasks/related-1')
    expect(notificationHref(item('Görev Onaylandı', 'success'), 'user')).toBe('/tasks/related-1')
  })

  it("links an exam assignment notification to the user's supervision task path", () => {
    // relatedId is the exam id for these; /tasks/<examId> resolves to the reader's own supervision task.
    expect(notificationHref(item('Gözetmenlik Ataması - Yanıt Bekleniyor', 'exam_assigned'), 'user')).toBe('/tasks/related-1')
  })

  it('opens the changed exam for a supervision notice, even without a linked task', () => {
    expect(notificationHref(item('Sınav Bilgisi Değişti', 'warning'), 'user')).toBe('/calendar/exams/related-1')
  })

  it('falls back to the list when relatedId is missing', () => {
    const noId = (title: string, type: string) => ({ title, type, relatedId: null })
    expect(notificationHref(noId('Yeni Görev Atandı', 'task_assigned'), 'user')).toBe('/tasks')
    expect(notificationHref(noId('Yeni Duyuru', 'info'), 'user')).toBe('/announcements')
    expect(notificationHref(noId('Gözetmenlik Ataması', 'exam_assigned'), 'user')).toBe('/calendar?domain=exams')
  })

  it('routes pending manager work to approvals', () => {
    expect(notificationHref(item('Onay Bekleyen Görev', 'task_pending'), 'admin')).toBe('/management/approvals')
    expect(notificationHref({ title: 'Daimi Görev Değişikliği Onayı', type: 'task_pending', relatedId: null }, 'baskan')).toBe('/management/approvals')
  })

  it('opens the matched pending task in approvals for its managers', () => {
    const pending = { ...item('Onay Bekleyen Görev', 'task_pending'), taskDepartment: 'DUIM' as const }
    expect(notificationHref(pending, 'admin')).toBe('/management/approvals?kayit=task:related-1')
    expect(notificationHref(pending, 'dekan')).toBe('/management/approvals?kayit=task:related-1')
    expect(notificationHref(pending, 'user')).toBe('/tasks')
  })

  it('does not invent a destination for informational account notices', () => {
    expect(notificationHref(item('Şifreniz Sıfırlandı', 'warning'), 'user')).toBeNull()
  })
})
