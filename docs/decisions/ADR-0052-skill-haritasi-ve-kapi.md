# ADR-0052 — Skill haritası tek kaynak; tasarım kapısı haritanın ekran skill'lerine bakar

**Status:** Accepted

**Date:** 2026-12-10

## Context

Görev penceresi prototip turlarında Fatih'in "kaymış", "iki çubuk", "yazı farklı" dediği hataların hepsini `better-layout` ve `better-interface` ölçümle buldu; ikisi de ancak Fatih çağırınca çalıştı ([istişare](../istisare/2026-12-10-skill-haritasi/sozlesme.md) §5). Hangi adımda hangi skill'in çağrılacağı tek yerde yazılı değildi: `docs/agents/issue-tracker.md` "Skill seçimi" tablosu ekran görünüşü için yalnız `impeccable → hallmark` diyordu, `AGENTS.md` madde 7 örneği de öyle; `better-*` hiçbirinde yoktu.

Tasarım kapısı (`.claude/hooks/tasarim-kapisi.sh`, Fatih kararı 2026-12-09, retro madde 1; ayrı karar kaydı yoktu) src altındaki her `.tsx`/`.css` yazımından önce oturumda `impeccable` çağrısı istiyordu. "Her yerde impeccable"ın kaynağı buydu; katman düzeltmesinde doğru skill `better-*` iken kapı yalnız `impeccable` ile açılıyordu.

Fatih (2026-12-10): "hangi skill'i ne zaman çağırmamız gerektiğini bilmiyoruz, kaçırıyoruz; her yerde impeccable çağırmaya gerek yok"; sözleşme §9'daki üç karara: "evet, kapıyı değiştir ve haritayı yaz".

## Decision

1. **Skill haritası tek kaynaktır:** [`docs/agents/skill-haritasi.md`](../agents/skill-haritasi.md); "Adım → skill" (yeniden çağırma ve Kapı sütunuyla) ve "Sinyal → skill" (Fatih'in sözü → katman sahibi) tabloları ve Fatih'in çağırma biçimi (`/<skill> <sözlükteki ad>`). Haritada yalnız `.agents/skills/` ya da `.claude/skills/` altında klasörü olan skill yazılır. Neden: Fatih'in sözü ("nereye kaydedelim?", karar 3 "evet"); iki tablo ayrı yerdeyken `better-*` ikisinde de yoktu.
2. **Tasarım kapısı haritanın ekran skill'lerinden birini arar:** ekran dosyasına yazmadan önce oturumda haritada Kapı sütunu "açar" olan satırlardan bir skill çağrılmış olmalı (Skill aracı ya da Fatih'in `/` çağrısı). Kapı listeyi haritadan okur; harita okunamazsa kapı kapalı kalır. Yeni yüzey ve yeni görünüş işinde `impeccable` yine şarttır (haritanın "Kalıp seçimi" satırı; metin kuralı). Bu, 2026-12-09 retro madde 1 kararını değiştirir. Neden: Fatih'in kararı 1 ("evet, kapıyı değiştir"); katman düzeltmesinde `impeccable` isteyen kapı doğru skill'i (`better-*`) değil yanlış skill'i zorluyordu (§5).
3. **Fatih'e ekran göstermeden önce `better-interface` çağrılır** (haritanın "Fatih'e ekran göstermeden önce" satırı, her gösterimde). Neden: Fatih'in kararı 2; bu oturumda Fatih'in 9 görünüş düzeltmesinden 7'sini skill ölçümü buldu (sözleşme §6).
4. **`issue-tracker.md` "Skill seçimi" tablosu kalkar ve haritaya bağlanır; `AGENTS.md` madde 7 ve "Tasarım işi" haritayı işaret eder.** ADR-0036 madde 2'nin ilk bendi (seçim tablosunun yeri) böylece haritaya geçer; içerik (`tdd`, `vercel-react-best-practices`, `vercel-composition-patterns`, `ui-sdk`, `modern-web-guidance`, `code-review`) haritanın "Kod yazarken", "Prototip kurulumu" ve "Kod incelemesi" satırlarındadır. Neden: tek kaynak (madde 1); iki tablo olursa biri eskir.

