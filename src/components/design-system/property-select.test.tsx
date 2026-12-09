import { afterEach, describe, expect, it, vi } from 'vitest'
import { PropertyGroup, PropertyItem, PropertySelect, pickerContent } from '@/components/design-system/property-select'
import { click, render, type Rendered } from '@/test/render'
import { getByRole, queryAllByRole } from '@/test/screen'

let view: Rendered
afterEach(async () => { await view?.unmount() })

describe('PropertySelect', () => {
  it('keeps scrolling on the list only and hides the empty state when options match', async () => {
    view = await render(
      <PropertySelect
        id="barem"
        label="Barem"
        placeholder="Barem seçin"
        value={null}
        onValueChange={() => undefined}
        searchLabel="Barem ara"
        empty="Eşleşen barem yok."
      >
        <PropertyItem value="a" name="Sınav gözetmenliği" figure="5 puan" />
        <PropertyItem value="b" name="Ders destek" figure="2 puan" />
      </PropertySelect>,
    )

    await click(getByRole('combobox', { name: 'Barem' }))

    const content = document.querySelector('[data-slot="select-content"]')!
    const list = getByRole('listbox')
    const empty = document.querySelector('[data-slot="select-empty"]')!

    expect(pickerContent).toContain('overflow-hidden')
    expect(content.className).toContain('overflow-hidden')
    expect(list.className).toContain('overflow-y-auto')
    expect(empty.className).toContain('empty:hidden')
  })

  it('aligns search input, lead and option name on the same leading edge with no ghost gap when lead is absent', async () => {
    view = await render(
      <PropertySelect
        id="kisi"
        label="Kişi"
        placeholder="Kişi seçin"
        value={null}
        onValueChange={() => undefined}
        searchLabel="Kişi ara"
        empty="Kişi yok."
      >
        <PropertyItem value="no-lead" name="Barem dışı" />
        <PropertyItem value="with-lead" lead={1} name="Zeynep Arslan" figure="12 puan" />
      </PropertySelect>,
    )

    await click(getByRole('combobox', { name: 'Kişi' }))

    const search = document.querySelector('[data-slot="select-input"]')!
    const options = queryAllByRole('option')
    const [withoutLead, withLead] = options

    expect(search.className).toContain('px-2')
    expect(withoutLead.className).toContain('px-2')
    expect(withoutLead.className).not.toMatch(/\bgap-x-/)

    const emptyLeadSlot = withoutLead.children[0]
    expect(emptyLeadSlot.textContent).toBe('')
    expect(emptyLeadSlot.className).toContain('text-start')
    expect(emptyLeadSlot.className).toContain('empty:me-0')
    expect(emptyLeadSlot.className).toContain('empty:min-w-0')

    const filledLeadSlot = withLead.children[0]
    expect(filledLeadSlot.textContent).toBe('1')
    expect(filledLeadSlot.className).toContain('text-start')
    expect(filledLeadSlot.className).toContain('me-2')

    const emptyFigureSlot = withoutLead.children[2]
    expect(emptyFigureSlot.textContent).toBe('')
    expect(emptyFigureSlot.className).toContain('empty:ms-0')
  })

  it('prevents selecting a disabled PropertyItem', async () => {
    const onValueChange = vi.fn()
    view = await render(
      <PropertySelect
        id="sinav"
        label="Sınav"
        placeholder="Sınav seçin"
        value={null}
        onValueChange={onValueChange}
        searchLabel="Sınav ara"
        empty="Sınav yok."
      >
        <PropertyItem value="full" lead="GMI 305" name="Gemi Dizel Motorları" disabled />
        <PropertyItem value="open" lead="MAT 103" name="Matematik I" />
      </PropertySelect>,
    )

    await click(getByRole('combobox', { name: 'Sınav' }))

    const options = queryAllByRole('option')
    const disabledOption = options.find((opt) => opt.textContent?.includes('Gemi Dizel Motorları'))!
    const enabledOption = options.find((opt) => opt.textContent?.includes('Matematik I'))!

    expect(disabledOption.getAttribute('aria-disabled')).toBe('true')
    await click(disabledOption)
    expect(onValueChange).not.toHaveBeenCalled()

    await click(enabledOption)
    expect(onValueChange).toHaveBeenCalledWith('open')
  })

  it('renders PropertyGroup with a section-label heading wired to its group', async () => {
    view = await render(
      <PropertySelect
        id="sinav-grup"
        label="Sınav"
        placeholder="Sınav seçin"
        value={null}
        onValueChange={() => undefined}
        searchLabel="Sınav ara"
        empty="Sınav yok."
      >
        <PropertyGroup label="9 Aralık sınavları">
          <PropertyItem value="e1" lead="GMI 305" name="Gemi Dizel Motorları" />
        </PropertyGroup>
        <PropertyGroup label="Dersler">
          <PropertyItem value="c1" lead="MAT 103" name="Matematik I" />
        </PropertyGroup>
      </PropertySelect>,
    )

    await click(getByRole('combobox', { name: 'Sınav' }))

    const groups = queryAllByRole('group')
    expect(groups).toHaveLength(2)

    const labels = document.querySelectorAll('[data-slot="select-group-label"]')
    expect(Array.from(labels).map((el) => el.textContent)).toEqual(['9 Aralık sınavları', 'Dersler'])
    labels.forEach((label, index) => {
      expect(label.className).toContain('text-section-label')
      expect(groups[index].getAttribute('aria-labelledby')).toBe(label.id)
    })
  })
})
