import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

export type Rendered = { container: HTMLElement; unmount: () => Promise<void> }

export async function render(ui: React.ReactElement): Promise<Rendered> {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root: Root = createRoot(container)
  await act(async () => { root.render(ui) })
  return {
    container,
    unmount: async () => { await act(async () => { root.unmount() }); container.remove() },
  }
}

export async function click(el: Element) {
  await act(async () => { el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })) })
}

// A whole mouse press, for parts that act on pointerdown (ui-sdk's outside press, item press) rather than on click.
export async function press(el: Element, pointerType: 'mouse' | 'touch' = 'mouse') {
  const init = { bubbles: true, cancelable: true, composed: true, button: 0, buttons: 1, pointerId: 1, pointerType, isPrimary: true }
  const Pointer = typeof PointerEvent === 'function' ? PointerEvent : MouseEvent
  await act(async () => {
    el.dispatchEvent(new Pointer('pointerdown', init))
    el.dispatchEvent(new MouseEvent('mousedown', init))
    if (el instanceof HTMLElement) el.focus()
    el.dispatchEvent(new Pointer('pointerup', { ...init, buttons: 0 }))
    el.dispatchEvent(new MouseEvent('mouseup', { ...init, buttons: 0 }))
    el.dispatchEvent(new MouseEvent('click', { ...init, buttons: 0 }))
  })
}

export async function type(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
  await act(async () => {
    setter.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

export async function submit(form: HTMLFormElement) {
  await act(async () => { form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })) })
}

export async function flush() {
  await act(async () => { await new Promise((r) => setTimeout(r, 0)) })
}
