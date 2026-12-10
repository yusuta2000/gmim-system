import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// Tasarım kapısı (.claude/hooks/tasarim-kapisi.sh): ekran dosyasına yazmadan önce `impeccable` çağrılmış olmalı.
// Alt ajandan gelen çağrıda Claude Code `transcript_path` olarak ana oturumun kaydını verir ve yalnız `agent_id` ekler;
// alt ajanın kendi kaydı `<oturum>/subagents/agent-<agent_id>.jsonl`'dir (ADR-0047 madde 4). Fixture'lar elle yazılır.

const HOOK = join(process.cwd(), '.claude/hooks/tasarim-kapisi.sh')
const jq = spawnSync('jq', ['--version']).status === 0

const satir = (o: unknown) => JSON.stringify(o)
const impeccable = satir({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Skill', input: { skill: 'impeccable' } }] } })
const baska = satir({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Skill', input: { skill: 'tdd' } }] } })

function oturum(ana: string[], alt?: string[]) {
  const dir = mkdtempSync(join(tmpdir(), 'kapi-'))
  const transcript = join(dir, 'oturum.jsonl')
  writeFileSync(transcript, ana.join('\n'))
  if (alt) {
    mkdirSync(join(dir, 'oturum', 'subagents'), { recursive: true })
    writeFileSync(join(dir, 'oturum', 'subagents', 'agent-a1.jsonl'), alt.join('\n'))
  }
  return transcript
}

function kapi(transcript: string, agentId?: string, path = 'src/features/tasks/components/x.tsx') {
  const input = { tool_name: 'Write', tool_input: { file_path: path }, transcript_path: transcript, ...(agentId && { agent_id: agentId }) }
  const out = spawnSync('bash', [HOOK], { input: JSON.stringify(input), encoding: 'utf8' }).stdout
  return out.includes('"deny"') ? 'ret' : 'izin'
}

describe.skipIf(!jq)('tasarım kapısı', () => {
  it('ana oturum: impeccable çağrıldıysa izin, çağrılmadıysa ret', () => {
    expect(kapi(oturum([impeccable]))).toBe('izin')
    expect(kapi(oturum([baska]))).toBe('ret')
  })

  it('ekran dışı dosya ve test dosyası denetlenmez', () => {
    expect(kapi(oturum([baska]), undefined, 'src/features/tasks/task-service.ts')).toBe('izin')
    expect(kapi(oturum([baska]), undefined, 'src/features/tasks/x.test.tsx')).toBe('izin')
  })

  it('alt ajan: ana oturumun çağrısı alt ajanın yerine geçmez', () => {
    expect(kapi(oturum([impeccable], [baska]), 'a1')).toBe('ret')
  })

  it('alt ajan: kendi kaydındaki çağrı yeter', () => {
    expect(kapi(oturum([baska], [impeccable]), 'a1')).toBe('izin')
  })

  it('alt ajanın kaydı bulunamazsa ret (kapı kapalı kalır)', () => {
    expect(kapi(oturum([impeccable]), 'a1')).toBe('ret')
  })
})
