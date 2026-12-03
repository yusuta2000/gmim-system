import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { RecordMissing } from '@/components/design-system/record-missing'

const draw = (ui: React.ReactElement) => {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(ui)
  return host
}

describe('RecordMissing', () => {
  it('names what is missing, says why it may be, and offers a way back', () => {
    const host = draw(<RecordMissing noun="Görev" backHref="/tasks" backLabel="Görevlere dön" />)
    expect(host.querySelector('h2')?.textContent).toBe('Görev bulunamadı')
    expect(host.querySelector('p')?.textContent).toBe('Silinmiş olabilir ya da görme yetkiniz yok.')
    const back = host.querySelector('a')!
    expect(back.getAttribute('href')).toBe('/tasks')
    expect(back.textContent).toBe('Görevlere dön')
  })

  it('is the page heading when the record is the whole page', () => {
    const host = draw(<RecordMissing noun="Sınav" backHref="/calendar" backLabel="Takvime dön" headingLevel={1} />)
    expect(host.querySelector('h1')?.textContent).toBe('Sınav bulunamadı')
    expect(host.querySelector('h2')).toBeNull()
  })
})
