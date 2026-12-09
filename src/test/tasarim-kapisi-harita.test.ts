import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// Tasarım kapısı (.claude/hooks/tasarim-kapisi.sh) ADR-0052 ile skill haritasını okur: ekran dosyasına yazmadan önce
// docs/agents/skill-haritasi.md "Adım → skill" tablosunda Kapı sütunu "açar" olan skill'lerden biri çağrılmış olmalı.
// Fixture'lar elle yazılır; hook stdin'den Claude Code'un PreToolUse girdisini alır.

const HOOK = join(process.cwd(), '.claude/hooks/tasarim-kapisi.sh')
const jq = spawnSync('jq', ['--version']).status === 0

const skill = (name: string) =>
  JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Skill', input: { skill: name } }] } })
const slash = (name: string) =>
  JSON.stringify({ type: 'user', message: { content: `<command-message>${name}</command-message>\n<command-name>/${name}</command-name>` } })

function oturum(lines: string[]) {
  const transcript = join(mkdtempSync(join(tmpdir(), 'kapi-harita-')), 'oturum.jsonl')
  writeFileSync(transcript, lines.join('\n'))
  return transcript
}

function kapi(lines: string[]) {
  const input = { tool_name: 'Write', tool_input: { file_path: 'src/features/tasks/components/x.tsx' }, transcript_path: oturum(lines) }
  return spawnSync('bash', [HOOK], { input: JSON.stringify(input), encoding: 'utf8' }).stdout
}

describe.skipIf(!jq)('tasarım kapısı skill haritasını okur (ADR-0052)', () => {
  it('haritanın ekran skill’i (better-layout) kapıyı açar', () => {
    expect(kapi([skill('better-layout')])).not.toContain('"deny"')
  })

  it('haritada kapıyı açmayan skill (tdd) yetmez; ret geçerli skill’leri ve haritanın yolunu söyler', () => {
    const out = kapi([skill('tdd')])
    expect(out).toContain('"deny"')
    expect(out).toContain('docs/agents/skill-haritasi.md')
    expect(out).toContain('better-interface')
    expect(out).toContain('impeccable')
  })

  it('Fatih’in /better-interface çağrısı kapıyı açar', () => {
    expect(kapi([slash('better-interface')])).not.toContain('"deny"')
  })
})
