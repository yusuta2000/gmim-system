import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setThemeChoice, usePageTheme, useThemeChoice } from '@/lib/theme'
import { themeScriptSource } from '@/lib/theme-script'
import { render, type Rendered } from '@/test/render'

let view: Rendered
let systemDark: boolean
let mediaListeners: Array<() => void>
const saved = new Map<string, string>()

beforeEach(() => {
  systemDark = false
  mediaListeners = []
  saved.clear()
  document.documentElement.classList.remove('dark')
  vi.stubGlobal('localStorage', { getItem: (k: string) => saved.get(k) ?? null, setItem: (k: string, v: string) => void saved.set(k, v), removeItem: (k: string) => void saved.delete(k) })
  vi.stubGlobal('matchMedia', () => ({
    get matches() { return systemDark },
    addEventListener: (_: string, fn: () => void) => void mediaListeners.push(fn),
    removeEventListener: (_: string, fn: () => void) => void (mediaListeners = mediaListeners.filter((l) => l !== fn)),
  }))
})
afterEach(async () => { await view?.unmount(); vi.unstubAllGlobals() })

function Probe() {
  return <p data-probe>{`${useThemeChoice()}|${usePageTheme()}`}</p>
}
const shown = () => document.querySelector('[data-probe]')!.textContent
const isDark = () => document.documentElement.classList.contains('dark')
async function systemChanges(dark: boolean) {
  systemDark = dark
  await act(async () => { mediaListeners.forEach((l) => l()) })
}
// The head script runs before React; it must reach the same class from the same inputs.
const runHeadScript = () => new Function(themeScriptSource)()

describe('theme choice', () => {
  // Storage can be blocked (private mode, policy): an explicit pick must still apply on this page.
  it('applies an explicit pick even when storage is blocked', async () => {
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } })
    systemDark = false
    view = await render(<Probe />)
    await act(async () => setThemeChoice('dark'))
    expect(isDark()).toBe(true)
    expect(shown()).toBe('dark|dark')
  })

  it('is "system" when nothing is stored', async () => {
    view = await render(<Probe />)
    expect(shown()).toBe('system|light')
  })

  it('an unknown stored value reads as system', async () => {
    saved.set('gmim_theme', 'purple')
    systemDark = true
    runHeadScript()
    expect(isDark()).toBe(true)
    view = await render(<Probe />)
    expect(shown()).toBe('system|dark')
  })

  it('keeps old "light" and "dark" values valid', async () => {
    saved.set('gmim_theme', 'dark')
    systemDark = false
    runHeadScript()
    view = await render(<Probe />)
    expect(isDark()).toBe(true)
    expect(shown()).toBe('dark|dark')
  })

  it('choosing light or dark sets the class and saves the choice', async () => {
    view = await render(<Probe />)
    await act(async () => { setThemeChoice('dark') })
    expect(isDark()).toBe(true)
    expect(saved.get('gmim_theme')).toBe('dark')
    expect(shown()).toBe('dark|dark')
    await act(async () => { setThemeChoice('light') })
    expect(isDark()).toBe(false)
    expect(shown()).toBe('light|light')
  })

  it('system follows the OS setting now and when it changes', async () => {
    systemDark = true
    view = await render(<Probe />)
    await act(async () => { setThemeChoice('system') })
    expect(isDark()).toBe(true)
    expect(shown()).toBe('system|dark')
    await systemChanges(false)
    expect(isDark()).toBe(false)
    expect(shown()).toBe('system|light')
  })

  it('an OS change does not move an explicit choice', async () => {
    view = await render(<Probe />)
    await act(async () => { setThemeChoice('light') })
    await systemChanges(true)
    expect(isDark()).toBe(false)
    expect(shown()).toBe('light|light')
  })

  it('head script: no stored value follows the OS, "light" beats a dark OS', () => {
    systemDark = true
    runHeadScript()
    expect(isDark()).toBe(true)
    saved.set('gmim_theme', 'light')
    runHeadScript()
    expect(isDark()).toBe(false)
  })
})
