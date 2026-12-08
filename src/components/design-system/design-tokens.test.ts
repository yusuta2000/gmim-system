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

// WCAG 2 contrast from an oklch() string: OKLab -> linear sRGB (Björn Ottosson) -> relative luminance.
function contrast(first: string, second: string) {
  const luminance = (color: string) => {
    const [L, C, H] = color.match(/[\d.]+/g)!.map(Number)
    const a = C * Math.cos((H * Math.PI) / 180)
    const b = C * Math.sin((H * Math.PI) / 180)
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
    const clamp = (x: number) => Math.min(1, Math.max(0, x))
    const r = clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)
    const g = clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)
    const bl = clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [luminance(first), luminance(second)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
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

  it('tells the browser which scheme its own UI uses: light by default, dark with the dark class', () => {
    expect(getComputedStyle(document.documentElement).getPropertyValue('color-scheme')).toBe('light')
    document.documentElement.classList.add('dark')
    expect(getComputedStyle(document.documentElement).getPropertyValue('color-scheme')).toBe('dark')
  })

  it('keeps the destructive button readable in both themes (text on danger at least 4.5:1)', () => {
    const colors = designColors()
    // DESIGN.md states the accent pair at 5.8:1 (light) and 8.6:1 (dark); the formula must agree first.
    expect(contrast(colors['accent-gmim'], colors['on-accent'])).toBeCloseTo(5.8, 1)
    expect(contrast(colors['dark-accent-gmim'], colors['dark-canvas'])).toBeCloseTo(8.6, 1)

    const button = document.createElement('button')
    document.body.append(button)
    expect(contrast(resolved(button, '--danger'), resolved(button, '--on-accent'))).toBeGreaterThanOrEqual(4.5)
    document.documentElement.classList.add('dark')
    expect(resolved(button, '--danger')).toBe(colors['dark-danger'])
    expect(contrast(resolved(button, '--danger'), resolved(button, '--on-accent'))).toBeGreaterThanOrEqual(4.5)
    // Danger is also error text on the page.
    expect(contrast(resolved(button, '--danger'), resolved(button, '--background'))).toBeGreaterThanOrEqual(4.5)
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

  // Desktop list-title and section-label follow Linear's measured 13 px (ADR-0012 madde 4); the phone stays (ADR-0009).
  it('defines the eight type roles with brief 9.1 phone and ADR-0012 desktop sizes (focus-title 18: ADR-0017)', () => {
    const roles = ['page-title', 'focus-title', 'figure', 'key-value', 'list-title', 'body', 'meta', 'section-label']
    const phone = [28, 18, 22, 17, 16, 16, 14, 13]
    const desktop = [24, 18, 22, 15, 13, 14, 13, 13]
    roles.forEach((role, i) => {
      expect(resolved(document.documentElement, `--fs-${role}`), role).toBe(`${phone[i] / 16}rem`)
      const wide = desktopValue(`--fs-${role}`) || resolved(document.documentElement, `--fs-${role}`)
      expect(wide, `${role} desktop`).toBe(`${desktop[i] / 16}rem`)
    })
  })

  // Three lightness steps like Linear (ADR-0012 madde 2): each must stay readable on every surface it sits on.
  it('keeps the three text steps at least 4.5:1 on canvas, surface and hover in both themes', () => {
    const steps = ['--ink', '--ink-secondary', '--ink-muted']
    const grounds = ['--canvas', '--surface', '--surface-hover']
    const check = () => {
      for (const step of steps) {
        for (const ground of grounds) {
          const ratio = contrast(resolved(document.documentElement, step), resolved(document.documentElement, ground))
          expect(ratio, `${step} on ${ground}`).toBeGreaterThanOrEqual(4.5)
        }
      }
    }
    check()
    document.documentElement.classList.add('dark')
    expect(resolved(document.documentElement, '--ink-secondary')).toBe(designColors()['dark-ink-secondary'])
    check()
  })

  // ADR-0018: every role keeps its own value in the dark theme; none borrows another role's value.
  it('gives every colour role its own dark value under .dark', () => {
    const colors = designColors()
    const roles = ['canvas', 'surface', 'surface-sunken', 'surface-hover', 'surface-selected', 'hairline', 'hairline-strong', 'control-border', 'ink', 'ink-secondary', 'ink-muted',
      'accent-gmim', 'accent-gmim-hover', 'accent-gmim-soft', 'accent-gmim-ink', 'accent-duim', 'accent-duim-hover', 'accent-duim-soft', 'accent-duim-ink',
      'status-pending-bg', 'status-pending-ink', 'status-assigned-bg', 'status-assigned-ink', 'status-approved-bg', 'status-approved-ink',
      'status-rejected-bg', 'status-rejected-ink', 'danger', 'scrim',
      'kind-exam-bg', 'kind-exam-ink', 'kind-task-bg', 'kind-task-ink',
      'kind-lesson-bg', 'kind-lesson-ink', 'kind-absence-bg', 'kind-absence-ink']
    document.documentElement.classList.add('dark')
    for (const role of roles) {
      expect(colors[`dark-${role}`], `DESIGN.md dark-${role}`).toBeTruthy()
      expect(normalize(resolved(document.documentElement, `--${role}`)), role).toBe(normalize(colors[`dark-${role}`]))
    }
    const values = roles.map((role) => resolved(document.documentElement, `--${role}`))
    const shared = roles.filter((role, i) => values.indexOf(values[i]) !== i && !role.endsWith('-ink'))
    expect(shared).toEqual([])
  })

  // Linear's dark order (README "Koyu tema"): frame darkest, panel one step up, floating one more, then hover and lines.
  it('orders the dark surfaces frame < panel < card < hover < line < strong line', () => {
    document.documentElement.classList.add('dark')
    const order = ['--surface-sunken', '--canvas', '--surface', '--surface-hover', '--hairline', '--hairline-strong']
    const lightness = order.map((name) => Number(resolved(document.documentElement, name).match(/[\d.]+/)![0]))
    expect(lightness).toEqual([...lightness].sort((a, b) => a - b))
    expect(new Set(lightness).size).toBe(order.length)
  })

  // E3.6 görsel inceleme 1: the open row must read as chosen next to a row under the pointer. Hover is the lighter step
  // away from the panel, selected at least 0.05 lightness beyond it, in both themes; meta text stays readable on it.
  it('puts the selected row a clear step beyond the hover row in both themes', () => {
    const lightness = (name: string) => Number(resolved(document.documentElement, name).match(/[\d.]+/)![0])
    for (const dark of [false, true]) {
      document.documentElement.classList.toggle('dark', dark)
      const [canvas, hover, selected] = ['--canvas', '--surface-hover', '--surface-selected'].map(lightness)
      const theme = dark ? 'dark' : 'light'
      expect(Math.abs(selected - canvas), `${theme} selected further from canvas than hover`).toBeGreaterThan(Math.abs(hover - canvas))
      expect(Math.abs(selected - hover), `${theme} selected vs hover`).toBeGreaterThanOrEqual(0.05)
      expect(Math.sign(selected - canvas), `${theme} same direction`).toBe(Math.sign(hover - canvas))
      for (const step of ['--ink', '--ink-secondary', '--ink-muted']) {
        expect(contrast(resolved(document.documentElement, step), resolved(document.documentElement, '--surface-selected')), `${theme} ${step} on selected`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it('keeps status, department and link text readable on their own grounds in both themes', () => {
    const pairs: [string, string, number][] = [
      ['--status-pending-ink', '--status-pending-bg', 4.5], ['--status-assigned-ink', '--status-assigned-bg', 4.5],
      ['--status-approved-ink', '--surface', 4.5], ['--status-rejected-ink', '--surface', 4.5],
      ['--status-approved-ink', '--canvas', 4.5], ['--status-rejected-ink', '--canvas', 4.5],
      ['--status-approved-ink', '--status-approved-bg', 4.5], ['--status-rejected-ink', '--status-rejected-bg', 4.5],
      ['--dept-ink', '--surface-selected', 4.5], ['--ink', '--surface-selected', 4.5],
      ['--dept-ink', '--dept-soft', 4.5], ['--dept-ink', '--canvas', 4.5], ['--ink', '--dept-soft', 4.5],
      ['--on-accent', '--dept', 4.5], ['--on-accent', '--dept-hover', 4.5], ['--control-border', '--surface', 3],
    ]
    const shell = document.createElement('div')
    document.body.append(shell)
    for (const dept of ['GMIM', 'DUIM']) {
      shell.dataset.department = dept
      for (const dark of [false, true]) {
        document.documentElement.classList.toggle('dark', dark)
        for (const [fg, bg, min] of pairs) {
          expect(contrast(resolved(shell, fg), resolved(shell, bg)), `${dept} ${dark ? 'dark' : 'light'} ${fg} on ${bg}`).toBeGreaterThanOrEqual(min)
        }
      }
    }
  })

  // A colour outside sRGB renders differently on a wide-gamut phone than on a laptop (ADR-0018).
  it('keeps every DESIGN.md colour inside sRGB', () => {
    const outside = Object.entries(designColors()).filter(([, value]) => {
      const nums = value.match(/[\d.]+/g)
      if (!value.startsWith('oklch(') || !nums) return false
      const [L, C, H] = nums.map(Number)
      const a = C * Math.cos((H * Math.PI) / 180)
      const b = C * Math.sin((H * Math.PI) / 180)
      const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
      const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
      const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
      const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
      return rgb.some((v) => v < -0.0005 || v > 1.0005)
    })
    expect(outside.map(([name]) => name)).toEqual([])
  })

  it('keeps calendar kind text and status icons at least 4.5:1 on kind grounds in both themes', () => {
    const kindPairs: [string, string][] = [
      ['--kind-exam-ink', '--kind-exam-bg'],
      ['--kind-task-ink', '--kind-task-bg'],
      ['--kind-lesson-ink', '--kind-lesson-bg'],
      ['--kind-absence-ink', '--kind-absence-bg'],
      ['--kind-absence-ink', '--surface'],
    ]
    const kindGrounds = ['--kind-exam-bg', '--kind-task-bg', '--kind-lesson-bg', '--kind-absence-bg']
    const statusIcons = ['--status-approved-ink', '--status-pending-ink', '--status-rejected-ink']

    for (const dark of [false, true]) {
      document.documentElement.classList.toggle('dark', dark)
      const theme = dark ? 'dark' : 'light'
      for (const [fg, bg] of kindPairs) {
        expect(contrast(resolved(document.documentElement, fg), resolved(document.documentElement, bg)), `${theme} ${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5)
      }
      for (const icon of statusIcons) {
        for (const bg of kindGrounds) {
          expect(contrast(resolved(document.documentElement, icon), resolved(document.documentElement, bg)), `${theme} ${icon} on ${bg}`).toBeGreaterThanOrEqual(4.5)
        }
      }
    }
    expect(css).toMatch(/@utility bg-kind-absence-hatch\s*\{[^}]*repeating-linear-gradient\(135deg,\s*var\(--kind-absence-bg\)\s+0\s+5px,\s*var\(--surface\)\s+5px\s+10px\)/)
  })

  it('defines a shared opaque calendar weekend ground within 0.015 OKLCH lightness of canvas in both themes (ADR-0043 madde 7)', () => {
    expect(css).toMatch(/@utility bg-calendar-weekend\s*\{[^}]*background-color:\s*color-mix\(in oklab,\s*var\(--surface-sunken\)\s+50%,\s*var\(--canvas\)\)/)
    const lightness = (name: string) => Number(resolved(document.documentElement, name).match(/[\d.]+/)![0])
    for (const dark of [false, true]) {
      document.documentElement.classList.toggle('dark', dark)
      const canvasL = lightness('--canvas')
      const sunkenL = lightness('--surface-sunken')
      const weekendL = (canvasL + sunkenL) / 2
      const diff = weekendL - canvasL
      expect(diff, `${dark ? 'dark' : 'light'} weekend L - canvas L`).toBeLessThan(0)
      expect(diff, `${dark ? 'dark' : 'light'} weekend L - canvas L`).toBeGreaterThanOrEqual(-0.015)
    }
  })

  it('does not set tabular-nums on body', () => {
    expect(getComputedStyle(document.body).fontVariantNumeric).not.toContain('tabular-nums')
    expect(getComputedStyle(document.body).getPropertyValue('font-variant-numeric')).not.toContain('tabular-nums')
  })
})
