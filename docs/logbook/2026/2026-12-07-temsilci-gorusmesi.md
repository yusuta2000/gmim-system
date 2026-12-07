# 2026-12-07 — Temsilci görüşmesinin ayıklanması ve ürün okuması

## Context

Fatih, GMİM Ar.Gör temsilcisiyle çevrim içi görüştü; ses kaydının dökümünü ve otomatik özetini sohbete yapıştırdı. Döküm kişisel konuşma içerdiği için repoya konmadı. Önceki ürün modeli: [ürün temeli](../../design/urun-temeli/) (2026-12-04), [ekran listesi](../../design/urun-temeli/ekran-listesi.md).

## Objectives

- Görüşmedeki her isteği ve hatayı mevcut bir işe ya da yeni bir kümeye bağlamak.
- Gözlenen kullanımı ürün modeliyle karşılaştırmak (Fatih'in sorusu: amaç, ekran amaçları, ekranlar arası bağ).
- Sıra, istişare soruları ve E'lerden önce grilling sorusuna cevap.

## Starting state

`main` `573fc57`; çalışma ağacında başka işin işlenmemiş satırları (`docs/INDEX.md`, `docs/status/CURRENT.md`: WhatsApp istişaresi; `docs/istisare/2026-12-07-whatsapp-bildirim/`, `docs/istisare/2026-12-07-altyapi-alternatifleri/` izlenmiyor). E3.7 Codex'te `codex/e3-7-sorvey` dalında (`f883419`).

## Work completed

- [İstişare dosyası](../../istisare/2026-12-07-sinan-gorusmesi/sozlesme.md): 17 maddelik tablo (§2), ürün okuması (§11–16), çıtaya erişim, sıra, istişare soruları ve grilling önerisi (§17–20).
- CURRENT.md'ye açık iş satırı; "kendi görevini onaylama" satırı Q3–Q4'ten ayrıldı.
- INDEX.md'ye iki satır; düzeltme defterine bir satır.

## Why these choices were made

- Madde başına dosya:satır ya da kayıt bağı: çift iş açmamak için.
- Takvimin yönetici tarafı: temsilci "kime ne verilir" sorusunu takvimde soruyor; model (gezinme modeli §1) takvimi önce Ar.Gör çizelgesi saymıştı.
- Grilling: `to-spec` skill'i soru sormuyor, yalnız konuşulanı derliyor; boş oturumda açık kararları ajan sessizce verir.

## How it was implemented

Yalnız belge. Kod, veri, şema değişmedi.

## Verification and evidence

- Silme uçları var: `src/app/api/weekly-schedule/route.ts:91`, `src/app/api/exams/route.ts:83`; program silme arayüzde yalnız program listesinde (`src/features/calendar/components/weekly-schedule.tsx:30`).
- Ad düzenleme ucu yok (`researchAssistant.update` araması).
- Barem açıklama alanı var: `prisma/schema.prisma:45`.
- Q3–Q4 kararı: `docs/design/urun-temeli/nesne-haritasi.md` §7 Cevaplar.
- `to-spec` davranışı: mattpocock-skills 1.3.1 `skills/engineering/to-spec/SKILL.md`.
- Planlama araçlarının ücretsiz planları web aramasıyla (istişare §17; fiyatlar satıcıda doğrulanmadı; Planning Center "Matrix" doğrulanmadı).
- `bun run docs:check`: 0 hata.

## Data, security, and environment impact

Yok. Production'a erişilmedi. Döküm ve kişisel ayrıntı repoya girmedi.

## Commits and deployments

Commit Fatih'in onayını bekliyor. Push yok.

## Decisions created or superseded

ADR yok. Önerilen kararlar istişare §9 ve §19'da, Fatih'te.

## Remaining work and explicit blockers

- Fizik 1 teşhisi: production salt okuma sorgusu (Fatih ya da repo sahibi).
- Takvimden program eklerken saat hatası (madde 4): Fatih'in tek cümlelik tarifi.
- Tam ad listesi: temsilciden.
- Ekran listesinin E4–E7 satırlarına aktarma E3.7 birleşince (E3.7 de o satırlara yazıyor).

## Instructions for the next session

Bir E'ye başlamadan önce istişare §18–20'yi oku; aynı oturumda `grill-with-docs` → `/to-spec`. Madde 5–6 için yeniden karar sorma: Q3–Q4 kabul edildi.

## Addenda

### 2026-12-07 — Fizik 1 teşhisi (Gemini) ve takvimden görev silme (sonradan kayda geçirildi)

- Gemini (Antigravity, `@fizik1`) madde 1–2'yi koddan, salt okuma teşhis etti; kod değişikliği ve commit yok. Kayıt repoya yazılmamıştı; bu satır Claude ana oturumu tarafından Gemini'nin pano mesajlarından (`~/.gemini/antigravity/brain/0141e9ad-…/.system_generated/swarm/board.jsonl`, #3 ve #5) aktarıldı.
- Bulgu: takvim `Exam` kayıtlarını ve `/api/calendar/tasks` görevlerini birlikte çizer. Görev ucu yalnız sınava bağlı görevleri eler (kaynak `auto_assigned` ve notta `[SINAV] <id>`). Bağı olmayan gözetmenlik görevleri (Excel aktarımı ya da elle girilmiş) takvimde ayrı kutu olur. En olası açıklama: 1 sınav + 4 bağsız görev = 5 kutu. Kimya'da bağ sağlam. `[SINAV]` işaretini yalnız sınav gözetmen akışı yazar.
- Madde 2 açıklandı: takvimdeki görev kartında yalnız "Aç" vardı, "Görevi sil" yoktu; sınav kartındaki "gözetmeni çıkar" bağsız görevlere dokunmaz. Düzeltme `67c49b3`: takvimden ve başka ekranlardan açılan görev panelinde yöneticiye "⋯ → Görevi sil".
- Açık: hipotez production verisinde doğrulanmadı (salt okuma sorgusu: Fizik 1 tarihindeki gözetmenlik görevlerinin kaynağı ve `[SINAV]` notu). Bağsız görevlerin sınava bağlanması ya da silinmesi (veri düzeltmesi) yapılmadı; Fatih'in kararı.
