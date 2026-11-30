// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { NextRequest } from 'next/server'
import { config, proxy, PROXY_SESSION_COOKIE } from '@/proxy'
import { SESSION_COOKIE } from '@/lib/auth/session'

function request(path: string, cookie?: string) {
  return new NextRequest(new URL(path, 'http://localhost:3000'), { headers: cookie ? { cookie } : {} })
}

describe('proxy', () => {
  it('redirects a portal path without a session cookie to /?next=<path and query>', () => {
    const response = proxy(request('/tasks/task-1?department=DUIM'))
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost:3000/?next=%2Ftasks%2Ftask-1%3Fdepartment%3DDUIM')
    for (const path of ['/dashboard', '/calendar', '/points', '/announcements', '/people', '/management/approvals', '/account', '/more']) {
      expect(new URL(proxy(request(path)).headers.get('location')!).searchParams.get('next')).toBe(path)
    }
  })

  it('passes requests with a session cookie and sets x-portal-path', () => {
    const response = proxy(request('/tasks/task-1?department=DUIM', 'itudf_session=abc'))
    expect(response.headers.get('location')).toBeNull()
    expect(response.headers.get('x-middleware-request-x-portal-path')).toBe('/tasks/task-1?department=DUIM')
  })

  it('checks the same cookie name the session uses', () => {
    expect(PROXY_SESSION_COOKIE).toBe(SESSION_COOKIE)
  })

  it('leaves /, /api and static files alone', () => {
    for (const path of ['/', '/api/tasks', '/_next/static/chunk.js', '/icon.svg', '/tasksx']) {
      const response = proxy(request(path))
      expect(response.headers.get('location')).toBeNull()
      expect(response.headers.get('x-middleware-request-x-portal-path')).toBeNull()
    }
    expect(config.matcher).not.toContain('/api/:path*')
  })
})
