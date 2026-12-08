# T3 Code + Gemini koşu prosedürü — ajan sözleşmesi (ambition Adım 2)

Tarih: 2026-12-08 · İsteyen: Fatih · Tür: iş

## 1. İstenen ve önerim

İstenen: Aralık 2026 boyunca T3 Code'da Gemini (Neon) orkestratörüyle yapılacak bilet koşularının kullanım prosedürü. Kural hafızada değil repoda yaşar.

Önerim: tek runbook (`docs/runbooks/t3-gemini-kosusu.md`). Sabit kısım bir kez yazılır: hazırlık, model tablosu, alt ajan brif şablonu, sert durma, bitti kontrolü, logbook ve sabah kapısı. Her koşunun `YONETIM.md` dosyası yalnız değişen kısmı taşır: dal, spec/ADR yolları, bilet sırası, bilete özel model istisnası, işe özgü sınırlar, ölçüm komutları. `docs/agents/t3-code.md` olgu sayfası olarak kalır; "Kurallarımız" runbook'a gönderir.

## 2. Tür

Yükseklik: aynı akış bu ay birçok kez çalışacak; her koşuda 80 satırı yeniden yazmak hata üretiyor (bkz. 5). Derinlik: koşu öncesi kontrol listesi ve tek kaynak.

## 3. Çıta

- Google SRE runbook/playbook biçimi: amaç, ön koşul, adım, doğrulama, geri dönüş; tek sahip.
- Havacılık ve Gawande'nin kontrol listesi (READ-DO / DO-CONFIRM): kısa, durma noktalı, yalnız ölümcül adımlar.
- Gemide PMS: standart prosedür bir kez yazılır, iş kartı ona atıf yapar.

Aşacağımız yer: bizim belgede her kural geçmiş bir koşudaki gerçek sorundan gelir ve izlenebilir (logbook satırı).

## 4. Ekip ve gerilim

- SRE: tek kaynak, sapmasız. İtiraz: koşu dosyası runbook'a gönderirse orkestratör iki dosya okumak zorunda.
- Orkestratör (Gemini) gözü: AGENTS.md'yi kendiliğinden yükler, diğer dosyaları okur; alt ajan yalnız görev metnini görür → alt ajan brifi şablondan eksiksiz doldurulmalı.
- Hasım: "Prosedür başarısız oldu. Neden?" → (a) koşu dosyası runbook'la çelişti, Gemini koşu dosyasını izledi; (b) şablon fazla soyut, Gemini boşlukları yanlış doldurdu. Önlem: öncelik kuralı yazılı (koşu dosyası yalnız istisna tablosunda runbook'u geçer), şablonda yer tutucular `<…>` açık.

## 5. Ham madde ve doğrulanan iddialar

- Çelişki gerçek: `.scratch/takvim-uyum/YONETIM.md:23` Neon `high`; `.scratch/e5-takvim/YONETIM.md:23` Neon `medium`; yedek deneme biri Carbon (`takvim-uyum:26`), öbürü "Carbon KULLANMA" (`e5-takvim:25`); `docs/agents/t3-code.md:22` yine Carbon yedek. Sonuç: bilet 01–02 high ile koştu (`docs/logbook/2026/2026-12-08-takvim-uyum.md:78`).
- İki YONETIM dosyası büyük ölçüde aynı (`diff`: değişen ~30 satır / 77–94).
- Gerçek sorunlar: port 3000 paralel oturumla meşgul, geçici 3007 (takvim-uyum logbook bilet 01 notu 1); aynı kopyada paralel giriş ekranı değişiklikleri, seçici commit (notu 3); bilinen ortam atlaması `fix-plan.postgres.test.ts`.
- Bildiğim: T3 olguları `docs/agents/t3-code.md` tablosunda; doğrulanmamış model beyanları orada işaretli.

## 6. Yeni bilgi hipotezi

Koşu dosyası ~30 satıra iner; sonraki koşuda model/efor sapması sıfır olur. Ölçü: sonraki koşunun logbook'unda "model düzeltmesi" satırı yok.

## 7. Tasarım

1. `docs/runbooks/t3-gemini-kosusu.md` yaz (runbook biçimi: Purpose, Prerequisites… mevcut `staging-e2e.md` gibi). Bitti: `bun run docs:check` 0 hata.
2. `docs/agents/t3-code.md` "Kurallarımız" → runbook'a gönderme; model satırındaki tekrar kalkar. Bitti: model/efor kuralı repoda tek yerde (`grep -rn "thought_level\|Neon medium" docs`).
3. `docs/INDEX.md` satırı.
4. Koşu dosyası şablonu runbook'un içinde bir bölüm (ayrı dosya yok).

## 8. Ölçü

Hakem: sonraki gerçek koşu (logbook) ve Fatih'in okuması. Tahmin: runbook ≤ 150 satır, koşu dosyası ≤ 40 satır.

## 9. Önerdiğim karar

Koşu dosyası sabit kısmı tekrar etmez, runbook'a gönderir. Öneri: evet.

## 10. Çerçeve dışı

- `.scratch/` altındaki eski YONETIM dosyaları değişmez (tarihsel).
- Hafıza notu (Fatih: yanlış) geri alındı; kural repoda.
- Codex CLI prosedürü ayrı iş.

## Sonuç (2026-12-08)

- Fatih "kaydet, başka oturumlar bulsun; hafıza değil" dedi; karar (koşu dosyası runbook'a gönderir) bu yönde uygulandı.
- Neon'a `t3 thread start … --option thought_level=medium --wait` ile soruldu. Asıl bulgu: `thought_level` verilmezse üst thread'den devralınır, yoksa varsayılan `high`. Takvim uyumunda high'ın kaynağı yönetim dosyasıydı; bu kural ikinci kaynağı da kapatır.
- Ürün: `docs/runbooks/t3-gemini-kosusu.md`; olgular `docs/agents/t3-code.md`; bulma: AGENTS.md "Bulmak" ve `docs/INDEX.md`.
- Çerçeve dışı: T3 Workflows (Labs) ile koşuyu dayanıklı iş akışına bağlamak (sunucu yeniden başlasa da sürer); ayrı iş.
