# ADR-0026 — Geliştirme sunucusunda disk önbelleği kapalı

**Status:** Accepted

**Date:** 2026-12-05

## Context

Next.js 16'nın geliştirme sunucusu (`next dev`, Turbopack) derlediği dosyaları `.next/dev/cache/turbopack` altında diske yazar ve yeniden başlarken kullanır. Next.js 16'da bu önbellek varsayılan olarak açıktır (`experimental.turbopackFileSystemCacheForDev`; Next.js 16.2 belgesi, Turbopack sayfası).

2026-12-05'te E1 (Onaylar kuyruğu) yerel main'e ileri sarıldı. Ardından main'den açılan geliştirme sunucusu `globals.css`'in eski hâlini verdi. Yeni eklenen iki ölçü, `--queue-w` ve `--queue-h`, tarayıcıya gelmedi. Sonuçları:
- Onaylar'ın yan yana düzeni tek sütuna düştü;
- seçili bildirim listenin altında kaldı;
- fare tekerleği hiçbir yeri kaydırmadı.

Belirti ve kanıt:
- `next build` çıktısında iki ölçü vardı.
- Sunucuyu yeniden başlatmak düzeltmedi.
- `.next/dev` kenara taşınınca düzeldi.

Önbelleğin neden yenilenmediği bilinmiyor.

Canlı site ve staging etkilenmez: Vercel her yayında temiz derler, build önbelleği varsayılan olarak kapalıdır.

## Decision

`next.config.ts` içinde `experimental.turbopackFileSystemCacheForDev: false`. Her `next dev` başlangıcı kaynaktan derler. Build önbelleğine dokunulmaz; o zaten kapalı.

Karar: Fatih, 2026-12-05.

## Alternatives considered

- **Önbelleği açık bırakıp şüphe olunca `.next/dev`'i temizlemek.** Seçilmedi: sorun önce eski ekran olarak Fatih'e görünüyor ve kod hatası sanılıyor. Önümüzdeki dal birleştirmeleri ve taşımalar aynı durumu yeniden üretebilir.
- **Temizleyerek başlatan ayrı bir `dev:clean` betiği.** Seçilmedi: kimin ne zaman hangisini çalıştıracağını hatırlamayı gerektiriyor; ayar bunu kaldırıyor.

## Consequences

- Geliştirme sunucusunun ilk açılışı ve yeniden başlatılması birkaç saniye uzar.
- Dal birleştirme, dal değiştirme ya da worktree taşıma sonrası eski CSS ya da kod görülmez.
- Ayar deneyseldir; Next.js sürüm yükseltmesinde adı ya da varsayılanı değişebilir. Yükseltmede belgeye bakılır.

## Migration impact

- Tek satırlık yapılandırma değişikliği; kod, veri ve şema değişmez.
- Bu makinede birikmiş eski önbellekler silinmedi, oturum çalışma klasörüne taşındı. Yeniden üretilebilir oldukları için gerekirse silinebilir.

## Evidence

- Tarayıcı ölçümü: düzeltmeden önce sunulan CSS'te `--queue-w` ve `--queue-h` boştu, Onaylar kuyruğu yükseklik sınırı olmadan 1334 px'e uzadı. Ayar açıkken yeniden başlatılan sunucuda iki ölçü doğru geldi, liste bölmesi tekerlekle kaydı (1280 ve 1440 px), `.next/dev/cache/turbopack` oluşmadı.
- Next.js 16.2 belgeleri: `docs/01-app/03-api-reference/08-turbopack.mdx`, `turbopackFileSystemCache.mdx`.
