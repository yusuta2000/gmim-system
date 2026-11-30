# ADR-0003 — Hafif çalışma ve yayın düzeni

**Status:** Accepted

**Date:** 2026-11-30

## Context

Portal resmi olmayan, iş kolaylaştırmak için yapılmış bir yan proje. Fatih 2026-11-30'da süreç fazlalığını (çoklu staging rol turu, duyuru, ayrıntılı yayın töreni) ve aynı soruların tekrar sorulmasını eleştirdi.

## Decision

1. **Yayın = `git push origin main`.** Vercel canlıyı ve staging'i kendiliğinden yayınlar. Push öncesi: `git pull origin main` → ilgili testler + `next build` → Fatih onayı → push. `--force` yok. Push sonrası GitHub commit durumundan Vercel sonucuna bakılır. Ek tören yok.
2. **Arkadaşa (repo sahibi) haber:** yalnız büyük bir parçaya başlamadan önce tek satır.
3. **Duyuru yok.** Değişiklikler kullanıcılara ayrıca duyurulmaz.
4. **Paralel çalışma:** birbirinin dosyasına dokunmayan işler ayrı oturumlarda paralel yürür; bu oturum ana oturumdur (koordinasyon, birleştirme, karar kaydı).
5. **Kararlar ADR'ye yazılır,** verildiği anda. Kayıtlı karar tekrar sorulmaz.
6. **Her spec ve oturum brifi "Skill sırası" bölümü taşır:** hangi skill, hangi adımda, hangi sırayla çağrılacak (ör. fable-mode → tdd → codebase-design → code-review; tasarımda impeccable init → critique/audit → hallmark audit → Emil motion skill'leri). Skill'i anmak yetmez, çağrılır.
7. **Veritabanı yapısı değişmez** (canlı migration arkadaşta). Yerel çalışma staging (`e2e-staging`) ile.

## Alternatives considered

Her push sonrası 4 rolle staging turu ve çok aşamalı yayın: bu projenin ölçeğine fazla.

## Consequences

Daha hızlı ilerleme. Risk: canlıya doğrudan çıkış; testler + build bu riski karşılar.

## Migration impact

Yok (süreç kararı).

## Evidence

Fatih'in 2026-11-30 grilling cevapları (S6, S7, S8).
