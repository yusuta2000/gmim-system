import { afterEach, describe, expect, it } from 'vitest'
import { Field, fieldControl, fieldTextInset, FormError } from '@/components/design-system/field'
import { click, render, type Rendered } from '@/test/render'

const open: Rendered[] = []
afterEach(async () => { for (const view of open.splice(0)) await view.unmount() })
const show = async (ui: React.ReactElement) => { const view = await render(ui); open.push(view); return view.container }
const describedBy = (control: Element) => (control.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent)

describe('Field', () => {
  // jsdom does not move focus on a label click; `label.control` is the element the browser focuses.
  it('names its control with the label, and a click on the label reaches the control', async () => {
    const host = await show(<Field label="E-posta">{(control) => <input {...control} />}</Field>)
    const label = host.querySelector('label')!
    const input = host.querySelector('input')!
    let clicked = 0
    input.addEventListener('click', () => { clicked++ })
    expect(label.textContent).toBe('E-posta')
    expect(label.control).toBe(input)
    await click(label)
    expect(clicked).toBe(1)
  })

  it('announces the error, links it to the control and marks the control invalid', async () => {
    const host = await show(<Field label="E-posta" error="E-posta adresinizi yazın.">{(control) => <input {...control} />}</Field>)
    const input = host.querySelector('input')!
    const alert = host.querySelector('[role="alert"]')!
    expect(alert.textContent).toBe('E-posta adresinizi yazın.')
    expect(alert.className).toContain('text-danger')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(describedBy(input)).toEqual(['E-posta adresinizi yazın.'])
  })

  it('leaves a valid control unmarked, with no alert', async () => {
    const host = await show(<Field label="E-posta">{(control) => <input {...control} />}</Field>)
    const input = host.querySelector('input')!
    expect(input.hasAttribute('aria-invalid')).toBe(false)
    expect(input.hasAttribute('aria-describedby')).toBe(false)
    expect(host.querySelector('[role="alert"]')).toBeNull()
  })

  it('links the hint, then the error, to the control', async () => {
    const host = await show(<Field label="Puan" hint="Kategori yoksa puanı yazın." error="Puan yazın.">{(control) => <input {...control} />}</Field>)
    expect(describedBy(host.querySelector('input')!)).toEqual(['Kategori yoksa puanı yazın.', 'Puan yazın.'])
  })

  it('keeps a given id, so a form can focus the field by it, and names its error after it', async () => {
    const host = await show(<Field id="login-email" label="E-posta" error="Yazın.">{(control) => <input {...control} />}</Field>)
    expect(host.querySelector('input')!.id).toBe('login-email')
    expect(host.querySelector('[role="alert"]')!.id).toBe('login-email-error')
  })

  it('can hide the label visually and still name the control', async () => {
    const host = await show(<Field label="Yorumunuz" hideLabel>{(control) => <textarea {...control} />}</Field>)
    const label = host.querySelector('label')!
    expect(label.className).toContain('sr-only')
    expect(label.className).not.toContain(fieldTextInset)
    expect(label.htmlFor).toBe(host.querySelector('textarea')!.id)
  })

  it('insets visible label, hint and error to the control text leading edge using a logical property', async () => {
    const host = await show(
      <Field label="Not" hint="İsteğe bağlı." error="Not çok uzun.">
        {(control) => <input {...control} className={fieldControl} />}
      </Field>,
    )
    expect(fieldTextInset).toBe('ps-[calc(0.75rem+1px)]')
    expect(host.querySelector('label')!.className).toContain(fieldTextInset)
    expect(host.querySelector('p:not([role="alert"])')!.className).toContain(fieldTextInset)
    expect(host.querySelector('[role="alert"]')!.className).toContain(fieldTextInset)
  })
})

describe('fieldControl', () => {
  it('is one control look: the shared height, 16 px text on a touch screen, and the global focus ring', () => {
    expect(fieldControl).toContain('h-(--control-h)')
    expect(fieldControl).toContain('any-pointer-coarse:text-base')
    expect(fieldControl).not.toMatch(/outline-none|focus-visible:outline/)
  })
})

describe('FormError', () => {
  it('announces an error that belongs to the whole form', async () => {
    const host = await show(<FormError>Görev kaydedilemedi.</FormError>)
    const alert = host.querySelector('[role="alert"]')!
    expect(alert.textContent).toBe('Görev kaydedilemedi.')
    expect(alert.className).toContain('text-danger')
  })
})
