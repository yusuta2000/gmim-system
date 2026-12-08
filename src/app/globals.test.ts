import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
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

// ADR-0017 2-X: the Peek floats over the page, as Linear's does; opening it never narrows the content.
it('never narrows the content when the Peek opens', () => {
  expect(peekStyles('body:has([data-part="record-panel"][data-state="open"]) #main-content', 'padding-right')).toEqual([])
})

// The desktop Peek floats inside the panel's area, 8 px in from its edges and under the page's head row (ADR-0016): its
// place comes from the shell's geometry tokens, never from numbers that assume a top bar.
it('places the desktop Peek from the shell geometry tokens', () => {
  const desktop = '(min-width: 1024px)'
  expect(peekStyles('.ds-peek', 'top')).toEqual([{ media: desktop, value: 'calc(var(--shell-gap) * 2 + var(--panel-head))' }])
  expect(peekStyles('.ds-peek', 'right')).toEqual([{ media: desktop, value: 'calc(var(--shell-gap) * 2)' }])
  expect(peekStyles('.ds-peek', 'bottom')).toEqual([{ media: desktop, value: 'auto' }])
  expect(peekStyles('.ds-peek', 'max-height')).toEqual([{ media: desktop, value: 'calc(100dvh - var(--shell-gap) * 4 - var(--panel-head))' }])
})

// One floating surface (ADR-0016 madde 1): corner, line, ground and shadow decided once.
it('defines the one floating surface', () => {
  const css = readFileSync('src/app/globals.css', 'utf8')
  const block = css.match(/@utility surface-float \{([^}]*)\}/)?.[1] ?? ''
  expect(block).toMatch(/border-radius: var\(--radius-panel\);/)
  expect(block).toMatch(/border: 1px solid var\(--hairline\);/)
  expect(block).toMatch(/background-color: var\(--surface\);/)
  expect(block).toMatch(/box-shadow: var\(--float-shadow\);/)
  expect(css).toMatch(/--shell-gap: 0\.5rem;/)
  expect(css).toMatch(/--panel-head: 2\.75rem;/)
})

// A role is one decision: size, line height, weight and colour together (ADR-0012 madde 1–3). The utility blocks are
// Tailwind at-rules the browser parser drops, so they are read from the source.
function utility(name: string) {
  const css = readFileSync('src/app/globals.css', 'utf8')
  const block = css.match(new RegExp(`@utility ${name} \\{([^}]*)\\}`))?.[1] ?? ''
  return Object.fromEntries([...block.matchAll(/([a-z-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
}

it('gives every text role its weight and lightness step', () => {
  const expected: Record<string, [string, string]> = {
    'text-page-title': ['600', 'var(--ink)'],
    'text-focus-title': ['500', 'var(--ink)'],
    'text-figure': ['600', 'var(--ink)'],
    'text-key-value': ['600', 'var(--ink)'],
    'text-list-title': ['500', 'var(--ink)'],
    'text-body': ['450', 'var(--ink-secondary)'],
    'text-meta': ['450', 'var(--ink-muted)'],
    'text-section-label': ['600', 'var(--ink-muted)'],
    'text-label': ['500', 'var(--ink-muted)'],
    'text-bar-title': ['600', 'var(--ink)'],
  }
  for (const [name, [weight, color]] of Object.entries(expected)) {
    const u = utility(name)
    expect(u['font-weight'], name).toBe(weight)
    expect(u.color, name).toBe(color)
  }
})

// ADR-0031 madde 2: the phone top bar's title is its own role, 17 / 600, not a borrowed key-value.
it('gives the phone top bar title its own 17 px role', () => {
  const u = utility('text-bar-title')
  expect(u['font-size']).toBe('1.0625rem')
  expect(u['line-height']).toBe('1.5rem')
})

// Linear opens its Peek with no motion (measured 2026-12-03) and Emil's frequency rule agrees (ADR-0012 madde 7).
it('opens and closes the Peek without motion on a desktop with a fine pointer', () => {
  const desktop = '(min-width: 1024px) and (pointer: fine)'
  expect(stylesFor('.ds-peek[data-state="open"]', 'animation')).toContainEqual({ media: desktop, value: 'none' })
  expect(stylesFor('.ds-peek[data-state="closed"]', 'animation')).toContainEqual({ media: desktop, value: 'none' })
})

// Durations live in one place (ADR-0012 madde 6): no pop-up layer writes its own millisecond value.
it('takes every pop-up layer duration from a --dur token', () => {
  const sheet = new CSSStyleSheet()
  sheet.replaceSync(readFileSync('src/app/globals.css', 'utf8'))
  const literal: string[] = []
  const walk = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule && rule.selectorText.includes('.ds-')) {
        for (const prop of ['animation', 'transition']) {
          const value = rule.style.getPropertyValue(prop)
          if (/\d+m?s\b/.test(value)) literal.push(`${rule.selectorText} ${prop}: ${value}`)
        }
      } else if ('cssRules' in rule) walk((rule as CSSGroupingRule).cssRules)
    }
  }
  walk(sheet.cssRules)
  expect(literal).toEqual([])
})

// One corner scale (ADR-0013 madde 1): 8 px for controls, rows and tags, 12 px for floating surfaces and the panel, full
// for round things. Components may only name the scale; a raw or shadcn size would bring back a fourth curve.
it('keeps every corner on the 8 / 12 / full scale', () => {
  const css = readFileSync('src/app/globals.css', 'utf8')
  expect(css).not.toMatch(/--radius-tag:/)
  expect(css).toMatch(/--radius-control: 8px;/)
  expect(css).toMatch(/--radius-panel: 12px;/)
  const offenders: string[] = []
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) walk(path)
      else if (/\.tsx$/.test(name) && !/\.test\./.test(name)) {
        for (const m of readFileSync(path, 'utf8').matchAll(/\brounded(?:-[tblrsexy]{1,2})?-(?:xs|sm|md|lg|xl|2xl|3xl|tag|overlay|\[[^\]]+\])(?![\w-])/g)) offenders.push(`${path}: ${m[0]}`)
      }
    }
  }
  walk('src')
  expect(offenders).toEqual([])
})

