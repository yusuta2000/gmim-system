import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

it('restores the control height for any coarse pointer', () => {
  const css = readFileSync('src/app/globals.css', 'utf8')
  expect(css).toMatch(/@media \(any-pointer: coarse\)\s*\{\s*:root\s*\{\s*--control-h: 2\.75rem;/)
})

function peekStyles(selector: string, property: string) {
  const sheet = new CSSStyleSheet()
  sheet.replaceSync(readFileSync('src/app/globals.css', 'utf8'))
  return Array.from(sheet.cssRules).flatMap((rule) => {
    const rules = rule instanceof CSSMediaRule ? Array.from(rule.cssRules) : [rule]
    return rules.flatMap((style) => {
      if (!(style instanceof CSSStyleRule) || style.selectorText !== selector) return []
      const value = style.style.getPropertyValue(property)
      return value ? [{ media: rule instanceof CSSMediaRule ? rule.conditionText : null, value }] : []
    })
  })
}

it('reserves the open Peek width in main only from 1280 px with a fine pointer', () => {
  expect(peekStyles('body:has([data-part="record-panel"][data-state="open"]) #main-content', 'padding-right')).toEqual([
    { media: '(min-width: 1280px) and (pointer: fine)', value: 'calc(28.25rem)' },
  ])
})

it('shadows the Peek above the list from 1024 px up to 1280 px with a fine pointer', () => {
  expect(peekStyles('.ds-peek', 'box-shadow')).toEqual([
    { media: '(1024px <= width < 1280px) and (pointer: fine)', value: 'var(--float-shadow)' },
  ])
})
