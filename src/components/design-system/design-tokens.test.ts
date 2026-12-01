import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

// The token contract is read the way the browser reads it: the stylesheet is loaded into the
// document and custom properties are resolved per element. Expected values come from DESIGN.md
// (front matter) and the brief §9.1, never from the stylesheet itself.
const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8')
const designMd = readFileSync(join(process.cwd(), 'DESIGN.md'), 'utf8')

function designColors(): Record<string, string> {
  const front = designMd.split(/^---$/m)[1]
  const block = front.slice(front.indexOf('colors:'), front.indexOf('typography:'))
  return Object.fromEntries([...block.matchAll(/^\s+([a-z0-9-]+):\s*"([^"]+)"/gm)].map((m) => [m[1], m[2]]))
}

beforeAll(() => {
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
})

afterEach(() => {
  document.body.replaceChildren()
  document.documentElement.className = ''
  delete document.documentElement.dataset.department
})

function styleRules(): CSSStyleRule[] {
  const out: CSSStyleRule[] = []
  const walk = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule) out.push(rule)
      else if ('cssRules' in rule && !(rule instanceof CSSMediaRule)) walk((rule as CSSGroupingRule).cssRules)
    }
  }
  for (const sheet of Array.from(document.styleSheets)) walk(sheet.cssRules)
  return out
}

// A custom property is computed where it is declared: var() inside it resolves against that element,
// and descendants inherit the resolved value. jsdom inherits the raw text, so resolve it here.
function declares(element: Element, name: string) {
  return styleRules().some((rule) => rule.style.getPropertyValue(name) !== '' && element.matches(rule.selectorText))
}

function resolved(element: Element, name: string, depth = 0): string {
  if (depth > 20) throw new Error(`cycle at ${name}`)
  let owner: Element | null = element
  while (owner && !declares(owner, name)) owner = owner.parentElement
  if (!owner) return ''
  const raw = getComputedStyle(owner).getPropertyValue(name).trim()
  return raw.replace(/var\((--[a-z0-9-]+)\)/g, (_, inner: string) => resolved(owner!, inner, depth + 1))
}

// Whitespace inside a colour is not part of its value (the parser drops it around '/').
const normalize = (value: string) => value.replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim()

function desktopValue(name: string): string {
  for (const sheet of Array.from(document.styleSheets)) {
    for (const rule of Array.from(sheet.cssRules)) {
      if (rule instanceof CSSMediaRule && rule.conditionText.replace(/\s/g, '') === '(min-width:1024px)') {
        for (const inner of Array.from(rule.cssRules) as CSSStyleRule[]) {
          if (inner.selectorText === ':root' && inner.style.getPropertyValue(name)) return inner.style.getPropertyValue(name).trim()
        }
      }
    }
  }
  return ''
}

describe('portal design tokens', () => {
  it('defines every DESIGN.md color in :root with the same value', () => {
    const colors = designColors()
    expect(Object.keys(colors).length).toBeGreaterThan(30)
    for (const [name, value] of Object.entries(colors)) {
      expect(normalize(resolved(document.documentElement, `--${name}`)), name).toBe(normalize(value))
    }
  })

  it('maps --dept to accent-duim under data-department DUIM and to accent-gmim by default', () => {
    const colors = designColors()
    const shell = document.createElement('div')
    shell.dataset.department = 'DUIM'
    const button = document.createElement('button')
    shell.append(button)
    const bare = document.createElement('p')
    document.body.append(shell, bare)

    expect(resolved(button, '--dept')).toBe(colors['accent-duim'])
    expect(resolved(button, '--dept-soft')).toBe(colors['accent-duim-soft'])
    // shadcn aliases must follow the department, not freeze at :root (audit K21).
    expect(resolved(button, '--primary')).toBe(colors['accent-duim'])
    expect(resolved(button, '--ring')).toBe(colors['accent-duim'])
    expect(resolved(bare, '--dept')).toBe(colors['accent-gmim'])
    expect(resolved(bare, '--primary')).toBe(colors['accent-gmim'])
    expect(resolved(bare, '--primary-foreground')).toBe(colors['on-accent'])
  })

  it('switches raw tokens to their dark values under .dark, department included', () => {
    const colors = designColors()
    document.documentElement.classList.add('dark')
    const shell = document.createElement('div')
    shell.dataset.department = 'GMIM'
    document.body.append(shell)

    expect(resolved(shell, '--background')).toBe(colors['dark-canvas'])
    expect(resolved(shell, '--foreground')).toBe(colors['dark-ink'])
    expect(resolved(shell, '--primary')).toBe(colors['dark-accent-gmim'])
  })

  it('has no oklch literal outside :root', () => {
    // Top-level blocks: selector (or at-rule prelude) and body; nested blocks belong to their parent.
    const source = css.replace(/\/\*[\s\S]*?\*\//g, '')
    const offenders: string[] = []
    let depth = 0
    let start = 0
    let prelude = ''
    for (let i = 0; i < source.length; i++) {
      if (source[i] === '{') {
        if (depth === 0) {
          prelude = source.slice(start, i).trim()
          start = i + 1
        }
        depth++
      } else if (source[i] === '}') {
        depth--
        if (depth === 0) {
          if (prelude !== ':root' && /oklch\(/.test(source.slice(start, i))) offenders.push(prelude)
          start = i + 1
        }
      } else if (source[i] === ';' && depth === 0) {
        start = i + 1
      }
    }
    expect(offenders).toEqual([])
  })

  it('defines the eight type roles with brief 9.1 phone and desktop sizes', () => {
    const roles = ['page-title', 'focus-title', 'figure', 'key-value', 'list-title', 'body', 'meta', 'section-label']
    const phone = [28, 20, 22, 17, 16, 16, 14, 13]
    const desktop = [24, 20, 22, 15, 14, 14, 13, 12]
    roles.forEach((role, i) => {
      expect(resolved(document.documentElement, `--fs-${role}`), role).toBe(`${phone[i] / 16}rem`)
      const wide = desktopValue(`--fs-${role}`) || resolved(document.documentElement, `--fs-${role}`)
      expect(wide, `${role} desktop`).toBe(`${desktop[i] / 16}rem`)
    })
  })

  it('does not set tabular-nums on body', () => {
    expect(getComputedStyle(document.body).fontVariantNumeric).not.toContain('tabular-nums')
    expect(getComputedStyle(document.body).getPropertyValue('font-variant-numeric')).not.toContain('tabular-nums')
  })
})
