# 2026-11-30 — Rol görünürlüğü paketi, AGENTS.md tek rehber, yenileme başlangıcı

## Context

Fatih portalın genel yenilemesini (repo, UX/UI, usability, bug'lar) başlattı. Yerelde giriş için staging bağlantısı repo sahibinden geldi. Kod denetimi Ar.Gör'ün başkalarının verisini görebildiğini gösterdi.

## Objectives

Yerelde staging ile çalışabilmek; kararları ADR'ye bağlamak; rol görünürlüğü açıklarını kapatıp canlıya almak; ajan rehberini tek dosyaya indirmek; tasarım yönünü başlatmak.

## Starting state

`main` = `0962ea1`, temiz. `.env` yoktu, yerel giriş çalışmıyordu.

## Work completed

- Staging: `.env.local` (gitignored); 7 `.test` hesabın yalnız şifresi yenilendi (veri silinmedi); `scripts/seed-staging-demo.ts` ile demo veri (14 kişi, 118 görev, 4 sınav, 3 duyuru).
- Repo içi skill'ler `.claude/skills/` (gitignored; `KAYNAKLAR.md`): impeccable, hallmark, ui-sdk, Emil Kowalski seti, modern-web-guidance.
- Görünürlük matrisi, ADR-0002…0005, güvenlik spec'i.
- Paralel oturumlar: G1–G6 (güvenlik), AGENTS.md (ADR-0005), tasarım yönü (sürüyor; dalı `claude/tasarim-yonu-0ddfb0`, commit Fatih'in 4 kararını bekliyor).

## Why these choices were made

Kurallar API'de uygulanır, çünkü arayüzde gizlenen veri ağ yanıtında görünür. Staging sıfırlaması yerine yalnız şifre güncellendi: en az yıkıcı yol. Süreç ADR-0003 ile hafifletildi (yan proje).

## How it was implemented

G1 sınavlar yalnız kendisininki; G2 Takvim ekranı; G3 `/api/assistants` yalnız yönetici; G4 parola sütunları yanıtlardan çıktı; G5 daimi görev sahiplik kontrolü; G6 Puan Tablosu (aktif kişiler, yalnız kendi dökümü); ortak `isManager` (`src/lib/authorization/roles.ts`); Ar.Gör ana sayfasında eksik gözetmen sayısı gizlendi. CLAUDE.md kaldırıldı, doğrulayıcı AGENTS.md'yi tek rehber kabul ediyor.

## Verification and evidence

- `main` 548a1c3: `bun run test` 48 dosya / 255 test, `tsc`, `eslint`, `docs:check` 0 hata, `next build` başarılı.
- Vercel: `itudfportal-staging` ve production (`my-project`) = success.
- Dağıtılmış staging'de: Ar.Gör sınav listesi yalnız GMI 211 (1 gözetmen: kendisi), Temsilci 3 sınav; `/api/assistants` Ar.Gör 403 / Temsilci 200; bildirim yanıtında `password`/`passwordHash` yok; Puan Tablosu Ar.Gör'e 10 aktif kişi, döküm yalnız kendi satırında.
- Ölçüm: Neon us-east-1'e İstanbul'dan sorgu ~135 ms; yerel API 650–900 ms; oturum kontrolü ~260 ms.

## Data, security, and environment impact

Production verisine yazılmadı. Staging'e demo veri ve 7 hesap şifresi yazıldı. Git geçmişinde (eski 5 dosya) staging dışı bir Neon parolası var; güncel ağaç temiz. Rotation repo sahibinde.

## Commits and deployments

`798f3ef`, `036ed31`, `e37a546` (AGENTS.md birleştirme), `925312e`, `548a1c3` (G1–G6 birleştirme); push `0962ea1..548a1c3` → Vercel success.

## Decisions created or superseded

ADR-0002, ADR-0003, ADR-0004, ADR-0005 (uygulandı). ADR-0006 tasarım dalında.

## Remaining work and explicit blockers

- Repo sahibi: production Neon parola rotation; eski `password` sütunu kontrolü; Vercel/Neon bölgesi (fra1/eu-central-1) kararı.
- Giriş güvenliği (pasif kişi girişi, oturum iptali, deneme sınırı, şifre uzunluğu), Next.js 16.2.11 yaması: ayrı spec.
- Tasarım: Fatih'in 4 kararı → ADR-0006 → faz 0 (Sonner bağlı değil: hata mesajı görünmüyor), Ar.Gör telefonda gelen görev akışı önceliği.

## Instructions for the next session

Kararları yeniden sorma: ADR-0002…0006. Spec önce, skill sırası zorunlu (ADR-0003 #6). Yerel çalışma staging ile (`AGENTS.md` "Yerel çalışma").

## Addenda

Yok.
