# Tasarımı uygulamaya geçirme ve kodu iyileştirme: iş sözleşmesi (ambition Adım 2)

**Tarih:** 2026-12-01 · **Tür:** iş (Fatih "uygula" dedi; gece boyunca yok, kararlar öneriyle alınır, sabah sorulur) · **Dal:** `claude/tasarim-yonu-0ddfb0`

## 1. İstenen ve önerim

**Fatih (2026-12-01):** tuvaldeki tasarım "güzel oldu". Bunu bütün uygulamaya eksiksiz uygula; kodu kırmadan 10 kat iyileştir (birden fazla AI çalıştı: kırıklar, fazlalıklar, gereksizlikler, eksikler var); tuvalde olmayan ama uygulamanın işleyişinde olan şeylere dikkat et. Önce spec, sonra Sonnet dış göz, sonra sıralı alt ajanlarla uygula; her adımda commit ve push; her adımda review; mattpocock skill'leri, modern-web-guidance (Google) ve ui-sdk uygun yerde.

**Alanın en iyisi burada istenmeyen neyi yapardı:**
- Önce **kodun gerçek haritasını** çıkarır (rota, bileşen, uç, test, ölü kod, çift kod) ve tasarımı bu haritaya eşler; tuvaldeki 9 ekranı kopyalamaz, uygulamadaki 20'yi aşkın ekranın her birine aynı parçaları uygular.
- Görsel değişikliği **davranış testleriyle kilitler**: önce mevcut davranışı yakalayan test, sonra değişiklik (karakterizasyon testi). "Kodu kırmadan" bunun ölçüsüdür.
- Tasarım parçalarını **tek yerde** yazar (`src/components/design-system/`), ekranlar bunları dizer; tuvaldeki tek kaynak kuralının kod karşılığı.
- Yayını **geri alınabilir** tutar: her adım kendi dalında commit + push; canlıya (main) birleştirme sabah Fatih'in bakışından sonra.

## 2. Tür

**Derinlik** (ana): tasarımın eksiksiz ve doğru uygulanması, kodun ölçülebilir iyileşmesi. **Yükseklik** kısmen: her faz aynı döngüyle (uygula → test → review → commit) yürür; döngü spec'te yazılı kalır, sonraki işler de kullanır.

## 3. Çıta

- **Linear** web ve mobil (ADR-0006 madde 6): tek kabuk, Inbox / Triage / Peek, yoğun satır, anında sekme geçişi.
- Kod tarafında **"strangler" yöntemiyle kademeli değiştirme** (Martin Fowler): eski ekran yeni parçalarla parça parça değişir, her adımda build ve testler geçer.
- **Bizim farkımız:** her ekranın rol görünürlüğü (ADR-0002) API'de testle kilitli; tasarım parçaları hem tuvalde hem kodda aynı adla (odak kartı, satır, kayıt ızgarası, ay ızgarası, puan satırı) yaşar.

## 4. Ekip ve gerilim

- **Ön yüz mühendisi:** parçaları bir kez yazar, ekranları dizer.
- **Test mühendisi:** önce karakterizasyon ve rol testleri; "kırılmadı" kanıtı.
- **Kod denetçisi:** ölü kod, çift mantık, kırık akış; silme önerisi listeyle.
- **Hareket ve erişilebilirlik:** Emil süreleri, odak, klavye, 44 px hedef.

Gerilimler: denetçi "sil" der, test mühendisi "önce test" der → silme yalnız testle kanıtlanmış kullanılmayan kodda. Ön yüz "hepsini yeniden yaz" der → strangler: ekran ekran, her adım yayınlanabilir.

**Hasımın sorusu: "Başarısız oldu. Neden?"** (1) Tasarım yalnız 9 tuval ekranına uygulandı, yönetim ekranları eski kaldı. (2) Görsel değişiklik bir rolün görünürlüğünü bozdu. (3) Ajanlar aynı parçayı her ekranda yeniden yazdı. (4) Gece boyunca canlı site kırıldı. Önlemler: ekran envanteri ve kapsam tablosu; rol testleri; parça kütüphanesi ilk faz; dalda push, main sabah.

