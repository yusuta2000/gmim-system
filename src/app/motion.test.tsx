import { readFileSync, readdirSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative } from 'node:path'
import { compile } from 'tailwindcss'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, it } from 'vitest'
import { Row } from '@/components/design-system/row'

// The motion contract (spec E1, critique §6): under prefers-reduced-motion nothing moves; the only motion left is a
// 150 ms opacity fade. The stylesheet is compiled by Tailwind (as the build does) and read by the browser's CSS parser.
async function compiledCss() {
  const require = createRequire(join(process.cwd(), 'package.json'))
  const compiler = await compile(readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8'), {
    base: process.cwd(),
    loadStylesheet: async (id: string) => {
      if (id !== 'tailwindcss') return { path: id, base: process.cwd(), content: '' }
      const path = require.resolve('tailwindcss/index.css')
      return { path, base: dirname(path), content: readFileSync(path, 'utf8') }
    },
  })
  return compiler.build(['pressable'])
}

let compiled = ''
const reduced: CSSStyleRule[] = []
const plain: CSSStyleRule[] = []
const keyframes = new Map<string, string[]>()

beforeAll(async () => {
  const style = document.createElement('style')
  // Durations are tokens (ADR-0012 madde 6); the contract is about their values, so each var(--dur-*) is read as its value.
  const raw = await compiledCss()
  const durations = Object.fromEntries([...raw.matchAll(/(--dur-[a-z-]+):\s*([\d.]+m?s)/g)].map((m) => [m[1], m[2]]))
  compiled = raw.replace(/var\((--dur-[a-z-]+)\)/g, (whole, name: string) => durations[name] ?? whole)
  style.textContent = compiled
  document.head.append(style)
  const walk = (rules: CSSRuleList, inReduced: boolean) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSKeyframesRule) {
        keyframes.set(rule.name, Array.from(rule.cssRules).flatMap((frame) => Array.from((frame as CSSKeyframeRule).style)))
      } else if (rule instanceof CSSMediaRule) {
        walk(rule.cssRules, inReduced || /prefers-reduced-motion:\s*reduce/.test(rule.conditionText ?? rule.media.mediaText))
      } else if (rule instanceof CSSStyleRule) {
        if (inReduced) reduced.push(rule)
        else plain.push(rule)
      } else if ('cssRules' in rule) {
        walk((rule as CSSGroupingRule).cssRules, inReduced)
      }
    }
  }
  for (const sheet of Array.from(document.styleSheets)) walk(sheet.cssRules, false)
})

const ms = (value: string) => (value.endsWith('ms') ? parseFloat(value) : parseFloat(value) * 1000)
const instant = (value: string) => ms(value) <= 0.01

// One transition or animation entry: its timing words and the rest.
function entries(value: string) {
  return value.split(/,(?![^(]*\))/).map((part) => part.trim().split(/\s+(?![^(]*\))/))
}

