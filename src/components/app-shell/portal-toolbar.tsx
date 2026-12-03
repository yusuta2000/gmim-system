'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, ChevronDown } from 'lucide-react'
import { usePathname, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { departmentHref, portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { notificationHref } from '@/components/app-shell/notification-link'
import { NotificationPanel } from '@/components/app-shell/notification-panel'
import { pageHelpFor } from '@/components/app-shell/page-help-content'
import { PageHelpDialog } from '@/components/app-shell/page-help'
import { departmentName, isManager, roleLabel } from '@/components/navigation/nav-config'
import { DecisionDialog } from '@/components/design-system/decision-dialog'
import { Menu, type MenuItem } from '@/components/design-system/menu'
import { Button } from '@/components/ui/button'
import { PasswordForm } from '@/features/account/password-form'
import { useLogout } from '@/features/account/use-logout'
import { NewTaskButton } from '@/features/tasks/components/task-compose'
import { apiFetch } from '@/lib/api-client'
import { setPageTheme, usePageTheme } from '@/lib/theme'
import { invalidateFor, invalidateForNotifications, newNotifications } from '@/lib/query-invalidation'
import { notificationKeys } from '@/features/notifications/queries/notification-keys'
import type { NotificationItem, NotificationResponse } from '@/features/notifications/types'
import { cn } from '@/lib/utils'

// -mx-3 + px-3: the hover surface bleeds 12 px, the label stays on the sheet's one left edge (title, divider).
const sheetRowClass = '-mx-3 flex min-h-12 items-center rounded-control px-3 text-left text-body text-ink hover:bg-surface-hover'

function getNotifications(userId: string): Promise<NotificationResponse> {
  return apiFetch<NotificationResponse>(`/api/notifications?assistantId=${encodeURIComponent(userId)}`)
}

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words
  return letters.map((word) => word[0]).join('').toLocaleUpperCase('tr')
}

export function PortalToolbar() {
  const { user, department } = usePortalContext()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const queryClient = useQueryClient()
  const theme = usePageTheme()
  const logout = useLogout()
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const phoneTrigger = useRef<HTMLButtonElement>(null)
  const desktopTrigger = useRef<HTMLButtonElement>(null)
  const help = pageHelpFor(pathname, user.role)

  const notifications = useQuery({
    queryKey: notificationKeys.user(user.id),
    queryFn: () => getNotifications(user.id),
    // Lists stay fresh for minutes, but the bell must not: one poll for the whole portal, plus a check when the tab regains focus.
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  })

  // A new notification (newest id changed) means someone changed something that concerns this person: refresh those lists now.
  const newestSeen = useRef<string | null | undefined>(undefined)
  useEffect(() => {
    const items = notifications.data?.notifications
    if (!items) return
    const arrived = newNotifications(newestSeen.current, items)
    newestSeen.current = items[0]?.id ?? newestSeen.current ?? null
    if (arrived.length) void invalidateForNotifications(queryClient, arrived, department)
  }, [notifications.data, queryClient, department])

  const markRead = useMutation({
    mutationFn: (notificationId?: string) =>
      apiFetch('/api/notifications', { method: 'PUT', json: notificationId ? { notificationId } : { markAllRead: true, assistantId: user.id } }),
    onSuccess: () => invalidateFor(queryClient, 'notificationsRead', department),
    onError: () => toast.error('Bildirim güncellenemedi'),
  })

  const unreadCount = notifications.data?.unreadCount || 0

  // The row's own link opens the record; this reads it and puts the list away.
  function pressNotification(item: NotificationItem) {
    if (!item.isRead) markRead.mutate(item.id)
    setNotificationsOpen(false)
  }

  const accountHref = portalHref('/account', user, department)
  // The one list: the desktop menu and the phone sheet both draw it (spec P1).
  // The dean's department switch lives here on desktop (ADR-0016 madde 4); the phone bar keeps its two links too.
  const otherDepartment = department === 'GMIM' ? 'DUIM' : 'GMIM'
  const accountItems: MenuItem[] = [
    ...(user.role === 'dekan' ? [{ label: `${departmentName(otherDepartment)} bölümüne geç`, href: departmentHref(pathname, search, otherDepartment) }, 'separator' as const] : []),
    { label: 'Hesap', href: accountHref },
    'separator',
    { label: 'Şifre değiştir', onSelect: () => setPasswordOpen(true) },
    { label: theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç', onSelect: () => setPageTheme(theme === 'dark' ? 'light' : 'dark') },
    ...(help ? [{ label: 'Bu sayfada yardım', onSelect: () => setHelpOpen(true) }] : []),
    'separator',
    { label: 'Çıkış yap', onSelect: () => void logout() },
  ]
  // Dialogs opened from the menu or the sheet give focus back to whichever trigger is on screen (the other is display:none).
  const visibleTrigger = () => [phoneTrigger.current, desktopTrigger.current].find((el) => el && el.offsetParent !== null) ?? phoneTrigger.current ?? desktopTrigger.current

  return (
    <>
      <DepartmentPart />

      {/* Desktop sidebar head, Linear's row: the account on the left, the bell and the pencil on the right. */}
      <Menu
        align="start"
        trigger={
          <button
            ref={desktopTrigger}
            type="button"
            aria-label={`Hesap menüsü: ${user.name}`}
            className="pressable mr-auto hidden min-h-11 min-w-0 items-center gap-2 rounded-control px-1.5 text-list-title hover:bg-surface-hover lg:flex lg:not-any-pointer-coarse:min-h-8"
          >
            <Avatar name={user.name} />
            <span data-part="account-name" className="min-w-0 truncate">{user.name}</span>
            {/* Only the dean views more than one department, so only his head says which one is on screen. */}
            {user.role === 'dekan' && <span className="shrink-0 text-meta">{departmentName(department)}</span>}
            <ChevronDown aria-hidden="true" strokeWidth={1.75} className="size-3.5 shrink-0 text-ink-muted" />
          </button>
        }
        items={accountItems}
      />

      <NotificationPanel
        open={notificationsOpen}
        onOpenChange={setNotificationsOpen}
        trigger={
          <Button type="button" variant="ghost" size="icon" className="relative text-ink-muted" aria-label={unreadCount > 0 ? `Bildirimler, ${unreadCount} okunmamış` : 'Bildirimler'}>
            <Bell aria-hidden="true" strokeWidth={1.75} className="size-5 lg:size-[18px]" />
            {unreadCount > 0 && <span data-part="unread-dot" aria-hidden="true" className="absolute right-3 top-2.5 size-2 rounded-full bg-ink ring-2 ring-surface lg:right-1.5 lg:top-1.5 lg:size-1.5" />}
          </Button>
        }
        state={notifications.isError ? { kind: 'error', retry: () => void notifications.refetch() } : notifications.data ? { kind: 'ready', items: notifications.data.notifications } : { kind: 'loading' }}
        hrefFor={(item) => { const href = notificationHref(item, user.role); return href ? portalHref(href, user, department) : null }}
        onPress={pressNotification}
        unreadCount={unreadCount}
        onMarkAllRead={() => markRead.mutate(undefined)}
        markingAll={markRead.isPending}
      />

      <NewTaskButton />

      <button
        ref={phoneTrigger}
        type="button"
        aria-label={`Hesabım: ${user.name}`}
        aria-haspopup="dialog"
        onClick={() => setSheetOpen(true)}
        className="pressable flex size-11 items-center justify-center rounded-control hover:bg-surface-hover lg:hidden"
      >
        <Avatar name={user.name} />
      </button>


      {/* Phone: the same list as the desktop menu, as a bottom sheet with a Kapat in the header. */}
      <DecisionDialog open={sheetOpen} onOpenChange={setSheetOpen} title={user.name} description={roleLabel(user.role)} returnFocus={visibleTrigger}>
        <div className="flex flex-col">
          {accountItems.map((item, index) => {
            if (item === 'separator') return <div key={`separator-${index}`} role="separator" className="my-1 h-px bg-hairline" />
            if ('href' in item) {
              return <Link key={item.label} data-part="account-row" href={item.href} onClick={() => setSheetOpen(false)} className={sheetRowClass}>{item.label}</Link>
            }
            return <button key={item.label} type="button" data-part="account-row" onClick={() => { setSheetOpen(false); item.onSelect() }} className={sheetRowClass}>{item.label}</button>
          })}
        </div>
      </DecisionDialog>

      <DecisionDialog open={passwordOpen} onOpenChange={setPasswordOpen} title="Şifre değiştir" description="Mevcut şifrenizi doğrulayarak yeni şifrenizi belirleyin." returnFocus={visibleTrigger}>
        <PasswordForm idPrefix="portal" onDone={() => setPasswordOpen(false)} />
      </DecisionDialog>

      {help && <PageHelpDialog help={help} manager={isManager(user)} open={helpOpen} onOpenChange={setHelpOpen} returnFocus={visibleTrigger} />}
    </>
  )
}

function Avatar({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-control border border-hairline bg-surface-sunken text-label text-ink lg:size-7">
      {initials(name)}
    </span>
  )
}

// Left of the phone bar: the department's short name. The dean sees both and switches without leaving the page.
function DepartmentPart() {
  const { user, department } = usePortalContext()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  if (user.role !== 'dekan') {
    return <span data-part="department" className="min-w-0 flex-1 truncate text-list-title lg:hidden">{departmentName(department)}</span>
  }
  return (
    <div className="min-w-0 flex-1 lg:hidden">
      <nav aria-label="Görüntülenen bölüm" className="-ml-3 flex w-fit gap-1">
        {(['GMIM', 'DUIM'] as const).map((choice) => (
          <Link
            key={choice}
            href={departmentHref(pathname, search, choice)}
            aria-current={choice === department ? 'true' : undefined}
            className={cn(
              'pressable flex min-h-[var(--control-h)] items-center rounded-control px-3 text-list-title',
              choice === department ? 'bg-surface-hover text-ink' : 'text-ink-muted hover:bg-surface-hover',
            )}
          >
            {departmentName(choice)}
          </Link>
        ))}
      </nav>
    </div>
  )
}
