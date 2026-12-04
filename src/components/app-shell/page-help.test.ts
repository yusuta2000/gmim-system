import { describe, expect, it } from 'vitest'
import { pageHelpFor } from '@/components/app-shell/page-help-content'
import { getNavigationItems } from '@/components/navigation/nav-config'

describe('manager page help', () => {
  it('covers every page in the manager navigation', () => {
    const pages = getNavigationItems({ id: 'admin-1', role: 'admin', department: 'GMIM' }).map((item) => item.href)

    for (const href of pages) {
      const help = pageHelpFor(href, 'admin')
      expect(help, href).not.toBeNull()
      expect(help?.items.length, href).toBeGreaterThan(0)
    }
  })

  it('matches nested paths and ignores unknown pages', () => {
    expect(pageHelpFor('/management/approvals/', 'admin')?.title).toBe('Onaylar')
    expect(pageHelpFor('/bilinmeyen', 'admin')).toBeNull()
  })
})

describe('user page help', () => {
  it('help is available to the user role on every page they can open, and on the account page', () => {
    const user = { id: 'user-1', role: 'user', department: 'GMIM' } as const
    const pages = [...getNavigationItems(user).map((item) => item.href), '/account']
    for (const href of pages) expect(pageHelpFor(href, 'user')?.items.length, href).toBeGreaterThan(0)
  })

  it('gives managers the account page too', () => {
    expect(pageHelpFor('/account', 'admin')?.title).toBe('Hesap')
  })
})

describe('Onaylar help (E1 kuyruk)', () => {
  it('explains the queue: list and record, similar tasks, "Tümü", going to a person and back, the phone page', () => {
    const text = pageHelpFor('/management/approvals', 'admin')!.items.join(' ')
    for (const part of ['solda liste', 'benzer', '"Tümü"', 'aynı bildirime dönersiniz', 'Telefonda', '"‹ Onaylar"']) expect(text, part).toContain(part)
  })
})