describe('reduced motion', () => {
  it('reduced motion keeps only a 150 ms opacity transition', () => {
    // The parser really reads the shorthands (a silent '' would pass every rule below).
    expect(reduced.filter((rule) => rule.style.getPropertyValue('animation')).length).toBeGreaterThanOrEqual(2)
    expect(reduced.some((rule) => rule.style.getPropertyValue('transition'))).toBe(true)
    for (const rule of reduced) {
      const transition = rule.style.getPropertyValue('transition')
      if (transition) {
        for (const words of entries(transition)) {
          const time = words.find((word) => /^[\d.]+m?s$/.test(word))!
          if (instant(time)) continue
          expect(words[0], `${rule.selectorText} transition`).toBe('opacity')
          expect(ms(time), `${rule.selectorText} transition`).toBe(150)
        }
      }
      const animation = rule.style.getPropertyValue('animation')
      if (animation && animation !== 'none') {
        for (const words of entries(animation)) {
          const time = words.find((word) => /^[\d.]+m?s$/.test(word))!
          const name = words.find((word) => keyframes.has(word))
          expect(name, `${rule.selectorText} animation`).toBeDefined()
          expect(keyframes.get(name!), `${name} moves only opacity`).toEqual(['opacity'])
          expect(ms(time), `${rule.selectorText} animation`).toBe(150)
        }
      }
      const transform = rule.style.getPropertyValue('transform')
      if (transform) expect(transform, rule.selectorText).toBe('none')
    }
  })

  // DESIGN.md "Azaltılmış hareket" (mutabakat #52, Modern Web Guidance): no global near-zero cut, which makes some
  // motion more jarring; each part answers for itself and colour changes keep their timing.
  it('has no global near-zero cut', () => {
    const cut = reduced.filter((rule) => [rule.style.getPropertyValue('animation-duration'), rule.style.getPropertyValue('transition-duration')].some((value) => value && instant(value)))
    expect(cut.map((rule) => rule.selectorText)).toEqual([])
  })

  it('gives every animation that moves, or runs past 150 ms, its own reduced-motion answer', () => {
    const missing: string[] = []
    for (const rule of plain) {
      const animation = rule.style.getPropertyValue('animation')
      if (!animation || animation === 'none') continue
      const needs = entries(animation).some((words) => {
        const name = words.find((word) => keyframes.has(word))
        const time = words.find((word) => /^[\d.]+m?s$/.test(word))
        return (name && keyframes.get(name)!.some((prop) => prop !== 'opacity')) || (time && ms(time) > 150)
      })
      if (!needs) continue
      for (const selector of rule.selectorText.split(',').map((part) => part.trim())) {
        const answered = reduced.some((r) => r.style.getPropertyValue('animation') && r.selectorText.split(',').map((part) => part.trim()).includes(selector))
        if (!answered) missing.push(selector)
      }
    }
    expect(missing).toEqual([])
  })

  // Keep the final state (Modern Web Guidance): with its drawing gone the ring is drawn, not left invisible.
  it('leaves the sign-in rings drawn when their drawing is off', () => {
    expect(reduced.some((rule) => rule.selectorText === '.login-ring' && rule.style.getPropertyValue('stroke-dashoffset') === '0')).toBe(true)
  })

  it('a row leaving a list still fades for 150 ms and does not fold away', () => {
    document.body.innerHTML = `<ul>${renderToStaticMarkup(<Row title="Staj defteri ön kontrolü" meta="Can Öztürk, 27 Kas" leaving />)}</ul>`
    const li = document.querySelector('[data-part="row"]')!
    const own = reduced.filter((rule) => li.matches(rule.selectorText) && !rule.selectorText.includes('*'))
    expect(own.map((rule) => rule.style.getPropertyValue('transition')).join(' ')).toMatch(/opacity 150ms/)
    // It must outrank the base .ds-row transition (same selector, earlier in the sheet), so it is !important. jsdom drops
    // the priority of a value holding var(), so this one is read from the compiled text.
    expect(compiled).toMatch(/\.ds-row \{\s*transition: opacity 150ms var\(--ease-out\) !important;/)
    expect(own.some((rule) => rule.style.getPropertyValue('grid-template-rows') === '1fr')).toBe(true)
    document.body.replaceChildren()
  })
})

// Spec E1: every transition names what it moves (an all-properties transition animates layout and colour by accident).
// The banned words are split here so this file does not match its own search (`rg` in the spec's acceptance).
function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return /\.(tsx?|css)$/.test(name) ? [path] : []
  })
}

describe('transitions', () => {
  it('no transition' + ': all anywhere in src', () => {
    const banned = new RegExp(['transition' + '-all', 'transition' + ':\\s*all'].join('|'))
    const hits = sourceFiles(join(process.cwd(), 'src'))
      .flatMap((path) => readFileSync(path, 'utf8').split('\n').map((line, i) => [path, i + 1, line] as const))
      .filter(([, , line]) => banned.test(line))
      .map(([path, line]) => `${relative(process.cwd(), path)}:${line}`)
    expect(hits).toEqual([])
  })
})
