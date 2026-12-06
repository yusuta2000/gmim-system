# 2026-12-05 — Ana oturum: E2/E3 spec'leri, E1–E2 birleşmesi, geliştirme önbelleği ve gezinme denetimi kararı

## Context

Ürün temeli ekran listesinin (E1–E7) ikinci ve üçüncü işleri. E1 (Onaylar kuyruğu) yerel dalda bekliyordu. Bu oturum spec yazdı, uygulamayı yan oturumlara verdi ve koordine etti. Uygulama kanıtları kendi logbook'larında: [E2](2026-12-05-e2-gorevlendirme-sirasi.md), E3 (`claude/e3-kisi-kaydi-ve-rehber-f4003d` dalında `docs/logbook/2026/2026-12-05-e3-kisi-kaydi-ve-rehber.md`).

## Objectives

- E2 ve E3 spec'leri ve biletleri, her biri Sonnet orta eforla incelenmiş.
- E1'in main'e birleşmesi, E1 worktree temizliği.
- E2 ve E3 uygulamasının yan oturumlarda yürümesi.

## Starting state

main `bf017f1`; E1 `e1-onaylar-kuyrugu` dalında (53 commit, main'de değil), 7 ajan worktree'si ve 17 ara dal.

## Work completed

- **E1:** Ara worktree'ler ve dallar silindi (hepsi `e1-onaylar-kuyrugu` içindeydi). Fatih'in onayıyla main'e ileri sarıldı (`5373cf7`); main'de 2644 test, tip, lint, build temiz. Dal ve `gmim-system-e1` worktree'si silindi.
- **E2 spec ve biletler:** `docs/specs/2026-12-05-e2-gorevlendirme-sirasi.md`, 7 bilet. Uygulama yan oturumda. Fatih ekrana baktıktan sonra sapma çubuğu kaldırıldı, sapma yalnız işaretli sayı. Main'e birleşti (`43e8625`, `644f1b3`).
- **E3 spec ve biletler:** `docs/specs/2026-12-05-e3-kisi-kaydi-ve-rehber.md` (main'de henüz commit'siz), 8 bilet `.scratch/e3-kisi-kaydi-ve-rehber/issues/`. Uygulama yan oturumda bitti: dal `claude/e3-kisi-kaydi-ve-rehber-f4003d`, 12 commit; 01–07 resolved, 08'de Fatih'in gözü.
- **Geliştirme sunucusu önbelleği (ADR-0026):** E1 birleşmesinden sonra 3002'deki sunucu eski CSS verdi; kuyruk ölçüleri (`--queue-w`, `--queue-h`) gelmedi, Onaylar tek sütuna düştü ve kaymadı. `.next/dev` kenara taşınınca düzeldi. `next.config.ts`'te `experimental.turbopackFileSystemCacheForDev: false`.
- **Görsel biçim kuralı (ADR-0027):** E2'deki sapma çubuğu spec'e tasarım skill'i çalışmadan karar olarak yazılmıştı. Kural: spec biçimi ya açık bırakır (`impeccable` seçer, sayı görselinde `dataviz` çizer, seçim bilete yazılır) ya da skill'ler çalıştıktan ve örnekler kaynağından açıldıktan sonra kanıtıyla yazar. Ekran listesi §6'ya eklendi.
- **E3.5 gezinme denetimi kararı:** Fatih E3'ü yerelde inceledi ("güzeller"). İki kopukluk buldu: Görevlendirme sırasından kişiye basınca Personel kişi sayfasına atlanıyor; Personel'de "Takvimini gör" takvime atlayıp kaynağı koparıyor. Kaynak: E3'te "tek içerik" ile "tek adres" birleştirildi; gezinme modeli §2 içeriği tek, açılış yerini ekran tipine bağlı tutuyordu. Fatih'in kararı: tek tek yama yok; önce bütün geçişler bulunur, sonra tek spec ve toplu bilet; bu adım E3 ile E4 arasında (E3.5) yapılır. Ekran listesine yazıldı.

## Why these choices were made

- E3.5 7'nin sonuna bırakılmadı: E4–E7'nin hepsi gezinmeye dokunuyor; kural düzelmeden yazılırsa aynı kopukluğu dördü de üretir.
- ADR-0027: uygulayan oturum spec'i bağlayıcı sayıyor, sonradan çalışan tasarım skill'leri biçimi sorgulamak yerine cilalıyor.

## How it was implemented

Spec ve biletler yerel dosyalarda; uygulama yan oturumlarda (Opus 5.5, orta efor) kendi worktree'lerinde, bilet başına commit. İncelemeler Sonnet orta efor alt ajanlarıyla; bulgular kodda doğrulanıp işlendi.

## Verification and evidence

- E1 birleşmesi sonrası main: 158 dosyada 2644 test, tip, lint, build temiz.
- ADR-0026: sunulan CSS'te iki değişken önce boş, ayarla temiz başlatılan sunucuda dolu; liste bölmesi tekerlekle kaydı (1280, 1440 px); `.next/dev/cache/turbopack` oluşmadı.
- E3 (dal): 2709 test geçti, 1 düştü (yalnız ADR-0027 bağlantısı, ADR main'de yok); build, tip, lint temiz; yürüyüşte dört hedef tuttu.

## Data, security, and environment impact

Production'a yazma yok. Staging verisiyle yalnız okuma ve ölçüm. Şema değişmedi. Eski geliştirme önbellekleri scratchpad'e taşındı, silinmedi.

## Commits and deployments

Push yok. Yerel main origin'den 71 commit ileride (E1, E2 ve önceki yerel commit'ler). Ana checkout'ta commit'siz: `next.config.ts`, ADR-0026, ADR-0027, `docs/INDEX.md`, `ekran-listesi.md`, E3 spec'i, bu logbook ve `CURRENT.md`.

## Decisions created or superseded

- [ADR-0026](../../decisions/ADR-0026-gelistirme-sunucusunda-disk-onbellegi-kapali.md) (yeni)
- [ADR-0027](../../decisions/ADR-0027-gorsel-bicim-karari-tasarim-skilleriyle.md) (yeni)
- ADR-0028 E3 dalında (ADR-0022'nin yerine).

## Remaining work and explicit blockers

1. **ADR-0027 ve ADR-0026'nın main'e commit'i** (önerilen iki commit; E3 spec'i ve INDEX'teki E3 satırı hariç). E3 dalının docs:check'i buna bağlı; sonra E3 dalı main'in üstüne taşınır.
2. **E3'ün main'e birleşmesi:** Fatih'in açık onayı. Bilet 08'de Fatih'in gözü işaretlenecek.
3. **E3'ten Fatih'e sorular:** Hesap ekranında adalet bilgisi görünsün mü; silme listesi (E3 logbook "Remaining work"); AGENTS.md'deki "adı, toplamı ve sırası" satırı ADR-0023'ten sonra eskidi.
4. **E3.5 gezinme denetimi:** Fatih "başlatma" dedi; başlatma kararı onun. İlk bulgular: Görevlendirme sırası → kişi, Personel → "Takvimini gör".
5. Push: iş bitince bir kez, Fatih'in onayıyla.

## Instructions for the next session

- Oku: bu kayıt, `ekran-listesi.md` (E3.5 satırı ve §5 ek), E3 dalının logbook'u.
- Yan oturum: "E3 Tek kişi kaydı ve Personel rehberi uygulaması" (`local_a27c4b51-607c-4ba8-b08c-837f50fb7996`), boşta; dal ve worktree `.claude/worktrees/e3-kisi-kaydi-ve-rehber-f4003d`.
- E3'ün yerel sunucusu için `.claude/launch.json` → `gmim-dev-e3` (3003); main için `gmim-dev-main` (3002).
- Spec ve bilet yazarken ADR-0027'ye uy; anlaşma turunu açık bir komuttan sonra fazladan durak yapma.

## Addenda
