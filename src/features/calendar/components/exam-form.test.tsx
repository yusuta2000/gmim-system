import { act } from 'react'
import { expect, it } from 'vitest'
import { ExamForm } from '@/features/calendar/components/exam-form'
import { byLabel, fill, flush, mockApi, renderScreen, sent } from '@/test/screen'

it.each([
  { timing: 'while pending', immediate: false },
  { timing: 'before the pending render', immediate: true },
])('sends one exam request when Enter is pressed twice $timing', async ({ immediate }) => {
  let resolveRequest!: (value: object) => void
  const pending = new Promise<object>((resolve) => { resolveRequest = resolve })
  mockApi({ 'POST /api/exams': () => pending })
  await renderScreen(<ExamForm department="GMIM" open onOpenChange={() => undefined} />, { role: 'admin' })
  const code = byLabel('Ders kodu')
  await fill(code, 'ERS 101')
  await fill(byLabel('Ders adı'), 'Sınav')
  await fill(byLabel('Tarih'), '2026-12-09')
  await fill(byLabel('Başlangıç'), '09:00')
  await fill(byLabel('Bitiş'), '10:00')

  const pressEnter = () => {
    code.focus()
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    // jsdom does not perform implicit form submission for keyboard events.
    if (code.dispatchEvent(event)) code.form!.querySelector<HTMLButtonElement>('button[type="submit"]')!.click()
  }
  try {
    await act(async () => {
      pressEnter()
      if (immediate) pressEnter()
    })
    await flush()
    expect(sent('POST', '/api/exams')).toHaveLength(1)

    if (!immediate) {
      await act(async () => { pressEnter() })
      await flush()
      expect(sent('POST', '/api/exams')).toHaveLength(1)
    }
  } finally {
    resolveRequest({})
    await flush()
  }
})
