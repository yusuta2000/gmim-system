import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, extname, join, normalize, relative, resolve, sep } from 'node:path'

export const LOGBOOK_HEADINGS = [
  'Context',
  'Objectives',
  'Starting state',
  'Work completed',
  'Why these choices were made',
  'How it was implemented',
  'Verification and evidence',
  'Data, security, and environment impact',
  'Commits and deployments',
  'Decisions created or superseded',
  'Remaining work and explicit blockers',
  'Instructions for the next session',
  'Addenda',
] as const

const REQUIRED_FILES = [
  'README.md',
  'AGENTS.md',
  'SISTEM_DOKUMANTASYONU.md',
  'docs/INDEX.md',
  'docs/status/CURRENT.md',
  'docs/architecture/README.md',
  'docs/logbook/TEMPLATE.md',
  'docs/decisions/TEMPLATE.md',
  'docs/decisions/ADR-0001-project-memory-system.md',
  'docs/runbooks/TEMPLATE.md',
  'docs/runbooks/staging-e2e.md',
] as const

const INDEX_REGISTRATIONS = [
  'status/CURRENT.md',
  'architecture/README.md',
  'runbooks/staging-e2e.md',
  'decisions/ADR-0001-project-memory-system.md',
  'logbook/2026/2026-07-12-portal-program-closeout-and-staging.md',
  'logbook/2026/2026-07-12-repository-documentation-cleanup.md',
] as const

const TEXT_EXTENSIONS = new Set(['', '.cjs', '.css', '.env', '.html', '.js', '.json', '.md', '.mjs', '.ts', '.tsx', '.txt', '.yaml', '.yml'])

export type ProjectDocsValidationOptions = {
  trackedFiles?: string[]
  isIgnored?: (path: string) => boolean
}

function toPosix(path: string) {
  return path.split(sep).join('/')
}

function trackedFilesFromGit(root: string) {
  return execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' })
    .split('\0')
    .filter(Boolean)
    .map(toPosix)
}

