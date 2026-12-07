# ADR-0004 — Arayüz yenilemesi: araçlar ve yön

**Status:** Accepted; Değişti: ADR-0006, madde 6 (madde 4: referans artık yalnız Linear); ADR-0029, madde 2 (madde 5: önizleme ve açılış biçimi ekran tipine bağlı); ADR-0031, madde 1 (madde 6: tuval otoritesi kalktı)

**Date:** 2026-11-30

## Context

Fatih portalın tasarımını, akışını, hareketlerini ve kullanılabilirliğini yenilemek istiyor. Birçok tasarım skill'i ve kütüphane önerildi.

## Decision

1. **Proje zaten React** (Next.js 16 + React 19 + TypeScript); geçiş yok.
2. **Repo içi skill'ler** (`.claude/skills/`, gitignored, kaynak/commit `.claude/skills/KAYNAKLAR.md`): impeccable (ana tasarım otoritesi), hallmark (denetim), ui-sdk, Emil Kowalski seti (emil-design-eng, find-animation-opportunities, animate, review-animations, choreograph, ask-sonner, break-ui, animation-performance). Taste-skill kurulmaz (Hallmark ile örtüşür); awwwards/site-clone/3D/canvas-video repoları kurulmaz.
3. **vercel-labs/ui (`@ui-sdk/react`) kullanılacak:** kademeli, yeni ve yenilenen bileşenlerde; sürüm sabitlenir (beta).
4. **Referans:** awesome-design-md içinden linear.app, notion, raycast, vercel.
5. **Gezinme:** Notion gibi bağlantılı içerik + yerinde önizleme (her ad/kayıt tıklanabilir; üzerine gelince/tıklayınca önizleme, "aç" ile sayfaya geçiş). Rol bazlı: yalnız görme yetkisi olan veri açılır (ADR-0002). ⌘K arama bu kararın parçası değildir.
6. **Taslak tuvali:** Fatih'in "Canvas"ı; tasarım taslakları tuval üzerinde.
7. **Modern Web Guidance** (GoogleChrome/modern-web-guidance; Chrome/Edge/Firefox/MDN; repo içi skill, 2026-11-30 Fatih onayı): tarayıcının kendi özellikleri, hız (INP, önyükleme), erişilebilirlik ve tarayıcı desteği için başvuru; `legacy-scan` repo temizliğinde salt-okunur tarama. **İş bölümü:** bileşen davranışı (klavye, odak, açılır pencere) ui-sdk'dan; tarayıcı özelliği, CSS, hız ve destek kararları Modern Web Guidance'tan. Rehberler skill klasöründe yerel; `npx modern-web-guidance@latest` arama komutu paketi her çağrıda indirir.

## Alternatives considered

Tüm repoları kurmak: tutarsız estetik ve gürültü. Radix'i tek seferde UI SDK ile değiştirmek: canlıda kırılma riski.

## Consequences

Tek tasarım otoritesi (impeccable) tutarlılık sağlar. UI SDK beta olduğu için sürüm güncellemesi bilinçli yapılır.

## Migration impact

Kod kademeli değişir; veritabanı değişmez.

## Evidence

[`2026-11-30-portal-yenileme-istisare.md`](../superpowers/specs/2026-11-30-portal-yenileme-istisare.md)

## Addenda

- **2026-12-03, madde 3a (Fatih kararı):** `@ui-sdk/core` ve `@ui-sdk/react` bugün kuruldu, ikisi de tam sürümle `0.1.0-beta.23` (`^` yok). 1 Aralık spec'inin karar 8'indeki "iki hafta bekle" önerisi bu kararla kalktı; beta riski kabul edildi. Paketin şartı için `@types/react` 19.3.3'e çıktı. İlk geçen parçalar takvimin kartı (Popover), telefon kartı (Drawer) ve gözetmen seçicisidir: [`2026-12-03-ui-sdk-takvim-gecis-spec.md`](../superpowers/specs/2026-12-03-ui-sdk-takvim-gecis-spec.md). Sürüm yükseltmesi ayrı ve bilinçli bir adımdır.
