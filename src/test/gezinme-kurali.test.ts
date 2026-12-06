import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

// ADR-0029 madde 8: screens never navigate to a record or another screen by themselves; every such link goes through
// the navigation part (gezinme parçası). Runbook: docs/runbooks/gezinme-yuruyusu.md.
//
// A "plain navigation" is, in screen code:
// - a call to router.push / router.replace, location.assign / location.replace / location.href =, redirect();
// - an `href` (or `*Href`, not a return prop) whose value builds an address: a call to `*href(…)` or a literal path.
// Return props (backHref, closeHref, returnFocusHref) and addresses passed in a variable are not seen here;
// the navigation walk measures them (criteria 2, 3, 7).
//
// Every plain navigation is either SERBEST (allowed for good: same-screen selection and filters, sign-in, role
// guards, downloads, legacy redirects) or IZIN (today's violations, each with its transition and ticket).
// IZIN only shrinks: fix a transition, remove its line. A new plain navigation fails the test.

type Entry = { yer: string; neden: string }
type Ihlal = { yer: string; gecis: string; bilet: string }

const SRC = join(process.cwd(), 'src')

// The navigation part itself, design-system primitives (they render the href their caller gives) and the shell menu (G1).
const GEZINME_PARCASI = [
  'src/lib/record-links.ts',
  'src/components/entity/record-navigation-context.tsx',
  'src/components/entity/entity-link.tsx',
  'src/components/entity/peek-address.ts',
  'src/components/entity/queue-address.ts',
  'src/components/entity/record-navigation.tsx',
  'src/components/entity/peek-host.tsx',
  'src/components/app-shell/previous-path.ts',
]
const KAPSAM_DISI_KLASOR = /^src\/(app\/api|app\/parcalar|test|components\/design-system|components\/navigation)\//

const SERBEST: Entry[] = [
  // Sign-in, sign-out and guards (G41): not a transition between screens.
  { yer: "src/app/(portal)/layout.tsx › redirect(loginHref((await headers()).get('x-portal-path')))", neden: 'oturum yok: girişe' },
  { yer: "src/app/(portal)/management/layout.tsx › redirect('/tasks')", neden: 'rol koruması' },
  { yer: "src/app/(portal)/more/page.tsx › redirect('/dashboard')", neden: 'rol koruması' },
  { yer: "src/app/(portal)/people/[id]/page.tsx › redirect('/')", neden: 'oturum yok: girişe' },
  { yer: "src/app/(portal)/people/page.tsx › redirect('/tasks')", neden: 'rol koruması' },
  { yer: 'src/app/not-found.tsx › href="/dashboard"', neden: 'bulunamayan sayfa: ana sayfa' },
  { yer: "src/app/page.tsx › redirect(next ?? '/dashboard')", neden: 'giriş sonrası istenen sayfa (G41)' },
  { yer: "src/app/portal-client.tsx › router.push(nextPath ?? '/dashboard')", neden: 'giriş sonrası istenen sayfa (G41)' },
  { yer: "src/features/account/use-logout.ts › router.replace('/')", neden: 'çıkış' },
  { yer: 'src/lib/api-client.ts › location.assign(loginHref(`${location.pathname}${location.search}${location.hash}`))', neden: 'oturum düştü: girişe' },
  { yer: 'src/proxy.ts › redirect(new URL(loginHref(path), request.url))', neden: 'oturum yok: girişe' },
  // Legacy addresses (G40, ADR-0029 Migration impact): the pure address functions redirect them.
  { yer: "src/app/(portal)/people/page.tsx › redirect(personnelRecordHref(peek.id, user.role === 'dekan' ? department ?? user.department : undefined))", neden: 'eski ?peek=person: adresi (G40)' },
  { yer: 'src/proxy.ts › redirect(new URL(person, request.url))', neden: 'eski kişi adresi (G40)' },
  // Same screen: selection, filter, department (ADR-0029 madde 8 dışı).
  { yer: 'src/components/app-shell/portal-context.tsx › router.replace(departmentHref(pathname, searchParams.toString(), nextDepartment))', neden: 'Dekan bölüm değiştirir, ekran aynı (G3)' },
  { yer: 'src/components/app-shell/portal-toolbar.tsx › href: departmentHref(pathname, search, otherDepartment)', neden: 'Dekan bölüm değiştirir, ekran aynı (G3)' },
  { yer: 'src/features/approvals/components/approvals-screen.tsx › router.replace(to, { scroll: false })', neden: 'Onaylar seçimi, oturum yoksa (G13)' },
  { yer: 'src/features/approvals/components/approvals-screen.tsx › router.replace(to, { scroll: false })', neden: 'Onaylar: bulunamayan seçim ilk bildirime iner' },
  { yer: 'src/features/approvals/components/approvals-screen.tsx › router.replace(to, { scroll: false })', neden: 'Onaylar: eski ?peek=task: seçime çevrilir' },
  { yer: 'src/features/approvals/components/approvals-screen.tsx › router.push(listHref, { scroll: false })', neden: 'Onaylar telefonda seçimi kapatır, oturum yoksa (G17)' },
  { yer: 'src/features/calendar/components/calendar-screen.tsx › router.replace(`/calendar?${next.toString()}`)', neden: '"Kimin takvimi" süzgeci (G30)' },
  { yer: 'src/features/people/components/people-screen.tsx › router.replace(to, { scroll: false })', neden: 'Personel seçimi, oturum yoksa (G33)' },
  { yer: 'src/features/tasks/components/period-tasks.tsx › router.replace(to, { scroll: false })', neden: 'dönem görevleri görünüm seçimi, oturum yoksa' },
  { yer: 'src/features/tasks/components/tasks-screen.tsx › router.replace(href)', neden: 'Görevler arama ve süzgeç, oturum yoksa' },
  { yer: 'src/features/tasks/components/task-record-page.tsx › router.replace(href)', neden: 'eski sınav bildirimi adresi aynı göreve düzelir' },
  { yer: 'src/features/tasks/components/tasks-screen.tsx › href={taskHref(task.id)}', neden: 'TaskRow adresi useRecordLink ile açar (G18)' },
  // Downloads.
  { yer: 'src/features/points/components/points-screen.tsx › href: `/api/export-excel?type=ranking&department=${department}`', neden: 'Excel indirme' },
]

