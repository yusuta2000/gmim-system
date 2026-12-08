# ADR-0044 — Canlı veritabanına ana oturum erişir; E5 sonrası işlerin uygulayıcısı

**Status:** Accepted

**Date:** 2026-12-08

## Context

E5 sonrası iş sırasında (ekran listesi §5, "Ek 2026-12-08") şema paketi Ş1–Ş6 ve veri bakımı canlı veritabanına dokunuyor. Bugün canlıya migration'ı repo sahibi uyguluyor (AGENTS.md "Kim karar verir"). Repo sahibi yazılımcı değil; bu adımı kendi Claude Code oturumuna yaptıracaktı, yani işin bağlamını bilmeyen bir oturuma. Canlı veritabanı repo sahibinin Neon hesabında, bağlantı bilgisi onun Vercel projesinde.

Neon'da organizasyona üye çağırmak ücretsiz planda sınırsız. Belirli projeye erişim için önerilen yol üyeyi **Collaborator** rolüyle eklemek ve projeye izin vermek; eski proje paylaşımı kaldırılacak (Neon belgeleri, "Give someone access to specific projects only", 2026-12-08'de okundu).

Fatih'in Aralık 2026 boyunca Gemini Ultra paketi var, T3 Code ile kullanılıyor ([runbook](../runbooks/t3-gemini-kosusu.md)).

## Decision

Grilling 3. tur, Fatih 2026-12-08:

1. **Canlı veritabanı erişimi.** Repo sahibi Fatih'i Neon organizasyonuna Collaborator olarak ekler ve canlı projeye izin verir. Bundan sonra şema değişikliklerini ve Fatih'in onayladığı veri düzeltmelerini canlıya ana oturum uygular. Her uygulamadan önce Neon'da geri dönüş noktası alınır (yedek dal ya da anlık geri yükleme noktası). Günlük geliştirme ve deneme yalnız staging'de kalır. Canlı bağlantı bilgisi repoya, sohbete ve belgeye girmez (altın kural 3). Yayında migration'ın kendiliğinden uygulanması seçilmedi. Erişim verilene kadar canlıya uygulamayı repo sahibi yapar.
2. **Uygulayıcı dağılımı.** E5 kapanışı Claude yapar, kapıyı her zaman Claude tutar. Toplu karar oturumunu Claude ve Fatih tuvalde yürütür. Kabuk + Takvim ikinci tur, E4, E5.5, E6 ve E7 Gemini gece koşusuyla yapılır, sabah kapısı Claude'dadır. Şema hazırlığı ve veri bakımı Claude'dadır.
3. **Claude orkestratör denemesi.** Kabuk + Takvim ikinci tur koşusunda orkestratör Claude ana oturumudur ve `t3 thread start` ile Neon/Hydrogen'i çağırır ([t3-code.md](../agents/t3-code.md)). Takvim uyumu koşusuyla (orkestratör T3) iki sayı karşılaştırılır: bilet başına düzeltme turu ve sabah kapısında çıkan bulgu.
4. **Görev düzenleme E4'te.** Görevin açıklama, tarih ve barem düzenlemesi E4'ün kapsamına girer. Kişi düzenleme, "gelemiyorum"/takas ve bildirim işleri E7'den sonra ayrı istişareye kalır.
5. **Temsilci kendi görevini onaylayabilir.** Temsilcinin kendi bildirdiği görevi kendisinin onaylaması engellenmez; Başkan ve Dekan portalı kullanmıyor, engel puanı onaysız bırakır. Görev kaydında onaylayanın görevin sahibi olduğu "kendi onayı" diye görünür (E4, görev kaydı sayfası); Ş1 değişiklik kaydı gelince orada da izlenir.

## Etki

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Görevler kayıt sayfası (madde 4, E4 kapsamı) |
| Kalıplar | yok |
| Ortak parçalar | yok |
| Değişen kararlar | yok (AGENTS.md "Kim karar verir" satırı değişir) |
| DESIGN.md | yok |

## Alternatives considered

- **Repo sahibi uygular (bugünkü):** bağlamı bilmeyen bir oturumun canlıya dokunması; seçilmedi.
- **Yayında otomatik migration (`prisma migrate deploy` build'de):** push yeterli olurdu ama başarısız bir migration yayını da düşürür ve geri dönüş zorlaşır; risk iştahı düşük; seçilmedi.
- **Neon proje paylaşımı:** kaldırılacağı için seçilmedi.

## Consequences

Şema paketi repo sahibinin zamanını beklemez. Canlıya dokunan adım sayısı aynı kalır ama yanlış dokunma riski artar; geri dönüş noktası ve dry-run kuralı bunu karşılar.

## Migration impact

Repo sahibine tek sayfalık yönerge gider: [yusuta-neon-erisimi.md](../runbooks/yusuta-neon-erisimi.md). AGENTS.md "Kim karar verir" satırı güncellendi.

## Evidence

[Envanter ve sıra](../istisare/2026-12-08-takvim-ikinci-tur/envanter.md) · [Takvim ikinci tur sözleşmesi](../istisare/2026-12-08-takvim-ikinci-tur/sozlesme.md) · ekran listesi §5.
