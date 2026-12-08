import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { Row } from '@/components/design-system/row'
import { click, render } from '@/test/render'

const longTitle = 'Erasmus+ değişim programı başvurularının ön değerlendirmesi ve bölüm koordinatörlüğüne raporlanması'

function draw(ui: React.ReactElement) {
  const host = document.createElement('ul')
  host.innerHTML = renderToStaticMarkup(ui)
  return host
}

describe('Row', () => {
  it('renders the title as a link with the full title available', () => {
    const host = draw(<Row title={longTitle} href="/tasks/t-1" meta="27 Kas" value="3 puan" />)
    const link = host.querySelector('a')!
    expect(link.getAttribute('href')).toBe('/tasks/t-1')
    expect(link.textContent).toContain(longTitle)
    // The title may be cut with an ellipsis; the whole title stays reachable on hover and for assistive technology.
    expect(host.querySelector(`[title="${longTitle}"]`)).not.toBeNull()
    expect(link.textContent).toContain('3 puan')
  })

  // E3.6 görsel inceleme 3 (DESIGN.md "Satır": başlık tek satır, sonu "…"): on a phone too the title is one line and the
  // meta takes the second; the cut is CSS only, so the whole title is still the link's text for a screen reader.
  it('cuts the title to one line with an ellipsis at every width', () => {
    const host = draw(<Row title={longTitle} href="/tasks/t-1" meta="27 Kas" value="3 puan" />)
    const title = host.querySelector('[data-slot="title"]')!
    expect(title.className.split(' ')).toContain('truncate')
    expect(title.className).not.toMatch(/line-clamp-2/)
    expect(title.textContent).toBe(longTitle)
  })

  it('puts a waiting tag at the start of the meta line', () => {
    const host = draw(<Row title="Bölüm kurulu toplantı tutanağı" meta="Zeynep Arslan, 27 Kas" status="pending" perspective="manager" />)
    const meta = host.querySelector('[data-slot="meta"]')!
    const first = meta.firstElementChild as HTMLElement
    expect(first.hasAttribute('data-tag')).toBe(true)
    expect(first.textContent).toBe('Onay bekliyor')
    expect(meta.textContent).toBe('Onay bekliyorZeynep Arslan, 27 Kas')
  })

  it('writes a finished status as coloured text before the meta, joined by a comma', () => {
    // Brief §9.4: "Onaylandı, 27 Kas", no box.
    const host = draw(<Row title="Bölüm kurulu toplantı tutanağı" href="/tasks/t-2" meta="27 Kas" value="2 puan" status="approved" perspective="self" />)
    const meta = host.querySelector('[data-slot="meta"]')!
    expect(meta.textContent).toBe('Onaylandı, 27 Kas')
    expect(meta.querySelector('[data-tag]')).toBeNull()
    expect(meta.querySelector('[data-status="approved"]')?.textContent).toBe('Onaylandı')
  })

  it('in selection mode the whole row is the checkbox label', async () => {
    const onSelectedChange = vi.fn()
    const { container, unmount } = await render(
      <Row title="MÜDEK öz değerlendirme raporu tablo girişi" meta="Can Öztürk, 27 Kas" value="4 puan" selectable selected={false} onSelectedChange={onSelectedChange} />,
    )
    const checkbox = container.querySelector<HTMLInputElement>('input[type="checkbox"]')!
    const label = checkbox.closest('label')!
    expect(label.textContent).toContain('MÜDEK öz değerlendirme raporu tablo girişi')
    expect(label.textContent).toContain('4 puan')
    expect(container.querySelector('a')).toBeNull()

    // A tap on the title (not the box) still toggles the selection.
    await click(label.querySelector('[data-slot="title"]')!)
    expect(onSelectedChange).toHaveBeenCalledWith(true)
    await unmount()
  })
  it('a queue row opens its record and keeps its box as a target of its own', async () => {
    const onSelectedChange = vi.fn()
    const { container, unmount } = await render(
      <Row title="MÜDEK raporu" meta="Can Öztürk, 27 Kas" href="/management/approvals?kayit=task:t1" current selectable selected={false} onSelectedChange={onSelectedChange} />,
    )
    const link = container.querySelector('a')!
    const checkbox = container.querySelector<HTMLInputElement>('input[type="checkbox"]')!
    expect(link.getAttribute('aria-current')).toBe('true')
    expect(link.contains(checkbox)).toBe(false)
    // The box is named by the row's title, so a screen reader hears what it picks.
    expect(checkbox.closest('label')!.textContent).toBe('MÜDEK raporu')
    await click(checkbox)
    expect(onSelectedChange).toHaveBeenCalledWith(true)
    await unmount()
  })

  it('sets the right-hand value in tabular figures unless told it is not a number', () => {
    // Brief §9.1: tabular figures only in a column of numbers compared top to bottom.
    const numeric = draw(<Row title="Bölüm kurulu toplantı tutanağı" meta="27 Kas" value="2 puan" />)
    expect(getValue(numeric).dataset.numeric).toBe('true')
    const text = draw(<Row title="GMI 105 Teknik Resim" meta="27 Kas" value="A-101" numericValue={false} />)
    expect(getValue(text).dataset.numeric).toBe('false')
  })

  it('carries a longer detail under the meta that wraps and is not cut', () => {
    const host = draw(<Row title="Emre Aydın, 8 Aralık" meta="Çift kayıt" detail={'Sorun: aynı sınav iki kez girilmiş.\nDüğme ne yapar: fazla görevi siler.'} selectable selected />)
    const detail = host.querySelector('[data-slot="detail"]')!
    expect(detail.textContent).toContain('Düğme ne yapar: fazla görevi siler.')
    // Inside the row's one target, so pressing the text toggles the selection too.
    expect(detail.closest('label')).not.toBeNull()
  })

  it('marks an unread row for assistive technology, not by colour alone', () => {
    const host = draw(<Row title="Yeni Duyuru" href="/announcements/a-1" unread />)
    expect(host.querySelector('a')!.textContent).toContain('Okunmamış')
    expect(host.querySelector('[data-part="unread-dot"]')).not.toBeNull()
    expect(draw(<Row title="Yeni Duyuru" href="/announcements/a-1" />).textContent).not.toContain('Okunmamış')
    // A read row in a list that tracks reading keeps the dot's room (hidden), so the titles line up.
    const read = draw(<Row title="Yeni Duyuru" href="/announcements/a-1" unread={false} />)
    expect(read.textContent).not.toContain('Okunmamış')
    expect(read.querySelector('[data-part="unread-dot"]')?.getAttribute('data-unread')).toBe('false')
  })

  it('without a link, a row with onClick is one button', async () => {
    const onClick = vi.fn()
    const { container, unmount } = await render(<ul><Row title="Şifreniz Sıfırlandı" meta="10:00" onClick={onClick} /></ul>)
    const button = container.querySelector('button')!
    expect(button.textContent).toContain('Şifreniz Sıfırlandı')
    await click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
    await unmount()
  })

  it.each([
    ['a link row', <Row key="link" title={longTitle} href="/tasks/t-1" meta="Zeynep Arslan, 27 Kas" status="approved" value="3 puan" />],
    ['a selectable row', <Row key="select" title={longTitle} meta="Zeynep Arslan, 27 Kas" status="pending" perspective="manager" value="3 puan" selectable />],
    ['a row with an aside', <Row key="aside" title={longTitle} meta="Zeynep Arslan, 27 Kas" aside={<button type="button">2</button>} />],
  ])('%s is one line in a wide list (its own width, not the window): title and meta share one horizontal line, meta and value trail it, detail stays below', (_, ui) => {
    // ADR-0017 1-A: on desktop the title leads and the meta (status included) and value sit at the right end of the same
    // 44 px line. On the phone the line dissolves (display: contents) and the two lines read as before.
    const host = draw(ui)
    const line = host.querySelector<HTMLElement>('[data-slot="line"]')!
    const title = host.querySelector('[data-slot="title"]')!
    const meta = host.querySelector('[data-slot="meta"]')!
    expect([...line.children]).toEqual([title, meta])
    expect(line.className.split(' ')).toEqual(expect.arrayContaining(['contents', '@min-list-wide/row:flex', '@min-list-wide/row:items-center']))
    expect(meta.className.split(' ')).toContain('@min-list-wide/row:justify-end')
    expect(line.closest('li')!.className.split(' ')).toContain('@container/row')
    const value = host.querySelector('[data-slot="value"]')
    if (value) expect(line.compareDocumentPosition(value) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    // The line itself is 44 px tall on desktop: the body that holds it carries the height, not padding.
    expect(line.closest('[data-slot="body"]')!.className.split(' ')).toEqual(expect.arrayContaining(['@min-list-wide/row:min-h-11', '@min-list-wide/row:py-0']))
  })

  it.each([
    ['a link row', <Row key="link" title="MÜDEK raporu" href="/tasks/t1" />],
    ['a link row beside an aside (Onaylar, Personel)', <Row key="aside" title="MÜDEK raporu" href="/management/approvals?kayit=task:t1" selectable aside={<button type="button">2</button>} />],
    ['a queue row with its own box', <Row key="queue" title="MÜDEK raporu" href="/management/approvals?kayit=task:t1" selectable />],
    ['a selectable row', <Row key="select" title="MÜDEK raporu" selectable />],
    ['a button row', <Row key="button" title="MÜDEK raporu" onClick={() => {}} />],
  ])('%s takes its hover tint on the line-box, the one box that also carries the open row (spec E3.6 ön kod düzeltmesi)', (_, ui) => {
    // One element carries both tints in every list, so hover and selection are always the same width (Onaylar's and
    // Personel's link-only tint covered 68–93 % of the row). The target itself paints no background.
    const classes = (e: Element | null) => e!.className.split(' ')
    const host = draw(ui)
    const box = host.querySelector('[data-slot="line-box"]')
    expect(classes(box)).toEqual(expect.arrayContaining(['rounded-control', 'hover:bg-surface-hover', 'has-[[data-slot=target]:active]:bg-surface-hover']))
    const target = host.querySelector('[data-slot="target"]')!
    expect(target.className).not.toMatch(/bg-surface/)
  })

  it.each([
    ['a link row', <Row key="link" title="MÜDEK raporu" href="/tasks/t1" current />],
    ['a link row beside an aside', <Row key="aside" title="MÜDEK raporu" href="/tasks/t1" current aside={<button type="button">2</button>} />],
  ])('%s that is open is tinted on the same line-box and keeps that tint under the pointer', (_, ui) => {
    const host = draw(ui)
    const box = host.querySelector('[data-slot="line-box"]')!.className.split(' ')
    expect(box).toContain('bg-surface-selected')
    expect(box).not.toContain('hover:bg-surface-hover')
    expect(host.querySelector('a')!.className).not.toMatch(/bg-surface/)
  })

  it('a plain row has no tint at all', () => {
    expect(draw(<Row title="MÜDEK raporu" meta="27 Kas" />).innerHTML).not.toMatch(/bg-surface-(hover|selected)/)
  })

  it('keeps a detail under the desktop line, not beside it', () => {
    const host = draw(<Row title="Emre Aydın" meta="Çift kayıt" detail="Sorun: aynı sınav iki kez girilmiş." />)
    const line = host.querySelector('[data-slot="line"]')!
    expect(line.querySelector('[data-slot="detail"]')).toBeNull()
    expect(line.nextElementSibling?.getAttribute('data-slot')).toBe('detail')
  })

  it('a link row reports a press without stopping the navigation', async () => {
    const onClick = vi.fn()
    const { container, unmount } = await render(<ul><Row title="Yeni Görev" href="/tasks/t-1" onClick={onClick} /></ul>)
    await click(container.querySelector('a')!)
    expect(onClick).toHaveBeenCalledTimes(1)
    await unmount()
  })

  it('renders trailing inside the target only when value and aside are absent (DESIGN.md 3-part row)', () => {
    const withTrailing = draw(<Row title="GMİM" meta="Gemi Makineleri" href="/?department=GMIM" trailing={<span>ok</span>} />)
    expect(withTrailing.querySelector('[data-slot="target"] [data-slot="trailing"]')?.textContent).toBe('ok')

    const withValue = draw(<Row title="GMİM" meta="Gemi Makineleri" value="5 puan" trailing={<span>ok</span>} />)
    expect(withValue.querySelector('[data-slot="value"]')?.textContent).toBe('5 puan')
    expect(withValue.querySelector('[data-slot="trailing"]')).toBeNull()

    const withAside = draw(<Row title="GMİM" meta="Gemi Makineleri" aside={<button type="button">Aç</button>} trailing={<span>ok</span>} />)
    expect(withAside.querySelector('[data-slot="trailing"]')).toBeNull()
  })
})

function getValue(host: HTMLElement) {
  return host.querySelector<HTMLElement>('[data-slot="value"]')!
}