// The shell's size lives in --shell-gap, --panel-head and --sidebar-w (ADR-0016): a component that writes the old
// numbers (a 48 px top bar, a 240 px sidebar) breaks the next time the shell moves, as the Peek and the bell panel did.
it('lets no component spell the shell geometry as numbers', () => {
  const offenders: string[] = []
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) walk(path)
      else if (/\.tsx$/.test(name) && !/\.test\./.test(name)) {
        for (const m of readFileSync(path, 'utf8').matchAll(/(?<![\w-])(?:lg:)?(?:top-12|top-14|left-60|pl-60|w-60)(?![\w-])/g)) offenders.push(`${path}: ${m[0]}`)
      }
    }
  }
  walk('src')
  expect(offenders).toEqual([])
})

// A desktop layer (Peek, menu, preview card) appears only on a wide screen with a fine pointer (ADR-0009).
const DESK = '(min-width: 1024px) and (pointer: fine)'
function stylesFor(selector: string, property: string) {
  const sheet = new CSSStyleSheet()
  sheet.replaceSync(readFileSync('src/app/globals.css', 'utf8'))
  return Array.from(sheet.cssRules).flatMap((rule) => {
    const rules = rule instanceof CSSMediaRule ? Array.from(rule.cssRules) : [rule]
    return rules.flatMap((style) => {
      if (!(style instanceof CSSStyleRule) || !style.selectorText.split(/,\s*/).includes(selector)) return []
      const value = style.style.getPropertyValue(property)
      return value ? [{ media: rule instanceof CSSMediaRule ? rule.conditionText : null, value }] : []
    })
  })
}


it('opens menus at once on a desktop layer (ADR-0013 madde 5)', () => {
  for (const selector of ['.ds-menu[data-state="open"]', '.ds-menu[data-state="closed"]']) {
    expect(stylesFor(selector, 'animation')).toContainEqual({ media: DESK, value: 'none' })
  }
})

it('adds no motion to desktop layers when the user asks for less motion', () => {
  for (const selector of ['.ds-peek[data-state="open"]', '.ds-menu[data-state="open"]']) {
    expect(stylesFor(selector, 'animation')).toContainEqual({ media: `(prefers-reduced-motion: reduce) and ${DESK}`, value: 'none' })
  }
})


it('ties Tailwind\'s default transition to the motion tokens', () => {
  const css = readFileSync('src/app/globals.css', 'utf8')
  expect(css).toMatch(/--default-transition-duration: var\(--dur-micro\);/)
  expect(css).toMatch(/--default-transition-timing-function: ease;/)
})

it('sets panel and dialog titles at 18 / 500 (ADR-0017 3-B)', () => {
  expect(stylesFor(':root', '--fs-focus-title').map((r) => r.value)).toEqual(['1.125rem'])
  expect(readFileSync('src/app/globals.css', 'utf8')).toMatch(/@utility text-focus-title \{[^}]*font-weight: 500;/)
})

it('opens the Peek under the view row on pages that have one', () => {
  expect(stylesFor('body:has([data-part="view-row"]) .ds-peek', 'top')).toEqual([{ media: '(min-width: 1024px)', value: 'calc(var(--shell-gap) * 2 + var(--panel-head) * 2)' }])
})

// Giriş ekranı (improve-ui + Hallmark, 2026-12-08): esnek kapak yüksekliği, tek çizgi tokenı, font tokenı,
// 4 px boşluk ölçeği ve tek seferlik çizim (sonsuz drift yok).
it('keeps the login cover flexible on small phones and Hallmark/DESIGN token-clean', () => {
  const css = readFileSync('src/app/globals.css', 'utf8')
  expect(stylesFor('.login-cover', 'height').filter((r) => r.media === null)).toEqual([])
  expect(stylesFor('.login-cover', 'min-height').some((r) => r.media === null)).toBe(true)
  expect(stylesFor('.login-depth', 'font-family')).toEqual([{ media: null, value: 'var(--font-mono)' }])
  expect(stylesFor('.login-rule', 'border-top')).toEqual([{ media: null, value: '1px solid var(--dark-hairline-strong)' }])
  expect(stylesFor('.login-panel', 'gap')).toEqual([
    { media: null, value: '16px' },
    { media: '(min-width: 768px)', value: '20px' },
  ])
  expect(stylesFor('.login-title', 'overflow-wrap')).toEqual([{ media: null, value: 'break-word' }])
  expect(stylesFor('.login-title', 'text-wrap')).toEqual([{ media: null, value: 'balance' }])
  expect(stylesFor('.login-lede', 'text-wrap')).toEqual([{ media: null, value: 'pretty' }])
  expect(css).not.toMatch(/@keyframes login-drift\b/)
})
