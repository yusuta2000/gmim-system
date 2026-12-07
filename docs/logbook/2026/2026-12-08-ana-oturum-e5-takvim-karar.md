# 2026-12-08 — Ana oturum: E5 Takvim kararı, spec ve gece koşusu hazırlığı

## Context

Fatih E4'ü kararlaştırmak için başladı; E5'in E4'ün önüne alındığını hatırlattı. Temsilci görüşmesinden sonra takvimin uygulamanın merkezinde olduğu anlaşıldı. Uygulayıcı Gemini (T3 Code orkestratörü), gece ve insansız.

## Objectives

E5 Takvim'in amacını, eksenini ve görünüşünü Fatih'le kararlaştırmak; spec ve biletleri yazmak; dış gözden geçirmek; gece koşusunu hazırlamak.

## Starting state

main `278ebb8`; E3.7 `codex/e3-7-sorvey` dalında, birleşmemiş; ekran listesinde sıra E3 → E4.

## Work completed

- E4 istişaresi beklemeye alındı; E5 öne alındı (ekran listesi §5).
- Gemini'nin Fizik 1 teşhisi ve `67c49b3` (takvimden açılan görevde "Görevi sil") temsilci görüşmesi logbook'una işlendi.
- Takvimin amacı Fatih'le kuruldu: "işi dağıtırken kimin ne zaman müsait olduğunu göstermek". Eksen kararı ADR-0039.
- Çıta: When I Work, Planning Center Matrix, Deputy, Google Takvim; ekran görüntülerine bakılarak (`cita.md`, `cita-acilis.md`).
- Görünüş: üç tur (tuval, taslak, gerçek parçalarla geliştirme prototipi `/calendar/prototip`); renk ölçümü ve skill incelemesi (`skill-incelemesi.md`).
- Spec `docs/specs/2026-12-08-e5-takvim.md`, 14 bilet ve yönetim brifi `.scratch/e5-takvim/`; Sonnet dış gözü (`dis-goz-spec.md`) sonrası revizyon (§24).
- Gemini'nin `.agents/skills/` klasörüne eksik 10 skill bağlandı (yerel, git dışı).
- Ders planı (53 zorunlu ders) ve Ar.Gör tam adları alındı (ad listesi `.scratch/tam-adlar/`, git dışı).
- Gezinme kuralı testi düzeldi (`67c49b3`'ün ikinci `router.replace` satırı SERBEST'e gerekçesiyle).
- E3.7 main'e birleşti; ADR numara çakışmaları çözüldü; dal ve çalışma kopyaları silindi (Fatih: "maine taşı dalı sil").

## Why these choices were made

Amaç kişi × zaman sorusu olduğu için yönetici görünümü kişi odaklı; Ar.Gör'de tek kişi olduğu için olay odaklı. Yeni sunucu ucu yerine var olan dört uç: görünürlük kuralı değişmez. Gemini metin seçiminde zayıf olduğu için kullanıcı metni spec'te harfiyen.

## How it was implemented

Belge ve karar işi; kod yalnız test listesi düzeltmesi. Prototip git dışı (`.git/info/exclude`).

## Verification and evidence

`bun run docs:check` 0 hata; gezinme kuralı testi 4/4; birleştirme sonrası test ve build sonuçları aşağıdaki ekte.

## Data, security, and environment impact

Veritabanına yazılmadı. Production'a bağlanılmadı. Fizik 1 için salt okuma sorgusu yazıldı, staging'de salt okuma işlemde denendi.

## Commits and deployments

Push yok. Commit'ler main'de; listesi ekte.

## Decisions created or superseded

ADR-0039 (takvim ekseni). E3.7'nin ADR'leri yeniden numaralandı: ADR-0040 (Sıra ilk kişiyle açılır), ADR-0041 (giriş kapağı başlık ölçeği).

## Remaining work and explicit blockers

- Gece koşusu: Gemini 14 bileti `e5-takvim` dalında uygular.
- Fizik 1 verisinin doğrulanması (salt okuma sorgusu, Fatih ya da repo sahibi).
- Görev saati alanı şema paketine yeni madde.
- `learn-taste` bu oturumun düzeltmeleriyle (Fatih çağırır).

## Instructions for the next session

Gemini koşusunun logbook'unu (`docs/logbook/2026/2026-12-08-e5-takvim.md`) ve "Karar notu"larını oku; Claude kapısı: `code-review`, `hallmark`, `better-writing` (metin tablosu), kanıt kapısı; değişiklik günlüğünü yaz.

## Addenda