// Today's violations (E3.5 audit, e3-5-gezinme 46d0d56). Ticket 09 ends with this list empty.
const IZIN: Ihlal[] = [
  { yer: 'src/components/app-shell/notification-panel.tsx › href={hrefFor(item)}', gecis: 'G4', bilet: '02' },
  { yer: 'src/features/calendar/components/calendar-month.tsx › href: href(kind, id)', gecis: 'G26', bilet: '02' },
  { yer: 'src/components/entity/entity-records.tsx › href: peekHref(pathname, search, null)', gecis: '— bulunamadı dönüşü (madde 6)', bilet: '02' },
  { yer: "src/components/entity/entity-records.tsx › href: portalHref('/points', portal.user, portal.department)", gecis: '— bulunamadı dönüşü (madde 6)', bilet: '02' },
  { yer: "src/features/account/account-screen.tsx › href={from ?? portalHref('/dashboard', user, department)}", gecis: 'G2', bilet: '07' },
  { yer: "src/features/dashboard/components/inbox-manager.tsx › href={peekHref(pathname, search, { kind: 'exam', id: focus.id })}", gecis: 'G6', bilet: '07' },
  { yer: "src/features/dashboard/components/inbox-manager.tsx › router.push(portalHref(`/calendar?domain=exams&view=agenda&date=${day}`, user, department))", gecis: 'G7', bilet: '07' },
  { yer: 'src/features/dashboard/components/inbox-manager.tsx › router.push(approvalsHref)', gecis: 'G9', bilet: '07' },
  { yer: "src/features/dashboard/components/inbox-manager.tsx › moreHref={portalHref('/calendar?domain=exams', user, department)}", gecis: 'G12', bilet: '07' },
  { yer: "src/features/dashboard/components/inbox-user.tsx › moreHref={portalHref('/tasks?status=assigned', user, department)}", gecis: 'G12', bilet: '07' },
  { yer: "src/features/tasks/components/task-record.tsx › router.push(taskRejectHref(task.id, user.role === 'dekan' ? department : undefined))", gecis: 'G22', bilet: '07' },
  { yer: 'src/features/tasks/components/task-reject-page.tsx › router.replace(recordLink)', gecis: 'G22', bilet: '07' },
  { yer: 'src/features/tasks/components/task-reject-page.tsx › router.replace(recordLink)', gecis: 'G22', bilet: '07' },
  { yer: 'src/features/tasks/components/task-reject-page.tsx › router.replace(recordLink)', gecis: 'G22', bilet: '07' },
  { yer: 'src/features/people/components/person-actions.tsx › href: calendarHref(person)', gecis: 'G36', bilet: '07' },
  { yer: 'src/features/people/components/person-actions.tsx › router.push(item.href)', gecis: 'G36b', bilet: '07' },
  { yer: 'src/features/tasks/components/task-record-page.tsx › router.push(listHref, { scroll: false })', gecis: 'G23', bilet: '08' },
  { yer: 'src/features/calendar/components/exam-record.tsx › router.push(listHref, { scroll: false })', gecis: 'G31', bilet: '08' },
  { yer: 'src/components/entity/entity-records.tsx › router.replace(peekHref(pathname, search, null), { scroll: false })', gecis: 'G31', bilet: '08' },
  { yer: "src/features/announcements/components/announcements-screen.tsx › href={recordHref('announcement', focus.id, linkDepartment)}", gecis: 'G37', bilet: '08' },
  { yer: "src/features/announcements/components/announcements-screen.tsx › href={recordHref('announcement', announcement.id, linkDepartment)}", gecis: 'G37', bilet: '08' },
  { yer: "src/features/announcements/components/announcement-record.tsx › router.push(portalHref('/announcements', user, shown))", gecis: 'G38', bilet: '08' },
]
const TAVAN = 22

