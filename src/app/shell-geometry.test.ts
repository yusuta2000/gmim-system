import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sources(path)
    return /\.tsx?$/.test(name) && !/\.test\./.test(name) ? [path] : []
  })
}

// ADR-0009 keeps three questions apart: layout follows width (lg:), target size follows any touch pointer, and whether a
// record opens as a Peek or a page follows width plus a fine pointer. In JS each query is spelled once, in media.ts.
it('spells each media query once in JS', () => {
  const offenders = sources('src').filter((file) => file !== join('src/components/design-system/media.ts') && /['"`]\((min|max)-width: \d+px\)/.test(readFileSync(file, 'utf8')))
  expect(offenders).toEqual([])
})

it('keeps surface shadows on tokens, never as colour values in a component', () => {
  const offenders = sources('src').filter((file) => /shadow-\[[^\]]*(oklch|rgb|hsl|#)/.test(readFileSync(file, 'utf8')))
  expect(offenders).toEqual([])
})
