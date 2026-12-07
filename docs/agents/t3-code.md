# T3 Code ile Gemini (orkestratör ve alt ajanlar)

Fatih 2026-12 boyunca uzun uygulama işlerini (ör. E5 gece koşusu) T3 Code içinde Gemini ile yürütür. Bu sayfa T3'teki ajanın kendi cevaplarından (2026-12-08) çıkan olguları ve bizim kurallarımızı tutar. "Bilmiyorum" denen yerler doğrulanmamıştır.

## Olgular (T3 ajanının cevabı, 2026-12-08)

| Konu | Cevap |
|---|---|
| AGENTS.md | Orkestratör repo kökündeki `AGENTS.md`'yi kendiliğinden yükler. `invoke_subagent` "self" türü üst ajanın sistem istemini devralır. `research`/`define_subagent` türleri için bilinmiyor. `delegate_task`'a yalnız görev metni gider; AGENTS.md'yi okuması sağlayıcıya bağlı (bilinmiyor). |
| Skill keşfi | Proje içinde `.agents/skills/*/SKILL.md` (ve `.agent/`, `_agents/`, `_agent/`, `skills.json`); makine genelinde `~/.gemini/config/` ve gömülü skill'ler. `.claude/skills/` kendiliğinden bulunmaz (yolu verilirse okunur). Kendiliğinden yalnız ad, yol ve kısa açıklama gelir; SKILL.md içeriğini ajan açıp okur. |
| `invoke_subagent` "self" | Bütün araçları devralır: dosya yazar, `bun run test`/`build` çalıştırır, commit yapabilir. `research` salt okunur. `define_subagent` ile yazma için `EnableWriteTools: true` gerekir. |
| `delegate_task` | Başka sağlayıcıya iş verir (claudeAgent: Opus 5.5, Sonnet 5.5, Fable 5.2, Haiku 5.5; antigravity: Opus, Sonnet; codex). `isolation: "worktree"` üst commit'ten yeni çalışma kopyası açar, commit'lenmemiş değişiklik taşınmaz; dal adı ve ana kopyaya dönüş bilinmiyor. |
| Aynı kopyada sıralı | `invoke_subagent` `Workspace: "inherit"` ya da `delegate_task` `isolation: "shared"` ile hepsi aynı klasörde; sonraki öncekinin değişikliğini görür. |
| Ekran görüntüsü | `run_command` (`IsDaemon: true`) ile `bun run dev`; `preview_open`, `preview_resize` (240–3840 px), `preview_snapshot` ile PNG. |
| Kayıt | `invoke_subagent` konuşmaları: `~/.t3/userdata/providers/antigravity/<kimlik>/antigravity-acp/brain/<conversation-id>/.system_generated/logs/transcript.jsonl` (brif, araç çağrıları, okunan SKILL.md). `delegate_task` alt thread'i `t3_thread_read` ile okunur; disk yolu bilinmiyor. |
| Sınırlar | Bağlam ve süre sınırı bilinmiyor. `delegate_task` `mode: "wait"` en çok 45 sn bekler, ajan sürer. Sunucu yeniden başlarsa çalışan alt ajanlar durur; yeniden mesajla sürdürülür. |
| Modeller (seçicide) | Gemini 4 Neon, Gemini 4 Carbon, Gemini 4 Hydrogen; Orchestrator (Neon / Carbon / Argon); Claude Opus 5.5, Claude Sonnet 5.5; düşünme düzeyi Low / Medium / High / Extra. Aralarındaki fark doğrulanmadı. |

## Kurallarımız

- Biletler `invoke_subagent` "self" ile, aynı kopyada (`Workspace: "inherit"`), sırayla; paralel ajan ve `delegate_task` yok. Örnek brif: `.scratch/e5-takvim/YONETIM.md`.
- Skill'ler `.agents/skills/` altında Claude skill'lerine bağlantıdır (yerel, `.git/info/exclude`); yeni skill gerekirse oraya bağlanır. Okunan SKILL.md'ler bilet yorumuna yazılır (skill kanıtı aracı T3 kaydını henüz okumaz).
- Kullanıcıya görünen metin spec'te harfiyen verilir; Gemini metin seçmez.
- Push, main'e birleştirme, şema ve production Fatih'te; gece koşusunda bunlar sert durma kuralıdır.
- Sabah denetimi Claude ana oturumunda: `code-review`, `hallmark`, `better-writing`, kanıt kapısı; değişiklik günlüğünü Claude yazar.
