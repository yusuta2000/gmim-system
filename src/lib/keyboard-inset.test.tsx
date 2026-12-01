import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useKeyboardInset } from '@/lib/keyboard-inset'
import { render, type Rendered } from '@/test/render'

// A stand-in for window.visualViewport: the part of the window the person sees, which the on-screen keyboard shrinks.
class FakeViewport extends EventTarget {
  height = 844
  offsetTop = 0
  scale = 1
}

let view: Rendered
let viewport: FakeViewport
const root = document.documentElement
const inset = () => root.style.getPropertyValue('--keyboard-inset')
const state = () => root.dataset.keyboard

function Shell() {
  useKeyboardInset()
  return <label>Gerekçe<textarea /></label>
}

beforeEach(async () => {
  viewport = new FakeViewport()
  vi.stubGlobal('visualViewport', viewport)
  vi.stubGlobal('innerHeight', 844)
  vi.stubGlobal('innerWidth', 390)
  view = await render(<Shell />)
})

afterEach(async () => {
  await view?.unmount()
  vi.unstubAllGlobals()
})

async function focusField() {
  await act(async () => { view.container.querySelector('textarea')!.focus() })
}

// The keyboard animates in: the viewport reports its new size with resize events.
async function keyboard({ visible, layout = 844, top = 0 }: { visible: number; layout?: number; top?: number }) {
  await act(async () => {
    vi.stubGlobal('innerHeight', layout)
    viewport.height = visible
    viewport.offsetTop = top
    viewport.dispatchEvent(new Event('resize'))
    window.dispatchEvent(new Event('resize'))
  })
}

describe('useKeyboardInset', () => {
  it('starts with nothing covered', () => {
    expect(inset()).toBe('0px')
    expect(state()).toBeUndefined()
  })

  it('iOS at scale 1 opens the keyboard and insets fixed surfaces', async () => {
    await focusField()
    await keyboard({ visible: 508 })
    expect(inset()).toBe('336px')
    expect(state()).toBe('open')
  })

  it('iOS: measures from the visible bottom edge when the page is panned under the keyboard', async () => {
    await focusField()
    await keyboard({ visible: 508, top: 120 })
    viewport.dispatchEvent(new Event('scroll'))
    expect(inset()).toBe('216px')
  })

  it('Android (resizes-content): the layout already shrank, so nothing is subtracted twice, but the keyboard is open', async () => {
    await focusField()
    await keyboard({ visible: 508, layout: 508 })
    expect(inset()).toBe('0px')
    expect(state()).toBe('open')
  })

  it('a pinch zoom without a focused field is not a keyboard', async () => {
    await keyboard({ visible: 400 })
    expect(inset()).toBe('0px')
    expect(state()).toBeUndefined()
  })

  it('keeps the keyboard closed when a focused field is zoomed at scale 2', async () => {
    await focusField()
    viewport.scale = 2
    await keyboard({ visible: 422, top: 120 })
    expect(inset()).toBe('0px')
    expect(state()).toBeUndefined()
  })

  it('a focused field with a hardware keyboard (nothing shrinks) is not an open keyboard', async () => {
    await focusField()
    await keyboard({ visible: 844 })
    expect(inset()).toBe('0px')
    expect(state()).toBeUndefined()
  })

  it('closes when the field loses focus', async () => {
    await focusField()
    await keyboard({ visible: 508 })
    await act(async () => { view.container.querySelector('textarea')!.blur() })
    expect(inset()).toBe('0px')
    expect(state()).toBeUndefined()
  })

  it('cleans the root up when the shell leaves', async () => {
    await focusField()
    await keyboard({ visible: 508 })
    await view.unmount()
    expect(inset()).toBe('')
    expect(state()).toBeUndefined()
  })
})
