import { describe, expect, it } from 'vitest'
import { loginHref, safeNextPath } from '@/lib/next-path'

describe('safeNextPath', () => {
  it('keeps an internal path with its query', () => {
    expect(safeNextPath('/tasks/task-1?department=DUIM')).toBe('/tasks/task-1?department=DUIM')
  })

  it('rejects values that leave the site', () => {
    for (const value of ['https://dis.example', '//dis.example', '/\\dis.example', '\\\\dis.example', 'javascript:alert(1)', '/\t/dis.example', 'tasks', '', null, undefined]) {
      expect(safeNextPath(value)).toBeNull()
    }
  })
})

describe('loginHref', () => {
  it('sends a path and query to the login page as next', () => {
    expect(loginHref('/tasks/task-1?department=DUIM')).toBe('/?next=%2Ftasks%2Ftask-1%3Fdepartment%3DDUIM')
  })

  it('drops an unsafe path', () => {
    expect(loginHref('//dis.example')).toBe('/')
    expect(loginHref(null)).toBe('/')
  })
})
