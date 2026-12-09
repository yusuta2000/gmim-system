'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, Check, ChevronDown } from 'lucide-react'
import { usePathname, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { departmentHref, portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { notificationHref } from '@/components/app-shell/notification-link'
import { NOTIFICATIONS_FOCUS, NotificationPanel } from '@/components/app-shell/notification-panel'
import { pageHelpFor } from '@/components/app-shell/page-help-content'
import { useRecordLink } from '@/components/entity/record-navigation-context'
import { PageHelpDialog } from '@/components/app-shell/page-help'
import { departmentName, isManager, roleLabel } from '@/components/navigation/nav-config'
import { shownRole } from '@/lib/authorization/roles'
import { DecisionDialog } from '@/components/design-system/decision-dialog'
import { Menu, type MenuItem } from '@/components/design-system/menu'
import { Button } from '@/components/ui/button'
import { PasswordForm } from '@/features/account/password-form'
import { useLogout } from '@/features/account/use-logout'
import { NewTaskButton } from '@/features/tasks/components/task-compose'
import { apiFetch } from '@/lib/api-client'
import { setThemeChoice, THEME_CHOICES, toThemeChoice, useThemeChoice } from '@/lib/theme'
import { FUN_CHOICES, setFunChoice, toFunChoice, useFunChoice } from '@/features/fun-mode/fun-mode'
import { invalidateFor, invalidateForNotifications, newNotifications } from '@/lib/query-invalidation'
import { notificationKeys } from '@/features/notifications/queries/notification-keys'
import type { NotificationItem, NotificationResponse } from '@/features/notifications/types'

// -mx-3 + px-3: the hover surface bleeds 12 px, the label stays on the sheet's one left edge (title, divider).
const ACCOUNT_FOCUS = 'account-menu'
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
  const themeChoice = useThemeChoice()
  const funChoice = useFunChoice()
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

  // Hesap is a screen of its own reached by a command: it names the way back, and focus returns to the account menu.
  const account = useRecordLink()(portalHref('/account', user, department), ACCOUNT_FOCUS)
  // The one list: the desktop menu and the phone sheet both draw it (spec P1).
  // The dean's department switch lives here on desktop (ADR-0016 madde 4); the phone bar keeps its two links too.
  const otherDepartment = department === 'GMIM' ? 'DUIM' : 'GMIM'
  const accountItems: MenuItem[] = [
    ...(user.role === 'dekan' ? [{ label: `${departmentName(otherDepartment)} bölümüne geç`, href: departmentHref(pathname, search, otherDepartment) }, 'separator' as const] : []),
    { label: 'Hesap', href: account.href, onClick: account.onClick },
    'separator',
    { label: 'Şifre değiştir', onSelect: () => setPasswordOpen(true) },
    { label: 'Tema', choices: THEME_CHOICES, value: themeChoice, onChange: (value) => setThemeChoice(toThemeChoice(value)) },
    { label: 'Eğlence modu', choices: FUN_CHOICES, value: funChoice, onChange: (value) => setFunChoice(toFunChoice(value)) },
    ...(help ? [{ label: 'Bu sayfada yardım', onSelect: () => setHelpOpen(true) }] : []),
    'separator',
    { label: 'Çıkış yap', onSelect: () => void logout() },
  ]
  // Dialogs opened from the menu or the sheet give focus back to whichever trigger is on screen (the other is display:none).
  const visibleTrigger = () => [phoneTrigger.current, desktopTrigger.current].find((el) => el && el.offsetParent !== null) ?? phoneTrigger.current ?? desktopTrigger.current

  return (
    <>
      {/* Phone bar (ADR-0013 madde 4), the desktop head's order: the account first, the page title between (PageHeader
          places it there), the bell and the pencil last. No department name; the dean switches from the account sheet. */}
      <button
        ref={phoneTrigger}
        type="button"
        aria-label={`Hesabım: ${user.name}`}
        data-record-focus={ACCOUNT_FOCUS}
        aria-haspopup="dialog"
        onClick={() => setSheetOpen(true)}
        className="pressable flex size-11 items-center justify-center rounded-control hover:bg-surface-hover lg:hidden"
      >
        <Avatar name={user.name} />
      </button>
      <span aria-hidden="true" className="min-w-0 flex-1 lg:hidden" />

      {/* Desktop sidebar head, Linear's row: the account on the left, the bell and the pencil on the right. */}
      <Menu
        align="start"
        trigger={
          <button
            ref={desktopTrigger}
            type="button"
            aria-label={`Hesap menüsü: ${user.name}`}
            data-record-focus={ACCOUNT_FOCUS}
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
          <Button type="button" variant="ghost" size="icon" data-record-focus={NOTIFICATIONS_FOCUS} className="relative text-ink-muted" aria-label={unreadCount > 0 ? `Bildirimler, ${unreadCount} okunmamış` : 'Bildirimler'}>
            <Bell aria-hidden="true" strokeWidth={1.75} className="size-5 lg:size-[18px]" />
            {unreadCount > 0 && <span data-part="unread-dot" aria-hidden="true" className="absolute right-3 top-2.5 size-2 rounded-full bg-ink ring-2 ring-surface lg:right-1.5 lg:top-1.5 lg:size-1.5" />}
          </Button>
        }
        state={notifications.isError ? { kind: 'error', retry: () => void notifications.refetch() } : notifications.data ? { kind: 'ready', items: notifications.data.notifications } : { kind: 'loading' }}
        hrefFor={(item) => {
          const href = notificationHref(item, user.role)
          return href ? portalHref(href, user, item.type === 'task_pending' ? item.taskDepartment ?? department : department) : null
        }}
        onPress={pressNotification}
        unreadCount={unreadCount}
        onMarkAllRead={() => markRead.mutate(undefined)}
        markingAll={markRead.isPending}
      />

      <NewTaskButton />



      {/* Phone: the same list as the desktop menu, as a bottom sheet with a Kapat in the header. */}
      <DecisionDialog open={sheetOpen} onOpenChange={setSheetOpen} title={user.name} description={roleLabel(shownRole(user.role, user.id))} returnFocus={visibleTrigger}>
        <div className="flex flex-col">
          {accountItems.map((item, index) => {
            if (item === 'separator') return <div key={`separator-${index}`} role="separator" className="my-1 h-px bg-hairline" />
            // The same three rows as the desktop menu: each a toggle, the chosen one checked.
            if ('choices' in item) {
              return (
                <div key={item.label} role="group" aria-labelledby={`sheet-choices-${index}`}>
                  <p id={`sheet-choices-${index}`} className="pt-2 pb-1 text-meta text-ink-muted">{item.label}</p>
                  {item.choices.map((choice) => (
                    <button key={choice.key} type="button" aria-pressed={item.value === choice.key} onClick={() => item.onChange(choice.key)} className={`${sheetRowClass} w-full justify-between`}>
                      {choice.label}
                      {item.value === choice.key && <Check aria-hidden="true" strokeWidth={1.75} className="size-4" />}
                    </button>
                  ))}
                </div>
              )
            }
            if ('href' in item) {
              return <Link key={item.label} data-part="account-row" href={item.href} onClick={(event) => { item.onClick?.(event); setSheetOpen(false) }} className={sheetRowClass}>{item.label}</Link>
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