## Etki

Etki taraması ([ADR-0032](ADR-0032-etki-taramasi.md)).

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | yok (ekran değişmez; ekran işinin skill sırası değişir) |
| Kalıplar | yok |
| Ortak parçalar | yok |
| Değişen kararlar | ADR-0036 madde 2 (ilk bent: "Skill sırası" seçim tablosu `issue-tracker.md` yerine `skill-haritasi.md`; bu kaydın madde 4'ü). Ayrıca kayıtsız 2026-12-09 retro madde 1 (kapı yalnız `impeccable`), bu kaydın madde 2'siyle |
| DESIGN.md | yok |

## Alternatives considered

- **Kapıyı olduğu gibi bırakmak (her ekran yazımında `impeccable`):** Fatih "her yerde impeccable çağırmaya gerek yok" dedi; katman düzeltmesinde yanlış skill'i zorluyor.
- **Kapıyı kaldırmak:** kapıdan önce ekran işi hiç skill'siz yazılıyordu (retro 2026-12-09); makine denetimi olmayan kural okunmadan geçer (ADR-0051 madde 2'nin gerekçesi).
- **İzin listesini hook içinde elle yazmak:** haritayla ikinci liste olur, biri eskir; Kapı sütunu listeyi haritadan üretir.
- **Kapının adımı da denetlemesi (yeni yüzeyde yalnız `impeccable` ile açılmak):** kapı dosya yolundan işin yeni yüzey mi katman düzeltmesi mi olduğunu bilemez; bu ayrım metin kuralı olarak kalır.
- **`better-interface` için gösterim öncesi ayrı makine denetimi:** gösterim anı (ekran görüntüsü, Fatih'e mesaj) kancayla güvenilir yakalanamıyor; şimdilik kural ve haritada satır.
- **`grilling`'i haritaya yazmak (sözleşme taslağında vardı):** `.agents/skills/` ve `.claude/skills/` altında klasörü yok, yalnız eklenti; madde 1'in sınırı gereği yazılmadı.

## Consequences

Katman düzeltmesinde `better-*` çağrısı kapıyı açar; `impeccable` yalnız yeni yüzey ve stil uyumunda zorunlu kalır. Kapı yalnız *bir* ekran skill'inin çağrıldığını bilir; doğru adımın skill'ini seçmek ajanın işi ve kanıtı `skill-kaniti` betiğindedir. Haritanın Kapı sütunu değişince kapı da değişir; satır biçimi (son hücre "açar", ad ters tırnak içinde) bozulursa kapı kapalı kalır ve hata mesajı haritayı gösterir.

## Migration impact

Kod: `.claude/hooks/tasarim-kapisi.sh` (gitignored; `.gitignore` `.claude/*`, izlenmez); test `src/test/tasarim-kapisi-harita.test.ts`. Belge: `docs/agents/skill-haritasi.md` (yeni), `docs/agents/issue-tracker.md`, `AGENTS.md`, `GLOSSARY.md` ("Skill haritası", "Tasarım kapısı"), `docs/INDEX.md`, ADR-0036 Status. `claude/ajan-sistemi-denetimi-fe00e2` dalı kapıyı alt ajanın kendi kaydına yönlendiriyor (ADR-0047 madde 4, `fefac0d`); iki değişiklik farklı satırlarda ve davranışça bağımsız, birleştirmede ikisi birlikte kalır.

## Evidence

- İstişare: [sözleşme](../istisare/2026-12-10-skill-haritasi/sozlesme.md) §5–§9; [uygulama](../istisare/2026-12-10-skill-haritasi/uygulama.md).
- Kapı testi: `src/test/tasarim-kapisi-harita.test.ts` (önce kırmızı: `better-layout` ile ret; sonra 3/3 yeşil).
