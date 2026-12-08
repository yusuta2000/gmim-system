'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Check } from 'lucide-react'
import * as MenuPrimitive from '@radix-ui/react-dropdown-menu'

// `download` is a file from an API route: a plain link, so the router never prefetches (and builds) the file.
// `choices` is a labelled group of radio items (the theme): one is checked, picking another calls onChange.
export type MenuItem = { key?: string; label: string; onSelect: () => void } | { label: string; choices: readonly { key: string; label: string }[]; value: string; onChange: (value: string) => void } | { key?: string; label: string; href: string; download?: boolean; onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void } | 'separator'

// One menu item look, shared by the Radix menu here and the ui-sdk record menu (record-container.tsx).
export const menuItemClass =
  'flex min-h-[var(--control-h)] cursor-default items-center rounded-control px-3 text-body text-ink outline-none select-none data-[highlighted]:bg-surface-hover'

// Canvas: the "⋯" and account menus. A floating layer (one surface, the one shadow) that grows out of its trigger.
// `trigger` must be a button that forwards its ref. Radix gives arrows, typeahead, Escape and focus return today; when
// @ui-sdk/react lands (spec §5 decision 8) only this body changes.
// `align` lines the menu up with the trigger's start (a trigger at the left of the sidebar) or end (a "⋯" at a row's end).
// A link's `onClick` may take the press over (the navigation session); Radix then skips its own select, so the menu
// closes here.
export function Menu({ trigger, items, title, align = 'end' }: { trigger: React.ReactElement; items: MenuItem[]; title?: string; align?: 'start' | 'end' }) {
  const [open, setOpen] = useState(false)
  return (
    <MenuPrimitive.Root modal={false} open={open} onOpenChange={setOpen}>
      <MenuPrimitive.Trigger asChild>{trigger}</MenuPrimitive.Trigger>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Content
          data-part="menu"
          align={align}
          sideOffset={4}
          className="ds-menu z-50 min-w-52 surface-float p-1"
        >
          {title && (
            <>
              <MenuPrimitive.Label data-slot="menu-title" className="px-3 py-1.5 text-label text-ink-muted">
                {title}
              </MenuPrimitive.Label>
              <MenuPrimitive.Separator className="my-1 h-px bg-hairline" />
            </>
          )}
          {items.map((item, index) =>
            item === 'separator' ? (
              <MenuPrimitive.Separator key={`separator-${index}`} className="my-1 h-px bg-hairline" />
            ) : 'choices' in item ? (
              <MenuPrimitive.Group key={item.label}>
                <MenuPrimitive.Label className="px-3 py-1 text-meta text-ink-muted">{item.label}</MenuPrimitive.Label>
                <MenuPrimitive.RadioGroup value={item.value} onValueChange={item.onChange}>
                  {item.choices.map((choice) => (
                    <MenuPrimitive.RadioItem key={choice.key} value={choice.key} className={`${menuItemClass} justify-between`}>
                      {choice.label}
                      <MenuPrimitive.ItemIndicator><Check aria-hidden="true" strokeWidth={1.75} className="size-4" /></MenuPrimitive.ItemIndicator>
                    </MenuPrimitive.RadioItem>
                  ))}
                </MenuPrimitive.RadioGroup>
              </MenuPrimitive.Group>
            ) : 'href' in item ? (
              <MenuPrimitive.Item key={item.key ?? item.label} asChild className={menuItemClass}>
                {item.download ? <a href={item.href} download>{item.label}</a> : <Link href={item.href} onClick={item.onClick && ((event) => { item.onClick?.(event); if (event.defaultPrevented) setOpen(false) })}>{item.label}</Link>}
              </MenuPrimitive.Item>
            ) : (
              <MenuPrimitive.Item key={item.key ?? item.label} onSelect={item.onSelect} className={menuItemClass}>
                {item.label}
              </MenuPrimitive.Item>
            ),
          )}
        </MenuPrimitive.Content>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  )
}
