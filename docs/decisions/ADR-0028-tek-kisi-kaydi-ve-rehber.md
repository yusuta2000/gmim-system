# ADR-0028 — Tek kişi kaydı ve Personel rehberi

**Status:** Accepted; madde 2 ve 3 [ADR-0029](ADR-0029-kayit-kaynak-ekranda-acilir.md) ile değişti (2026-12-06): kişi kaydı basıldığı ekranın içinde açılır, menü değişmez; geri ve kapat kaynağa döner. Madde 1 (tek kişi kaydı, `/people/<id>`) kaynaksız açılış adresi olarak kalır.

**Date:** 2026-12-05

## Context

Bir kişinin kaydı nereden açıldığına göre dört ayrı kapta görünüyordu: Görevlendirme sırasının altındaki sayfa (masaüstünde yan panel), Personel'deki ayrı sayfa, görev kaydındaki addan açılan önizleme paneli ve Temsilci gelen kutusundaki önizleme paneli. Kayıt son 5 görevi gösteriyor, "Tümü" Görevler ekranına geçip kayıttan kopuyordu. Ar.Gör başkasının kaydında Görevlendirme sırasındaki adalet bilgisini (ADR-0023) göremiyordu ve Personel kişi sayfası Ar.Gör'ü Görevler'e yönlendiriyordu. Gezinme modeli (§1 "Rehber", §2 "Nesne başına tek kayıt", §3) bunun yerine tek kayıt ve rehber istiyor. E3 spec'i: `docs/specs/2026-12-05-e3-kisi-kaydi-ve-rehber.md`. Fatih onayı: 2026-12-05.

## Decision

1. **Tek adres.** Kişi kaydının tek adresi Personel'deki kişi sayfasıdır (`/people/<id>`). Kişi bağlantısı üreten ortak yardımcı bu adresi verir. Görevlendirme sırası altındaki eski kişi adresi ve her ekrandaki kişi önizleme adresi (`peek=person:`) yeni adrese yönlenir; bölüm parametresi korunur.
2. **Kişi için önizleme paneli yok.** Kişi adına basmak her yerde sayfa geçişidir: Görevlendirme sırası, görev kaydındaki Kişi ve Atayan, Onaylar'daki bildirim, sınav kaydı, takvim kartı, gelen kutusu. Ad üzerine gelince açılan önizleme kartı kalır. Görev ve sınav önizlemeleri E4'e kadar kalır.
3. **Kaynağa dönüş.** Kişi bağlantıları kaynağa dönüş kaydı taşır. Geri bağlantısı kaynağın adını söyler ("‹ Görevlendirme sırası", "‹ Burak'ın bildirimi"); dönünce kaynakta seçim ve kaydırma yerinde kalır. Kaynaksız açılışta geri yolu yöneticide "‹ Personel", Ar.Gör'de "‹ Görevlendirme sırası".
4. **Ar.Gör aynı adresi açar.** Kayıt tam sayfa açılır; Personel listesi Ar.Gör'e çizilmez ve liste rotası yönetici kuralını korur. Gezinmede kişi sayfası Ar.Gör için Görevlendirme sırası kalemine, yönetici için Personel'e bağlanır.
5. **Personel bir rehberdir.** Geniş pencerede ve farede (ADR-0024 madde 1 ve 8'in kuyruk yerleşimi ve yan yana kuralı) solda kişi listesi, sağda seçili kişinin kaydı. Seçim adres yolundadır; yan yana düzende değiştirilerek yazılır, dar pencerede geçmişe eklenir. Liste sırası: aktif Ar.Gör ve Temsilci, Bölüm yönetimi, pasif kişiler.
6. **Kayıtta adalet bilgisi ve bütün görevler.** Başkasının kaydında puan, sıra, eşit paydan sapma, bu dönemki görev sayısı ve son görev tarihi görünür; değerler Görevlendirme sırasındakiyle aynı kaynaktan gelir. Yönetici ve kişinin kendisi bu dönemin bütün görevlerini kayıtta görür; "Tümü (N)" kaydın içinde açılır (E1'in görev listesi parçası, kişi kipi).
7. **Görev listesinde yetki.** Ar.Gör başka bir kişinin dönem görevlerini isterse 404 alır (önceden kendi görevleri 200 ile dönüyordu).

## Alternatives considered

- **Önizleme panelini kişi için de korumak (ADR-0022).** Seçilmedi: aynı kişi iki kapta iki içerikle görünmeye devam ederdi; gezinme modeli §1 Peek'i kaldırıyor.
- **Kişi kaydını Görevlendirme sırasının altında tutmak (`/points/<id>`).** Seçilmedi: yönetim işleri ve rehber Personel'de; Ar.Gör'ün de aynı adresi açması tek adresi Personel'de tutmayı yeterli kılıyor.
- **Seçimi sorguda tutmak (`?kayit=`, Onaylar gibi).** Seçilmedi: kişinin zaten bir sayfa adresi var; seçim yolda olunca paylaşılan bağlantı ve tek adres aynı şeydir.

## Consequences

- Kişi kaydı her yerden aynı adreste ve aynı bölümlerle açılır; "dört biçim" tek biçime iner.
- Eski kaplar (Görevlendirme sırası kişi sayfası, Peek'teki kişi gövdesi) ve özet ucundaki son 5 görev alanı kullanılmaz kalır; silme listesi Fatih'e önerilir.
- Kayıt bölümlerinin görsel biçimi ADR-0027'ye göre uygulamada seçilir.

## Migration impact

- Şema değişmez. Kişi özeti ucu ve dönem görevleri okuması genişler; görünürlük matrisi güncellenir.
- Eski bağlantılar yönlendirmeyle çalışmaya devam eder.
- [ADR-0022](ADR-0022-personel-kaydi-ve-bagli-gorev.md) bu kararla geçersizdir. [ADR-0024](ADR-0024-onaylar-kuyruk-tipi.md) madde 2 kişi için kapanır.

## Evidence

- Spec: `docs/specs/2026-12-05-e3-kisi-kaydi-ve-rehber.md`
- Gezinme modeli: `docs/design/urun-temeli/gezinme-modeli.md` §1–3
- Ölçüm: `local-artifacts/olcum/e3-once/`, `local-artifacts/olcum/e3-sonra/` (yerel, gitignored)
