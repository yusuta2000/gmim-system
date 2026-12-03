import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SHELL_GAP_PX } from '@/components/app-shell/shell-geometry'

describe('shell geometry', () => {
  it('the pixel gap matches --shell-gap in globals.css', () => {
    const css = readFileSync('src/app/globals.css', 'utf8')
    const rem = Number(css.match(/--shell-gap:\s*([\d.]+)rem/)?.[1])
    expect(rem * 16).toBe(SHELL_GAP_PX)
  })
})