function ignoredByGit(root: string, path: string) {
  try {
    execFileSync('git', ['check-ignore', '-q', '--', path], { cwd: root, stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

function read(root: string, path: string) {
  return readFileSync(join(root, path), 'utf8')
}

function validateMarkdownLinks(root: string, trackedFiles: string[], errors: string[]) {
  const markdownFiles = trackedFiles.filter((path) => {
    if (!path.endsWith('.md')) return false
    if (!path.startsWith('docs/archive/')) return true
    return path.endsWith('/ARCHIVE.md')
  })

  for (const path of markdownFiles) {
    const source = read(root, path)
    const links = source.matchAll(/\[[^\]]*]\(([^)]+)\)/g)
    for (const match of links) {
      const rawTarget = match[1].trim().replace(/^<|>$/g, '')
      if (!rawTarget || rawTarget.startsWith('#') || /^(?:https?:|mailto:)/i.test(rawTarget)) continue
      const withoutTitle = rawTarget.split(/\s+["']/)[0]
      const target = decodeURIComponent(withoutTitle.split('#')[0])
      const resolved = resolve(root, dirname(path), target)
      const relativeTarget = relative(root, resolved)
      if (relativeTarget.startsWith('..') || !existsSync(resolved)) {
        errors.push(`markdown_link_broken: ${path} -> ${target}`)
      }
    }
  }
}

function validateTrackedSecrets(root: string, trackedFiles: string[], errors: string[]) {
  for (const path of trackedFiles) {
    if (!TEXT_EXTENSIONS.has(extname(path).toLowerCase()) || !existsSync(join(root, path))) continue
    const source = read(root, path)

    if (path !== '.env.example' && /postgres(?:ql)?:\/\/[^\s"'<>]+@[^\s"'<>]+/i.test(source)) {
      errors.push(`database_url_literal: ${path}`)
    }
    if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\s*\/\s*[^\s|"']+/i.test(source)) {
      errors.push(`email_password_row: ${path}`)
    }
  }

  const systemDoc = read(root, 'SISTEM_DOKUMANTASYONU.md')
  if (systemDoc.includes('Giriş Bilgileri')) {
    errors.push('credential_table_label: SISTEM_DOKUMANTASYONU.md')
  }
}

// ADR-0032: etki taraması. Bu kesimden sonra yazılan karar kayıtları ve spec'ler denetlenir; eskiler muaf.
export const IMPACT_ROWS = ['Ekran tipleri', 'Kalıplar', 'Ortak parçalar', 'Değişen kararlar', 'DESIGN.md'] as const
const IMPACT_FIRST_ADR = 32
const IMPACT_SPECS_AFTER = '2026-12-06'

function impactSection(source: string) {
  const match = source.match(/^## Etki[ \t]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m)
  return match ? match[1] : null
}

function impactRow(section: string, label: string) {
  for (const line of section.split('\n')) {
    const cells = line.split('|').map((cell) => cell.trim())
    if (cells.length >= 4 && cells[1] === label) return cells.slice(2, -1).join(' | ')
  }
  return null
}

function validateImpactScan(root: string, trackedFiles: string[], errors: string[]) {
  const documents = trackedFiles.filter((path) => {
    const adr = path.match(/^docs\/decisions\/ADR-(\d{4})-.*\.md$/)
    if (adr) return Number(adr[1]) >= IMPACT_FIRST_ADR
    const spec = path.match(/^docs\/specs\/(\d{4}-\d{2}-\d{2})-.*\.md$/)
    return spec ? spec[1] > IMPACT_SPECS_AFTER : false
  })

  for (const path of documents) {
    if (!existsSync(join(root, path))) continue
    const section = impactSection(read(root, path))
    if (section === null) {
      errors.push(`impact_section_missing: ${path}`)
      continue
    }
    for (const label of IMPACT_ROWS) {
      if (impactRow(section, label) === null) errors.push(`impact_row_missing: ${path} -> ${label}`)
    }

    // Karşı işaret ve DESIGN.md anılması yalnız karar kaydında aranır; spec'in değiştirdiği karar, spec'in yazdığı karar kaydıyla işaretlenir.
    const self = path.match(/^docs\/decisions\/(ADR-\d{4})-/)?.[1]
    if (!self) continue
    const changed = new Set(impactRow(section, 'Değişen kararlar')?.match(/ADR-\d{4}/g) ?? [])
    changed.delete(self)
    for (const other of changed) {
      const otherPath = trackedFiles.find((file) => file.startsWith(`docs/decisions/${other}-`))
      const status = otherPath && existsSync(join(root, otherPath))
        ? read(root, otherPath).match(/^\*\*Status:\*\*.*$/m)?.[0] ?? ''
        : ''
      if (!status.includes(self)) errors.push(`impact_counter_mark_missing: ${path} -> ${other}`)
    }

    const designRow = impactRow(section, 'DESIGN.md') ?? ''
    const changesDesign = designRow !== '' && !/^(?:yok|—|-)/i.test(designRow)
    const design = existsSync(join(root, 'DESIGN.md')) ? read(root, 'DESIGN.md') : ''
    if (changesDesign && !design.includes(self)) errors.push(`impact_design_md_mention_missing: ${path}`)
  }
}

// ADR-0051: her karar maddesi nedenini taşır ve elenen seçenekler yazılır. ADR-0050 ve sonrası; öncekiler muaf.
const REASON_FIRST_ADR = 50

function sectionOf(source: string, heading: string) {
  const match = source.match(new RegExp(`^## ${heading}[ \\t]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm'))
  return match ? match[1] : null
}

function validateDecisionReasons(root: string, trackedFiles: string[], errors: string[]) {
  for (const path of trackedFiles) {
    const adr = path.match(/^docs\/decisions\/ADR-(\d{4})-.*\.md$/)
    if (!adr || Number(adr[1]) < REASON_FIRST_ADR || !existsSync(join(root, path))) continue
    const source = read(root, path)
    if (!(sectionOf(source, 'Alternatives considered') ?? '').trim()) errors.push(`decision_alternatives_missing: ${path}`)
    const decision = sectionOf(source, 'Decision(?: \\(öneri\\))?') ?? ''
    const items = decision.split(/^(?=\d+\. )/m).filter((item) => /^\d+\. /.test(item))
    if (items.length === 0 && !decision.includes('Neden')) errors.push(`decision_reason_missing: ${path} -> karar`)
    for (const item of items) {
      if (!item.includes('Neden')) errors.push(`decision_reason_missing: ${path} -> madde ${item.match(/^(\d+)/)![1]}`)
    }
  }
}

export function validateProjectDocs(root: string, options: ProjectDocsValidationOptions = {}): string[] {
  const absoluteRoot = resolve(root)
  const errors: string[] = []
  const trackedFiles = (options.trackedFiles ?? trackedFilesFromGit(absoluteRoot)).map(toPosix)
  const isIgnored = options.isIgnored ?? ((path: string) => ignoredByGit(absoluteRoot, path))

  for (const path of REQUIRED_FILES) {
    if (!existsSync(join(absoluteRoot, path))) errors.push(`required_file_missing: ${path}`)
  }
  if (errors.some((error) => error.startsWith('required_file_missing:'))) return errors

  const index = read(absoluteRoot, 'docs/INDEX.md')
  for (const registration of INDEX_REGISTRATIONS) {
    if (!index.includes(registration)) errors.push(`index_registration_missing: ${registration}`)
  }

  const logbookFiles = trackedFiles.filter((path) => /^docs\/logbook\/\d{4}\/.*\.md$/.test(path))
  for (const path of logbookFiles) {
    const source = read(absoluteRoot, path)
    for (const heading of LOGBOOK_HEADINGS) {
      if (!source.includes(`## ${heading}`)) errors.push(`logbook_heading_missing: ${path} -> ${heading}`)
    }
  }

  const current = read(absoluteRoot, 'docs/status/CURRENT.md')
  if (!current.includes('../logbook/')) errors.push('current_logbook_link_missing: docs/status/CURRENT.md')

  const archiveGroups = new Set(
    trackedFiles
      .filter((path) => path.startsWith('docs/archive/'))
      .map((path) => path.split('/').slice(0, 3).join('/')),
  )
  for (const group of archiveGroups) {
    if (!existsSync(join(absoluteRoot, group, 'ARCHIVE.md'))) errors.push(`archive_metadata_missing: ${group}/ARCHIVE.md`)
  }

  const e2eSource = read(absoluteRoot, 'scripts/manage-e2e-accounts.ts')
  if (!e2eSource.includes('Production URL cannot be used as the E2E base URL')) {
    errors.push('e2e_production_url_guard_missing: scripts/manage-e2e-accounts.ts')
  }
  for (const localPath of ['local-e2e-credentials.json', 'local-e2e-reset.sql']) {
    if (!isIgnored(localPath)) errors.push(`local_secret_not_ignored: ${localPath}`)
  }

  validateMarkdownLinks(absoluteRoot, trackedFiles, errors)
  validateTrackedSecrets(absoluteRoot, trackedFiles, errors)
  validateImpactScan(absoluteRoot, trackedFiles, errors)
  validateDecisionReasons(absoluteRoot, trackedFiles, errors)

  return [...new Set(errors)].sort()
}
