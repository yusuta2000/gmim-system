'use client'

import { useEffect } from 'react'

// Inputs that bring up an on-screen keyboard (a checkbox, a button or a select does not).
const NO_KEYBOARD = new Set(['checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'range', 'color', 'image', 'hidden'])

function editable(el: Element | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  if (el.isContentEditable || el instanceof HTMLTextAreaElement) return true
  return el instanceof HTMLInputElement && !NO_KEYBOARD.has(el.type)
}

// Mounted once, in the app shell (ADR-0009 item 3). Writes on <html>:
//   --keyboard-inset  how much of the layout the keyboard covers from below (px); fixed bottom surfaces sit on it.
//   data-keyboard="open" while a field has focus and the keyboard takes room; CSS hides the tab bar then.
// iOS covers the layout: the visible bottom edge (offsetTop + height) ends above innerHeight. Android with
// interactive-widget=resizes-content shrinks the layout itself: innerHeight drops with it, the inset stays 0 and the
// open state comes from the layout being shorter than the tallest seen at this width. No guessed pixel threshold.
export function useKeyboardInset() {
  useEffect(() => {
    const root = document.documentElement
    const viewport = window.visualViewport
    let tallest = { width: window.innerWidth, height: window.innerHeight }

    const update = (focused: Element | null = document.activeElement) => {
      if (window.innerWidth !== tallest.width) tallest = { width: window.innerWidth, height: window.innerHeight }
      tallest.height = Math.max(tallest.height, window.innerHeight)
      const scale = viewport?.scale ?? 1
      const editing = editable(focused) && scale <= 1
      const visibleBottom = viewport ? (viewport.offsetTop + viewport.height) * scale : window.innerHeight
      const covered = editing ? Math.max(0, Math.round(window.innerHeight - visibleBottom)) : 0
      const open = editing && (covered > 0 || window.innerHeight < tallest.height)
      root.style.setProperty('--keyboard-inset', `${covered}px`)
      if (open) root.dataset.keyboard = 'open'
      else delete root.dataset.keyboard
    }

    const onViewport = () => update()
    const onFocusIn = (event: FocusEvent) => update(event.target as Element | null)
    // During focusout the old field still looks focused; the next one (or none) is the related target.
    const onFocusOut = (event: FocusEvent) => update(event.relatedTarget as Element | null)

    update()
    viewport?.addEventListener('resize', onViewport)
    viewport?.addEventListener('scroll', onViewport)
    window.addEventListener('resize', onViewport)
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    return () => {
      viewport?.removeEventListener('resize', onViewport)
      viewport?.removeEventListener('scroll', onViewport)
      window.removeEventListener('resize', onViewport)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
      root.style.removeProperty('--keyboard-inset')
      delete root.dataset.keyboard
    }
  }, [])
}
