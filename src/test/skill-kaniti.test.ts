import { describe, expect, it } from 'vitest'
import { karsilastir, kayitCoz, kayitOneki, skillSirasi } from '../../scripts/olcum/skill-kaniti/skill.mjs'

// Kanıt betiği: bir biletin alt ajan kaydında çağrılan skill'ler ile biletin "Skill sırası" farkı (spec E3.6 K3).
// Fixture elle yazılmıştır; gerçek konuşma kaydı kullanılmaz. Runbook: docs/runbooks/skill-kaniti.md.

const satir = (o: unknown) => JSON.stringify(o)
const istem = (metin: string) => satir({ type: 'user', message: { role: 'user', content: metin } })
const skill = (ad: string) =>
  satir({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name: 'Skill', input: { skill: ad } }] } })
const ara = satir({ type: 'attachment', attachment: { type: 'date' } })
const YOL = '/x/.scratch/e3-5-gezinme-denetimi/issues/03-sirada-kisi-kaydi-yanda.md'

describe('kayitCoz: alt ajan kaydı', () => {
  it('istemdeki bilet yolunu ve çağrılan skill adlarını sırayla verir', () => {
    const k = kayitCoz([istem(`Uygula: ${YOL}`), ara, skill('mattpocock-skills:tdd'), skill('impeccable')].join('\n'), 'a.jsonl')
    expect(k).toEqual({ biletler: [{ is: 'e3-5-gezinme-denetimi', no: '03' }], cagrilan: ['tdd', 'impeccable'] })
  })

  it('biçim bozuksa boş dönmez, dosya ve satırla düşer', () => {
    expect(() => kayitCoz([istem(YOL), '{yarım'].join('\n'), 'b.jsonl')).toThrow('b.jsonl:2')
    expect(() => kayitCoz(skill('tdd'), 'c.jsonl')).toThrow(/istem/)
    // Asistan iletisinin türü değişirse çağrı sayısı sessizce sıfır olurdu.
    const yeniTur = satir({ type: 'model', message: { content: [{ type: 'tool_use', name: 'Skill', input: { skill: 'tdd' } }] } })
    expect(() => kayitCoz([istem(YOL), yeniTur].join('\n'), 'd.jsonl')).toThrow(/asistan/)
    const adsiz = satir({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Skill', input: { name: 'tdd' } }] } })
    expect(() => kayitCoz([istem(YOL), adsiz].join('\n'), 'e.jsonl')).toThrow('e.jsonl:2')
  })
})

describe('skillSirasi: bilet dosyası', () => {
  it('"Skill sırası" satırındaki ters tırnaklı adları sırayla verir; parantez içi açıklama ve önek atılır', () => {
    const bilet = '# 12\n\n`kod` burada sayılmaz.\n\nSkill sırası: `tdd` (açıklama `x` değil) → `mattpocock-skills:diagnosing-bugs`.\n'
    expect(skillSirasi(bilet, '12.md')).toEqual(['tdd', 'diagnosing-bugs'])
  })

  it('satır yoksa düşer', () => {
    expect(() => skillSirasi('# bilet\n', '07.md')).toThrow('07.md')
  })
})

describe('karsilastir', () => {
  it('eksik ve fazla skill listelenir; tekrar eden çağrı bir kez sayılır', () => {
    expect(karsilastir(['tdd', 'impeccable', 'ui-sdk'], ['tdd', 'ui-sdk', 'tdd', 'modern-web-guidance'])).toEqual({
      cagrilan: ['tdd', 'ui-sdk', 'modern-web-guidance'],
      eksik: ['impeccable'],
      fazla: ['modern-web-guidance'],
    })
  })
})

// E3.6 review 20: the record folder's name comes from the repo's path (Claude Code writes the path with '-' for '/' and
// '.'), so the script finds the records on any machine, not only under one user's home.
describe('kayitOneki: kayıt klasörünün öneki', () => {
  it('repo yolundan türetilir', () => {
    expect(kayitOneki('/Users/ali/Kod/gmim-system')).toBe('-Users-ali-Kod-gmim-system')
    expect(kayitOneki('/home/ci/work/gmim.system')).toBe('-home-ci-work-gmim-system')
  })
})
