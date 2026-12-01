import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { compile } from 'tailwindcss'
import { describe, expect, it } from 'vitest'

// Compiles the real stylesheet with Tailwind and reads the CSS a class turns into.
async function cssFor(classes: string[]) {
  const require = createRequire(join(process.cwd(), 'package.json'))
  const compiler = await compile(readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8'), {
    base: process.cwd(),
    loadStylesheet: async (id: string) => {
      // Only Tailwind's own sheet matters for variants; other imports (animations) load empty.
      if (id !== 'tailwindcss') return { path: id, base: process.cwd(), content: '' }
      const path = require.resolve('tailwindcss/index.css')
      return { path, base: dirname(path), content: readFileSync(path, 'utf8') }
    },
  })
  return compiler.build(classes)
}

function ruleFor(css: string, className: string) {
  const start = css.indexOf(`.${className.replace(':', '\\:')} {`)
  expect(start, className).toBeGreaterThan(-1)
  return css.slice(start, css.indexOf('\n  }\n', start))
}

describe('hover variant', () => {
  it('applies hover, group-hover and peer-hover only where the main pointer can hover precisely', async () => {
    // Phones and tablets (coarse pointer) never get a hover state stuck after a tap; a laptop's
    // trackpad or mouse (fine pointer) keeps it, touch screen or not.
    const classes = ['hover:bg-dept', 'group-hover:underline', 'peer-hover:underline']
    const css = await cssFor(classes)
    for (const className of classes) {
      expect(ruleFor(css, className), className).toContain('@media (hover: hover) and (pointer: fine)')
    }
  })

  it('leaves focus and press states ungated, so keyboard and touch still get feedback', async () => {
    const css = await cssFor(['focus-visible:underline', 'active:underline'])
    expect(ruleFor(css, 'focus-visible:underline')).not.toContain('@media')
    expect(ruleFor(css, 'active:underline')).not.toContain('@media')
  })
})
