import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import PortalLoading from '@/app/(portal)/loading'
import { SessionLoading } from '@/components/app-shell/portal-loading'
import { LOADING } from '@/test/copy'

describe('portal loading states', () => {
  it.each([['route', PortalLoading], ['session', SessionLoading]])('the %s loading state is a named status region screen readers announce', (_, Loading) => {
    const doc = new DOMParser().parseFromString(renderToStaticMarkup(<Loading />), 'text/html')
    const region = doc.querySelector('[role="status"]')
    expect(region?.getAttribute('aria-label')).toBe(LOADING.page)
    expect(region?.getAttribute('aria-busy')).toBe('true')
    expect(doc.querySelector('main')).toBeNull()
  })
})
