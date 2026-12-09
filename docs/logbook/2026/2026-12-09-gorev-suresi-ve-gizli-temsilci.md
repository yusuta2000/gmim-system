# 2026-12-09 — Görev kaydında süre, Yusuf için Temsilci etiketi gizlendi

## Context

Yusuf Tarık Mutlu kendi bildirdiği görevlerde "Süre" alanını dolduruyor; onaylayan temsilci bu süreyi görev kaydında göremiyordu. Ayrıca Yusuf tam yetkili (admin) kalıp sistemde Temsilci olarak görünmemek istedi.

## Objectives

- Görev kaydında bildirilen çalışma süresi görünsün.
- `ra8` hesabı her yerde Ar.Gör. görünsün, yetkileri admin olarak kalsın.

## Starting state

`main` = `origin/main` (`2b9107c`). Yerel `node_modules` eksikti (`@ui-sdk/react` yok); `npm install` ile kuruldu (bu makinede bun yok).

## Work completed

- `src/features/tasks/components/task-record.tsx`: sınav dışı görevlerde `hoursWorked` "Süre" satırı olarak görünür; yalnız sayıysa "N saat".
- `src/lib/authorization/roles.ts`: `shownRole(role, id)`; `UNLISTED_TEMSILCI = {'ra8'}` için `admin` → `user` gösterilir. Etiket gösteren 8 yer buna bağlandı; Personel menüsünde bu hesap için "Temsilciliği kaldır" gizlendi.
- Değişiklik günlüğüne "Görev kaydında çalışma süresi görünüyor" kaydı.

## Why these choices were made

Yusuf iki yol arasından "yalnız etiketi gizle"yi seçti: yeni rol ~90 rol kontrolüne dokunurdu ve canlı veri yazımı isterdi. Bu yolda veritabanı değişmez. Bilinen sonuç: temsilcilere giden onay e-postaları/bildirimleri bu hesaba da gider.

## How it was implemented

Önce testler: `task-record.test.tsx` (2 yeni), `matrix.test.ts` (`shownRole`). Düzeltmesiz kırıldıkları, düzeltmeyle geçtikleri görüldü.

## Verification and evidence

- `tsc --noEmit` temiz; `next build` geçti.
- `vitest run`: 3102 geçti, 7 kırık. Aynı 7 test (envanter-sorvey, gezinme-kurali, kalip-uygunlugu, project-docs-validation) değişiklikler stash'lenmiş temiz ağaçta da kırık; bu işle ilgisiz.
- Tarayıcıda gözle kontrol yapılmadı.

## Data, security, and environment impact

Veri yazımı, migration ve sır yok. Rol değişikliği yok; yetki kuralları aynı.

## Commits and deployments

`git push origin main`; repo sahibi Yusuf'un onayıyla.

## Decisions created or superseded

Yok.

## Remaining work and explicit blockers

- Bu makinede önceden var olan 7 kırık test incelenmedi.
- İstenirse onay e-postalarının `ra8`'e gitmemesi ayrı iş.

## Instructions for the next session

Yeni "görünmeyen temsilci" eklemek için `UNLISTED_TEMSILCI` kümesine kişi kimliği eklenir.

## Addenda
