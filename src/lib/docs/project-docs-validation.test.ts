import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { LOGBOOK_HEADINGS, validateProjectDocs } from '../../../scripts/lib/project-docs-validation'

function write(root: string, path: string, content: string) {
  const target = join(root, path)
  mkdirSync(join(target, '..'), { recursive: true })
  writeFileSync(target, content)
}

function createFixture() {
  const root = mkdtempSync(join(tmpdir(), 'gmim-docs-'))
  const guide = '# Guide\n\nRead docs/INDEX.md and docs/status/CURRENT.md.\n'
  const logbook = `# Entry\n\n${LOGBOOK_HEADINGS.map((heading) => `## ${heading}\n\nEvidence.\n`).join('\n')}`

  write(root, 'AGENTS.md', guide)
  write(root, 'README.md', '# Project\n\n[Docs](docs/INDEX.md)\n')
  write(root, 'docs/INDEX.md', [
    '# Index',
    '[Current](status/CURRENT.md)',
    '[Architecture](architecture/README.md)',
    '[Runbook](runbooks/staging-e2e.md)',
    '[ADR](decisions/ADR-0001-project-memory-system.md)',
    '[Logbook](logbook/2026/2026-07-12-entry.md)',
    '`logbook/2026/2026-07-12-portal-program-closeout-and-staging.md`',
    '`logbook/2026/2026-07-12-repository-documentation-cleanup.md`',
  ].join('\n\n'))
  write(root, 'docs/status/CURRENT.md', '# Current\n\n[Evidence](../logbook/2026/2026-07-12-entry.md)\n')
  write(root, 'docs/architecture/README.md', '# Architecture\n')
  write(root, 'docs/runbooks/staging-e2e.md', '# Staging\n')
  write(root, 'docs/runbooks/TEMPLATE.md', '# Runbook template\n')
  write(root, 'docs/decisions/ADR-0001-project-memory-system.md', '# ADR\n')
  write(root, 'docs/decisions/TEMPLATE.md', '# ADR template\n')
  write(root, 'docs/logbook/TEMPLATE.md', '# Template\n')
  write(root, 'docs/logbook/2026/2026-07-12-entry.md', logbook)
  write(root, 'docs/archive/example/ARCHIVE.md', '# Archive\n\n[Current](../../status/CURRENT.md)\n')
  write(root, 'scripts/manage-e2e-accounts.ts', "throw new Error('Production URL cannot be used as the E2E base URL')\n")
  write(root, 'SISTEM_DOKUMANTASYONU.md', '# System\n\nCredentials are managed outside Git.\n')

  const trackedFiles = [
    'AGENTS.md',
    'README.md',
    'SISTEM_DOKUMANTASYONU.md',
    'docs/INDEX.md',
    'docs/status/CURRENT.md',
    'docs/architecture/README.md',
    'docs/runbooks/staging-e2e.md',
    'docs/runbooks/TEMPLATE.md',
    'docs/decisions/ADR-0001-project-memory-system.md',
    'docs/decisions/TEMPLATE.md',
    'docs/logbook/TEMPLATE.md',
    'docs/logbook/2026/2026-07-12-entry.md',
    'docs/archive/example/ARCHIVE.md',
    'scripts/manage-e2e-accounts.ts',
  ]

  return { root, trackedFiles }
}

function impactTable(rows: Partial<Record<string, string>> = {}) {
  const values = {
    'Ekran tipleri': 'yok',
    'Kalıplar': 'yok',
    'Ortak parçalar': 'yok',
    'Değişen kararlar': 'yok',
    'DESIGN.md': 'yok',
    ...rows,
  }
  return ['## Etki', '', '| Dokunduğu | Ne |', '|---|---|', ...Object.entries(values).map(([label, value]) => `| ${label} | ${value} |`)].join('\n')
}

