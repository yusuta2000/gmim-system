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
| Modeller (T3 ajanının beyanı, doğrulanmadı) | Carbon: en derin muhakeme, yavaş, kota yer (`low`–`high`). Neon: repo düzeyinde kodlama ve çok adımlı ajan işi için denge (`low`–`xhigh`). Hydrogen: en hızlı ve ucuz, rutin kod ve test (`low`–`xhigh`). Orchestrator (Neon/Carbon/Argon): planlamayı güçlü modelle, yürütmeyi Hydrogen'le otomatik birleştirir; düşünme düzeyi otomatik. Bağlam 1M (Antigravity'de 512K'ya kadar sınır görülebilir). Kota: Antigravity aboneliğinde 5 saatte yenilenir. |
| Benchmark (Google model kartları, Kasım 2026; okundu 2026-12-08) | Neon ve Hydrogen ikisi de Carbon'dan türetilmiş. Google Hydrogen'i Sonnet 5.5 ile, Neon'u Opus 5.5 ile karşılaştırıyor. Terminal-Bench 4.1: Hydrogen 57.0 (Sonnet 63.9), Neon 65.2 (Opus 65.8). SWE-sweep sağlayıcı düzeneğinde Neon 39.0, ortak mini-SWE düzeneğinde 12.8: düzenek farkı büyük, çapraz kıyas için güvenilmez. Düzey belirtilmemiş. Fiyat (llm-stats, üçüncü taraf): Hydrogen girdi/çıktı $1.50/$7.50, Neon $3/$15 (milyon token). Kaynak: deepmind.google/models/model-cards/gemini-4-hydrogen ve gemini-4-neon. |
| Kapak kapanınca (2026-12-08, workflow denemesi) | Mac uyuyunca ajan ve komutu donar, uyanınca sürer; adım ölmedi, yeniden denenmedi (`attempts = 1`). `sleep 180` uyku boyunca saymadı: bilet 01 15:19–15:36 sürdü. Kısa bakım uyanmalarında (DarkWake) iş biraz ilerledi. Denenmeyen: model çağrısının ortasında uzun uyku (bağlantı kopabilir) ve T3 sunucusunun yeniden başlaması; workflow'un yeniden deneme yolu bu ikisinde devreye girer. Deneme dosyası `~/.t3/workflows/deneme-iki-bilet.ts`. |
| Alt ajanın modeli | `invoke_subagent` yalnız `inherit`, `pro`, `flash`, `flash_lite` kabul eder, düşünme düzeyi yok. Belirli model ve düzey için `delegate_task` (`target.providerInstanceId: "antigravity"`, `target.model`: `gemini-4-neon` / `gemini-4-carbon` / `gemini-4-hydrogen` / `gemini-pro-orchestrator-neon`, `target.options.thought_level`). |
| Düzey alanı (2026-12-08, Neon) | `target.options.thought_level`: Neon ve Hydrogen için `low`, `medium`, `high`, `xhigh`. Verilmezse üst thread'den devralınır; devralınacak yoksa varsayılan `high`. Orkestratör `t3_thread_configure` ile kendi model/düzeyini değiştirebilir. |
| Komut satırı (2026-12-08, denendi) | `t3 thread start . - --provider antigravity --model gemini-4-neon --option thought_level=medium --wait` soruyu stdin'den alıp cevabı yazdırdı. `t3 thread show <id> --json` model adını gösterir, düzeyi göstermez. Thread `full-access` kipinde açılır. |
| Hâlâ bilinmeyen (2026-12-08, Neon) | Alt ajanın AGENTS.md'yi kendiliğinden yüklediği (tahmin: evet; brif yine okutur). Kota bitince `delegate_task`'ın davranışı (tahmin: `task_status` `failed` ve hata metni). Alt ajan süre ya da adım sınırı. Aynı kopyada başka ajanın değişikliği kendiliğinden bildirilmez; `git status` ile görülür. |

## Kurallarımız

- Koşunun nasıl yürüyeceği (roller, model ve düzey tablosu, yönetim dosyası şablonu, alt ajan brifi, bitti kontrolü, sabah kapısı): [`docs/runbooks/t3-gemini-kosusu.md`](../runbooks/t3-gemini-kosusu.md). Model ve düzey kuralı yalnız orada yazılır.
- Skill'ler `.agents/skills/` altında Claude skill'lerine bağlantıdır (yerel, `.git/info/exclude`); yeni skill gerekirse oraya bağlanır. Okunan SKILL.md'ler bilet yorumuna yazılır (skill kanıtı aracı T3 kaydını henüz okumaz).
- Kullanıcıya görünen metin spec'te harfiyen verilir; Gemini metin seçmez.
- Push, main'e birleştirme, şema ve production Fatih'te; gece koşusunda bunlar sert durma kuralıdır.
- Sabah denetimi Claude ana oturumunda: `code-review`, `hallmark`, `better-writing`, kanıt kapısı; değişiklik günlüğünü Claude yazar.
