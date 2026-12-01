'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, Bell } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { departmentHref, portalHref, usePortalContext } from '@/components/app-shell/portal-context'
import { notificationHref } from '@/components/app-shell/notification-link'
import { pageHelpFor } from '@/components/app-shell/page-help-content'
import { PageHelpDialog } from '@/components/app-shell/page-help'
import { departmentName, isManager, roleLabel } from '@/components/navigation/nav-config'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ScrollArea } from '@/components/ui/scroll-area'
import { PasswordForm } from '@/features/account/password-form'
import { useLogout } from '@/features/account/use-logout'
import { apiFetch } from '@/lib/api-client'
import { setPageTheme, usePageTheme } from '@/lib/theme'
import { invalidateFor, invalidateForNotificationTypes, newNotificationTypes } from '@/lib/query-invalidation'
import { notificationKeys } from '@/features/notifications/queries/notification-keys'
import { cn } from '@/lib/utils'

type NotificationItem = {
  id: string
  title: string
  message: string
  type: string
  isRead: boolean
  relatedId: string | null
  createdAt: string
}

type NotificationResponse = { notifications: NotificationItem[]; unreadCount: number }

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
  const router = useRouter()
  const pathname = usePathname()
  const queryClient = useQueryClient()
  const theme = usePageTheme()
  const logout = useLogout()
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const help = pageHelpFor(pathname, user.role)

  const notifications = useQuery({
    queryKey: notificationKeys.user(user.id),
    queryFn: () => getNotifications(user.id),
    // Lists stay fresh for minutes, but the bell must not: one poll for the whole portal, plus a check when the tab regains focus.
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  })

  // A new notification (newest id changed) means someone changed something that concerns this person: refresh those lists now.
  const newestSeen = useRef<string | null>(null)
  useEffect(() => {
    const items = notifications.data?.notifications
    if (!items) return
    const types = newNotificationTypes(newestSeen.current, items)
    newestSeen.current = items[0]?.id ?? newestSeen.current
    if (types.length) void invalidateForNotificationTypes(queryClient, types, department)
  }, [notifications.data, queryClient, department])

  const markRead = useMutation({
    mutationFn: (notificationId?: string) =>
      apiFetch('/api/notifications', { method: 'PUT', json: notificationId ? { notificationId } : { markAllRead: true, assistantId: user.id } }),
    onSuccess: () => invalidateFor(queryClient, 'notificationsRead', department),
    onError: () => toast.error('Bildirim güncellenemedi'),
  })

  const unreadCount = notifications.data?.unreadCount || 0

  function openNotification(item: NotificationItem) {
    const href = notificationHref(item, user.role)
    if (!href) return
    if (!item.isRead) markRead.mutate(item.id)
    setNotificationsOpen(false)
    router.push(portalHref(href, user, department))
  }

  const accountHref = portalHref('/account', user, department)

  return (
    <>
      <DepartmentPart />

      <Dialog open={notificationsOpen} onOpenChange={setNotificationsOpen}>
        <DialogTrigger asChild>
          <Button type="button" variant="ghost" size="icon" className="relative text-ink-muted" aria-label={unreadCount > 0 ? `Bildirimler, ${unreadCount} okunmamış` : 'Bildirimler'}>
            <Bell aria-hidden="true" strokeWidth={1.75} className="size-5 lg:size-[18px]" />
            {unreadCount > 0 && <span data-part="unread-dot" aria-hidden="true" className="absolute right-3 top-2.5 size-2 rounded-full bg-ink ring-2 ring-surface lg:right-1.5 lg:top-1.5 lg:size-1.5" />}
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Bildirimler</DialogTitle>
            <DialogDescription>Görev ve yönetim işlemlerinizdeki son gelişmeler.</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[55dvh] pr-3">
            {notifications.isLoading && <p className="py-8 text-center text-sm text-text-secondary">Bildirimler yükleniyor…</p>}
            {notifications.isError && <p className="py-8 text-center text-sm text-destructive">Bildirimler alınamadı.</p>}
            {notifications.data?.notifications.length === 0 && <p className="py-8 text-center text-sm text-text-secondary">Yeni bildiriminiz yok.</p>}
            <div className="space-y-2">
              {notifications.data?.notifications.map((item) => {
                const href = notificationHref(item, user.role)
                return (
                <article key={item.id} className={`rounded-lg border ${item.isRead ? 'bg-surface' : 'bg-info-muted'}`}>
                  {href ? <button type="button" className="flex min-h-11 w-full items-start justify-between gap-3 rounded-lg p-3 text-left hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => openNotification(item)}>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-text-primary">{item.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-text-secondary">{item.message}</p>
                      <time className="mt-2 block text-xs text-text-secondary">{new Date(item.createdAt).toLocaleString('tr-TR')}</time>
                    </div>
                    <span className="mt-0.5 flex shrink-0 items-center gap-1 text-xs font-medium text-primary">Aç<ArrowRight aria-hidden="true" className="size-3.5" /></span>
                  </button> : <div className="p-3"><h3 className="text-sm font-semibold text-text-primary">{item.title}</h3><p className="mt-1 text-xs leading-relaxed text-text-secondary">{item.message}</p><div className="mt-2 flex items-center justify-between gap-3"><time className="text-xs text-text-secondary">{new Date(item.createdAt).toLocaleString('tr-TR')}</time>{!item.isRead ? <Button type="button" variant="ghost" size="sm" onClick={() => markRead.mutate(item.id)}>Okundu</Button> : null}</div></div>}
                </article>
              )})}
            </div>
          </ScrollArea>
          {unreadCount > 0 && (
            <Button type="button" variant="outline" onClick={() => markRead.mutate(undefined)} disabled={markRead.isPending}>
              Tümünü okundu işaretle
            </Button>
          )}
        </DialogContent>
      </Dialog>

      <Link
        href={accountHref}
        aria-label={`Hesabım: ${user.name}`}
        className="pressable flex size-11 items-center justify-center rounded-control hover:bg-surface-hover lg:hidden"
      >
        <Avatar name={user.name} />
      </Link>

      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          aria-label={`Hesap menüsü: ${user.name}`}
          className="pressable hidden min-h-8 items-center gap-2 rounded-control px-1.5 text-list-title hover:bg-surface-hover lg:flex"
        >
          <Avatar name={user.name} />
          <span className="whitespace-nowrap">{user.name} <span className="text-meta text-ink-muted">{roleLabel(user.role)}</span></span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-52 rounded-control border-hairline bg-surface p-1 shadow-float">
          <DropdownMenuItem asChild><Link href={accountHref}>Hesap</Link></DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setPasswordOpen(true)}>Şifre değiştir</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setPageTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
          </DropdownMenuItem>
          {help && <DropdownMenuItem onSelect={() => setHelpOpen(true)}>Bu sayfada yardım</DropdownMenuItem>}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => void logout()}>Çıkış yap</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={passwordOpen} onOpenChange={setPasswordOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Şifre değiştir</DialogTitle>
            <DialogDescription>Mevcut şifrenizi doğrulayarak yeni şifrenizi belirleyin.</DialogDescription>
          </DialogHeader>
          <PasswordForm idPrefix="portal" onDone={() => setPasswordOpen(false)} />
        </DialogContent>
      </Dialog>

      {help && <PageHelpDialog help={help} manager={isManager(user)} open={helpOpen} onOpenChange={setHelpOpen} />}
    </>
  )
}

function Avatar({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-control border border-hairline bg-surface-sunken text-meta font-semibold text-ink lg:size-7">
      {initials(name)}
    </span>
  )
}

// Left of the top bar: the department's short name. The dean sees both and switches without leaving the page.
function DepartmentPart() {
  const { user, department } = usePortalContext()
  const pathname = usePathname()
  const search = useSearchParams().toString()
  if (user.role !== 'dekan') {
    return <span data-part="department" className="min-w-0 flex-1 truncate text-list-title font-semibold">{departmentName(department)}</span>
  }
  return (
    <div className="min-w-0 flex-1">
      <nav aria-label="Görüntülenen bölüm" className="-ml-3 flex w-fit gap-1">
        {(['GMIM', 'DUIM'] as const).map((choice) => (
          <Link
            key={choice}
            href={departmentHref(pathname, search, choice)}
            aria-current={choice === department ? 'true' : undefined}
            className={cn(
              'pressable flex min-h-[var(--control-h)] items-center rounded-control px-3 text-list-title font-semibold',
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
