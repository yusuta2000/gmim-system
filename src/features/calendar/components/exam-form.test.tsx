import { act, useState } from 'react'
import { expect, it } from 'vitest'
import { ExamForm, type ExamFormInitial } from '@/features/calendar/components/exam-form'
import { byLabel, fill, flush, mockApi, press, renderScreen, sent } from '@/test/screen'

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

it('prefills date and time range when initial values are given and submits matching day and timeSlot', async () => {
  mockApi({ 'POST /api/exams': { ok: true } })
  await renderScreen(
    <ExamForm
      department="GMIM"
      open
      onOpenChange={() => undefined}
      initial={{ date: '2026-12-19', startTime: '10:00', endTime: '11:00' }}
    />,
    { role: 'admin' },
  )

  expect((byLabel('Tarih') as HTMLInputElement).value).toBe('2026-12-19')
  expect((byLabel('Başlangıç') as HTMLInputElement).value).toBe('10:00')
  expect((byLabel('Bitiş') as HTMLInputElement).value).toBe('11:00')

  await fill(byLabel('Ders kodu'), 'GMI 211')
  await fill(byLabel('Ders adı'), 'Termodinamik')
  await press('Sınavı kaydet')

  expect(sent('POST', '/api/exams')[0].body).toMatchObject({
    courseCode: 'GMI 211',
    courseName: 'Termodinamik',
    date: '2026-12-19',
    day: 'Cumartesi',
    timeSlot: '10:00-11:00',
    department: 'GMIM',
  })
})

it('leaves date and time empty when no initial values are given', async () => {
  mockApi({ 'POST /api/exams': { ok: true } })
  await renderScreen(<ExamForm department="GMIM" open onOpenChange={() => undefined} />, { role: 'admin' })

  expect((byLabel('Tarih') as HTMLInputElement).value).toBe('')
  expect((byLabel('Başlangıç') as HTMLInputElement).value).toBe('')
  expect((byLabel('Bitiş') as HTMLInputElement).value).toBe('')
})

it('updates prefilled date and time on reopen and clears them when reopened without initial values', async () => {
  mockApi({ 'POST /api/exams': { ok: true } })
  function Harness() {
    const [open, setOpen] = useState(false)
    const [initial, setInitial] = useState<ExamFormInitial | undefined>(undefined)
    return (
      <>
        <button type="button" onClick={() => { setInitial({ date: '2026-12-19', startTime: '10:00', endTime: '11:00' }); setOpen(true) }}>İlk tarih aç</button>
        <button type="button" onClick={() => { setInitial({ date: '2026-12-21', startTime: '14:00', endTime: '15:00' }); setOpen(true) }}>İkinci tarih aç</button>
        <button type="button" onClick={() => { setInitial(undefined); setOpen(true) }}>Boş aç</button>
        <button type="button" onClick={() => setOpen(false)}>Dışarıdan kapat</button>
        <ExamForm department="GMIM" open={open} onOpenChange={setOpen} initial={initial} />
      </>
    )
  }

  await renderScreen(<Harness />, { role: 'admin' })

  await press('İlk tarih aç')
  expect((byLabel('Tarih') as HTMLInputElement).value).toBe('2026-12-19')
  expect((byLabel('Başlangıç') as HTMLInputElement).value).toBe('10:00')
  expect((byLabel('Bitiş') as HTMLInputElement).value).toBe('11:00')

  await press('Dışarıdan kapat')
  await press('İkinci tarih aç')
  expect((byLabel('Tarih') as HTMLInputElement).value).toBe('2026-12-21')
  expect((byLabel('Başlangıç') as HTMLInputElement).value).toBe('14:00')
  expect((byLabel('Bitiş') as HTMLInputElement).value).toBe('15:00')

  await press('Vazgeç')
  await press('Boş aç')
  expect((byLabel('Tarih') as HTMLInputElement).value).toBe('')
  expect((byLabel('Başlangıç') as HTMLInputElement).value).toBe('')
  expect((byLabel('Bitiş') as HTMLInputElement).value).toBe('')
})
