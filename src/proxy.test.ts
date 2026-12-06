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

  // E3 (ADR-0028): a person's record has one address. The old record address under the Görevlendirme sırası and a person
  // preview on any screen (`?peek=person:<id>`) go there, with the department kept; links in old mail keep working.
  it('sends the old person addresses to the one record address, keeping the department', () => {
    const cases: [string, string][] = [
      ['/points?peek=person:demo-gmim-1', '/points/demo-gmim-1'],
      ['/dashboard?peek=person:u-1&department=DUIM', '/people/u-1?department=DUIM'],
      ['/tasks/task-1?peek=person:u-2', '/people/u-2'],
      ['/calendar/exams/e-1?department=GMIM&peek=person:u-3', '/people/u-3?department=GMIM'],
      ['/people?peek=person:u-4', '/people/u-4'],
    ]
    for (const [from, to] of cases) {
      const response = proxy(request(from, 'itudf_session=abc'))
      expect(response.status, from).toBe(307)
      expect(response.headers.get('location'), from).toBe(`http://localhost:3000${to}`)
    }
  })

  // ADR-0029 madde 6: the record open in a screen is `?acik=`; an old `?peek=` task or exam keeps its screen and record.
  it('sends an old task or exam preview to the open record name, keeping the screen', () => {
    const cases: [string, string][] = [
      ['/tasks?peek=task:t-1', '/tasks?acik=task:t-1'],
      ['/calendar?date=2026-12-16&peek=exam:e-1&department=DUIM', '/calendar?date=2026-12-16&department=DUIM&acik=exam:e-1'],
      ['/dashboard?peek=task:t-2', '/dashboard?acik=task:t-2'],
      // Onaylar never had a Peek: its old notification link names the selected notification (ADR-0024).
      ['/management/approvals?peek=task:t-3&department=DUIM', '/management/approvals?department=DUIM&kayit=task:t-3'],
    ]
    for (const [from, to] of cases) {
      const response = proxy(request(from, 'itudf_session=abc'))
      expect(response.status, from).toBe(307)
      expect(response.headers.get('location'), from).toBe(`http://localhost:3000${to}`)
    }
  })

  it('leaves the open record, a bad department and a bad id where they are', () => {
    for (const path of ['/tasks?acik=task:t-1', '/calendar?acik=exam:e-1', '/calendar?peek=exam:../x', '/points?peek=person:../x', '/points?acik=person:../x', '/points', '/points/u-1', '/points/u-1?acik=task:t-1']) {
      expect(proxy(request(path, 'itudf_session=abc')).headers.get('location'), path).toBeNull()
    }
  })

  // E3.5 bilet 13: the Sıra's person is its selection, the address path (as Personel's). The person open in the Sıra
  // before it (`/points?acik=person:<id>`, bilet 03 and 10) and the Sıra's old person preview go there.
  it("sends the Sıra's old person addresses to its selection, keeping the department", () => {
    const cases: [string, string][] = [
      ['/points?acik=person:demo-gmim-1', '/points/demo-gmim-1'],
      ['/points?department=DUIM&acik=person:demo-duim-2', '/points/demo-duim-2?department=DUIM'],
      ['/points?peek=person:u-1&department=DUIM', '/points/u-1?department=DUIM'],
    ]
    for (const [from, to] of cases) {
      const response = proxy(request(from, 'itudf_session=abc'))
      expect(response.status, from).toBe(307)
      expect(response.headers.get('location'), from).toBe(`http://localhost:3000${to}`)
    }
  })

  it('runs on a person record page too', () => {
    expect(config.matcher).toContain('/people/:path*')
  })
})