const CALL = /router\.(push|replace)\(|location\.(assign|replace)\(|location\.href\s*=|\bredirect\(/g
const PROP = /\b(href|(?!back|close|returnFocus)[a-z]\w*Href)(=\{|=["']|:\s)/g
const BUILDS_ADDRESS = /[hH]ref\w*\(|^['"`]\/|^\(?\s*['"`]\//

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return files(path)
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : []
  })
}

// The balanced expression starting at `from` on one line: up to the bracket that closes the first one opened,
// or (with none opened) up to a closing quote, a comma, a closing bracket or the line end.
function expression(line: string, from: number): string {
  let depth = 0
  let quote = ''
  for (let i = from; i < line.length; i++) {
    const c = line[i]
    if (quote) {
      if (c !== quote || line[i - 1] === '\\') continue
      quote = ''
      if (depth === 0) return line.slice(from, i + 1).trim()
      continue
    }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue }
    if ('([{'.includes(c)) depth++
    else if (')]}'.includes(c)) { if (depth === 0) return line.slice(from, i).trim(); depth--; if (depth === 0) return line.slice(from, i + 1).trim() }
    else if (c === ',' && depth === 0) return line.slice(from, i).trim()
  }
  return line.slice(from).trim()
}

function propValue(found: string): string {
  const value = found.replace(/^[\w]+(=|:)\s*/, '')
  return value.startsWith('{') ? value.slice(1, -1).trim() : value
}

function plainNavigations(path: string, source: string): string[] {
  return source.split('\n').flatMap((line) => {
    const calls = [...line.matchAll(CALL)].map((m) => expression(line, m.index))
    const props = [...line.matchAll(PROP)].map((m) => expression(line, m.index)).filter((found) => BUILDS_ADDRESS.test(propValue(found)))
    return [...calls, ...props].map((found) => `${path} › ${found}`)
  })
}

function screenNavigations(): string[] {
  return files(SRC)
    .map((path) => relative(process.cwd(), path))
    .filter((path) => !KAPSAM_DISI_KLASOR.test(path) && !GEZINME_PARCASI.includes(path))
    .flatMap((path) => plainNavigations(path, readFileSync(path, 'utf8')))
    .sort()
}

function without(found: string[], known: string[]): string[] {
  const left = [...known]
  return found.filter((item) => {
    const i = left.indexOf(item)
    if (i === -1) return true
    left.splice(i, 1)
    return false
  })
}

describe('gezinme kuralı (ADR-0029 madde 8)', () => {
  const found = screenNavigations()
  const known = [...SERBEST.map((entry) => entry.yer), ...IZIN.map((entry) => entry.yer)]

  it('no screen navigates to a record or another screen by itself', () => {
    // Route the link through the navigation part; a same-screen selection or filter goes to SERBEST with its reason.
    expect(without(found, known)).toEqual([])
  })

  it('every allowed line still exists (a fixed transition leaves IZIN)', () => {
    expect(without(known, found)).toEqual([])
  })

  it('IZIN only shrinks', () => {
    expect(IZIN.length).toBeLessThanOrEqual(TAVAN)
    expect(IZIN.filter((entry) => !/^G\d+b?|^—/.test(entry.gecis) || !/^0[2-8]$/.test(entry.bilet))).toEqual([])
  })

  it('sees a plain push and an address-building link, not a selection through the navigation part', () => {
    expect(plainNavigations('a.tsx', "onClick={() => router.push(portalHref('/calendar', user, d))}")).toEqual(["a.tsx › router.push(portalHref('/calendar', user, d))"])
    expect(plainNavigations('a.tsx', "{ label: 'Takvimini gör', href: calendarHref(person) }")).toEqual(['a.tsx › href: calendarHref(person)'])
    expect(plainNavigations('a.tsx', '<Link href="/dashboard">')).toEqual(['a.tsx › href="/dashboard"'])
    expect(plainNavigations('a.tsx', "moreHref={portalHref('/tasks', user, d)}")).toEqual(["a.tsx › moreHref={portalHref('/tasks', user, d)}"])
    expect(plainNavigations('a.tsx', '<Link {...link} href={target}>')).toEqual([])
    expect(plainNavigations('a.tsx', "backHref={portalHref('/points', user, d)}")).toEqual([])
    expect(plainNavigations('a.tsx', 'href: string')).toEqual([])
  })
})
