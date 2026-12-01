'use client'

import type { PageHelp } from '@/components/app-shell/page-help-content'
import { DecisionDialog } from '@/components/design-system/decision-dialog'

// "Bu sayfada yardım" from the account menu: the current page's how-to, in the reader's role.
export function PageHelpDialog({ help, manager, open, onOpenChange, returnFocus }: { help: PageHelp; manager: boolean; open: boolean; onOpenChange: (open: boolean) => void; returnFocus?: () => HTMLElement | null }) {
  return (
    <DecisionDialog open={open} onOpenChange={onOpenChange} title={`${help.title} ekranı nasıl kullanılır?`} description={manager ? 'Bu ekrandaki yönetim özellikleri' : 'Bu ekranda yapabilecekleriniz'} returnFocus={returnFocus}>
      <HelpList help={help} />
    </DecisionDialog>
  )
}

export function HelpList({ help }: { help: PageHelp }) {
  return (
    <ul className="list-disc space-y-2 pl-5 text-body text-ink-muted">
      {help.items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  )
}