function adr(number: string, { status = 'Accepted', body = impactTable() } = {}) {
  return `# ADR-${number} — Deneme\n\n**Status:** ${status}\n\n**Date:** 2026-12-07\n\n## Decision\n\nKarar.\n\n${body}\n`
}

describe('project documentation validation', () => {
  it('accepts a complete canonical documentation fixture', () => {
    const fixture = createFixture()

    expect(validateProjectDocs(fixture.root, {
      trackedFiles: fixture.trackedFiles,
      isIgnored: () => true,
    })).toEqual([])
  })

  it('requires AGENTS.md as the single agent guide', () => {
    const fixture = createFixture()
    rmSync(join(fixture.root, 'AGENTS.md'))

    expect(validateProjectDocs(fixture.root, {
      trackedFiles: fixture.trackedFiles,
      isIgnored: () => true,
    })).toContain('required_file_missing: AGENTS.md')
  })

  it('scans the current working tree when a tracked code file has been moved', () => {
    const fixture = createFixture()

    expect(validateProjectDocs(fixture.root, {
      trackedFiles: [...fixture.trackedFiles, 'src/old-location.ts'],
      isIgnored: () => true,
    })).toEqual([])
  })

  it('reports missing log headings, broken links and secret-bearing docs safely', () => {
    const fixture = createFixture()
    write(fixture.root, 'docs/logbook/2026/2026-07-12-entry.md', '# Incomplete\n\n## Context\n')
    write(fixture.root, 'docs/status/CURRENT.md', '# Current\n\n[Missing](../missing.md)\n')
    write(fixture.root, 'SISTEM_DOKUMANTASYONU.md', '# System\n\n| Giriş Bilgileri |\n')

    const errors = validateProjectDocs(fixture.root, {
      trackedFiles: fixture.trackedFiles,
      isIgnored: () => true,
    })

    expect(errors.some((error) => error.startsWith('logbook_heading_missing:'))).toBe(true)
    expect(errors).toContain('current_logbook_link_missing: docs/status/CURRENT.md')
    expect(errors.some((error) => error.startsWith('markdown_link_broken:'))).toBe(true)
    expect(errors).toContain('credential_table_label: SISTEM_DOKUMANTASYONU.md')
    expect(errors.join('\n')).not.toContain('Giriş Bilgileri')
  })

  describe('impact scan (ADR-0032)', () => {
    function validateWith(files: Record<string, string>) {
      const fixture = createFixture()
      for (const [path, content] of Object.entries(files)) write(fixture.root, path, content)
      return validateProjectDocs(fixture.root, {
        trackedFiles: [...fixture.trackedFiles, ...Object.keys(files)],
        isIgnored: () => true,
      })
    }

    it('rejects a new decision record without an impact section', () => {
      expect(validateWith({
        'docs/decisions/ADR-0032-yeni.md': adr('0032', { body: '## Consequences\n\nSonuç.' }),
      })).toContain('impact_section_missing: docs/decisions/ADR-0032-yeni.md')
    })

    it('rejects an impact section that leaves out a row', () => {
      const body = impactTable().split('\n').filter((line) => !line.startsWith('| Ortak parçalar')).join('\n')
      expect(validateWith({
        'docs/decisions/ADR-0033-yeni.md': adr('0033', { body }),
      })).toContain('impact_row_missing: docs/decisions/ADR-0033-yeni.md -> Ortak parçalar')
    })

    it('rejects a spec written after E3.6 without an impact section', () => {
      expect(validateWith({
        'docs/specs/2026-12-07-e4-deneme.md': '# E4\n\n## Problem Statement\n\nSorun.\n',
      })).toContain('impact_section_missing: docs/specs/2026-12-07-e4-deneme.md')
    })

    it('exempts records and specs written before the cut-off', () => {
      expect(validateWith({
        'docs/decisions/ADR-0031-eski.md': adr('0031', { body: '## Consequences\n\nSonuç.' }),
        'docs/specs/2026-12-06-eski.md': '# Eski\n',
      })).toEqual([])
    })

    it('rejects a changed decision whose status line does not point back', () => {
      expect(validateWith({
        'docs/decisions/ADR-0010-eski.md': adr('0010'),
        'docs/decisions/ADR-0032-yeni.md': adr('0032', { body: impactTable({ 'Değişen kararlar': 'ADR-0010 madde 2' }) }),
      })).toContain('impact_counter_mark_missing: docs/decisions/ADR-0032-yeni.md -> ADR-0010')
    })

    it('accepts a changed decision marked in its status line', () => {
      expect(validateWith({
        'docs/decisions/ADR-0010-eski.md': adr('0010', { status: 'Accepted; Değişti: ADR-0032, madde 2' }),
        'docs/decisions/ADR-0032-yeni.md': adr('0032', { body: impactTable({ 'Değişen kararlar': 'ADR-0010 madde 2' }) }),
      })).toEqual([])
    })

    it('rejects a record that changes DESIGN.md when DESIGN.md does not name it', () => {
      expect(validateWith({
        'DESIGN.md': '# Design\n\nKural (ADR-0031).\n',
        'docs/decisions/ADR-0032-yeni.md': adr('0032', { body: impactTable({ 'DESIGN.md': 'Layout bölümü' }) }),
      })).toContain('impact_design_md_mention_missing: docs/decisions/ADR-0032-yeni.md')
    })

    it('accepts a record that changes DESIGN.md when DESIGN.md names it', () => {
      expect(validateWith({
        'DESIGN.md': '# Design\n\nKural (ADR-0032).\n',
        'docs/decisions/ADR-0032-yeni.md': adr('0032', { body: impactTable({ 'DESIGN.md': 'Layout bölümü' }) }),
      })).toEqual([])
    })

    it('accepts a new record with a complete impact table that changes nothing', () => {
      expect(validateWith({
        'docs/decisions/ADR-0032-yeni.md': adr('0032'),
        'docs/specs/2026-12-07-e4-deneme.md': `# E4\n\n${impactTable()}\n`,
      })).toEqual([])
    })
  })

  describe('decision reasons (ADR-0051)', () => {
    function validateWith(files: Record<string, string>) {
      const fixture = createFixture()
      for (const [path, content] of Object.entries(files)) write(fixture.root, path, content)
      return validateProjectDocs(fixture.root, {
        trackedFiles: [...fixture.trackedFiles, ...Object.keys(files)],
        isIgnored: () => true,
      })
    }
    function record(decision: string, alternatives = '## Alternatives considered\n\n- B: elendi, çünkü pahalı.\n') {
      return `# ADR-0051 — Deneme\n\n**Status:** Accepted\n\n**Date:** 2026-12-09\n\n## Decision\n\n${decision}\n\n${impactTable()}\n\n${alternatives}`
    }
    const path = 'docs/decisions/ADR-0051-yeni.md'

    it('rejects a decision item without its reason', () => {
      expect(validateWith({ [path]: record('1. **A.** Neden: Fatih istedi.\n2. **B.** Gerekçesiz madde.') }))
        .toContain(`decision_reason_missing: ${path} -> madde 2`)
    })

    it('rejects a record without considered alternatives', () => {
      expect(validateWith({ [path]: record('1. **A.** Neden: ölçüm.', '') }))
        .toContain(`decision_alternatives_missing: ${path}`)
    })

    it('accepts every item with a reason and the alternatives', () => {
      expect(validateWith({ [path]: record('1. **A.** Neden: Fatih istedi.\n   Alt satır.\n2. **B.** Neden: `dosya.ts:3`.') })).toEqual([])
    })

    it('exempts records written before the cut-off', () => {
      expect(validateWith({ 'docs/decisions/ADR-0049-eski.md': adr('0049') })).toEqual([])
    })
  })

  it('validates the repository documentation as committed', () => {
    expect(validateProjectDocs(process.cwd())).toEqual([])
  })
})