## 5. Ham madde, yöntem, alet

- Tasarım: `DESIGN.md`, `docs/design/prototip-brifi.md` §9, tuval sürüm 33 kaynakları `docs/design/tuval/`.
- Kod: `src/app/(portal)/*` (announcements, calendar, dashboard, people, points, tasks, management/{absence, approvals, categories, import, periods, reports}), `src/features/*`, `src/components/{app-shell,navigation,design-system,ui}`; 94 `.tsx`, 48 test dosyası (2026-12-01 sayımı).
- Aletler: `bun run test`, `bun run typecheck`, `bun run lint`, `bun run build`, `bun run docs:check`; Playwright ölçüm betikleri `docs/design/olcum/`; `modern-web-guidance legacy-scan`; impeccable detect; Hallmark sloplint; staging verisiyle yerel dev.
- Bildiğim: Next.js 16 App Router, React 19, shadcn/Radix, Sonner bağlı değil (eleştiri bulgusu 1).

## 6. Yeni bilgi hipotezi (tahmin)

Kod denetimi, kullanılmayan bileşen ve yardımcıların toplam `.tsx` dosyalarının %15–25'i kadar olduğunu ve en az 3 ekranın aynı işi (durum etiketi, tarih biçimi, kişi adı) ayrı ayrı yazdığını gösterecek. Parça kütüphanesine geçişte toplam ön yüz satır sayısı azalacak.

## 7. Tasarım (adımlar ve bitti ölçütleri)

| # | Adım | Ajan | Bitti ölçütü |
|---|---|---|---|
| 0 | Tasarım işini commit + push | ana oturum | `git log` ve `origin/claude/tasarim-yonu-0ddfb0` |
| 1 | Kod denetimi ve ekran envanteri | Opus orta | `docs/design/2026-12-01-kod-denetimi.md`; test/typecheck/lint/build çıktıları |
| 2 | Spec taslağı (fazlar, kabul ölçütleri, skill sırası) | Opus orta | `docs/superpowers/specs/2026-12-01-tasarim-uygulama-ve-kod-iyilestirme.md` |
| 3 | Dış göz | Sonnet orta | spec'e "Dış göz" bölümü; düzeltmeler işlendi |
| 4..n | Fazlar (spec'teki sırayla) | uygulayıcı Opus orta → gözden geçiren Sonnet orta | her fazda test + typecheck + lint + build geçer; review bulguları kapalı; commit + push |
| son | Kontrol, logbook, CURRENT, INDEX, changelog | ana oturum + Sonnet | `docs:check` 0 hata; sabah için karar listesi |

## 8. Ölçü

- **Tahmin:** spec 6–9 faz; gece 3–5 faz biter. Test sayısı artar (≥ +30). Ekranların hepsi yeni parçalara geçer.
- **Hedef:** her faz sonunda test, typecheck, lint, build yeşil; rol testleri (Ar.Gör'ün başkasının dökümünü görmemesi vb.) geçer; impeccable detect ve sloplint değişen ekranlarda temiz; eleştiri belgesindeki P0/P1 bulgular kapanır.
- **Dış hakem:** test paketi ve build; her fazı yazmayan Sonnet gözden geçiren (mattpocock `code-review`); sabah Fatih'in Vercel önizlemesine bakışı.

## 9. Önerdiğim kararlar (sabah Fatih'e)

1. **Push hedefi:** her adım `origin/claude/tasarim-yonu-0ddfb0` dalına push edilir; canlıya (main) birleştirme sabah, Fatih önizlemeye baktıktan sonra. Öneri: evet (gece canlı siteyi kullanan ~20 kişi var; dal push'u geri alınabilir).
2. **Repo sahibine haber** (AGENTS.md madde 5): sabah Fatih iletir.
3. Spec'in açtığı diğer kararlar spec'in "Kararlar" bölümünde, her birinde öneriyle.

## 10. Çerçeve dışı

- Veritabanı şeması değişikliği (migration): gerekiyorsa spec'te öneri olarak kalır, uygulanmaz (AGENTS altın kural 4).
- Production verisine yazma: yok.
- Koyu tema: tasarım dilinde var, uygulama fazlarından sonra.
