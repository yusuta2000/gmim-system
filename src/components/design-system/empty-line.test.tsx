import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { EmptyLine } from '@/components/design-system/empty-line'

describe('EmptyLine', () => {
  it('says there is nothing in one line, without a box or an icon', () => {
    const host = document.createElement('div')
    host.innerHTML = renderToStaticMarkup(<EmptyLine text="Yanıt bekleyen işiniz yok." />)
    const line = host.firstElementChild!
    expect(line.tagName).toBe('P')
    expect(line.textContent).toBe('Yanıt bekleyen işiniz yok.')
    expect(line.querySelector('svg')).toBeNull()
  })
})
