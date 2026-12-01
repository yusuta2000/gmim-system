'use client'

import type { PageHelp } from '@/components/app-shell/page-help-content'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

// "Bu sayfada yardım" from the account menu: the current page's how-to, in the reader's role.
export function PageHelpDialog({ help, manager, open, onOpenChange }: { help: PageHelp; manager: boolean; open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{help.title} ekranı nasıl kullanılır?</DialogTitle>
          <DialogDescription>{manager ? 'Bu ekrandaki yönetim özellikleri' : 'Bu ekranda yapabilecekleriniz'}</DialogDescription>
        </DialogHeader>
        <HelpList help={help} />
      </DialogContent>
    </Dialog>
  )
}

export function HelpList({ help }: { help: PageHelp }) {
  return (
    <ul className="list-disc space-y-2 pl-5 text-body text-ink-muted">
      {help.items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  )
}
