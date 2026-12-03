# Renk stilleri ve koyu tema: istişare (improve-ui renk turu, 2026-12-04)

Durum: istişare. Kod değişmedi; Fatih'in iki kararı bekleniyor.

1. **İstenen ve önerim.** Fatih: farklı renk stilleri öner, koyu temayı iyileştir. Önerim: koyu temadaki anlam kaybını önce kapat (5 değer düzeltmesi, tek dosya), sonra stil seçimi; tema sistem ayarını izlesin.
2. **Tür.** Derinlik: renk sistemi ölçülür ve çıtaya göre kurulur.
3. **Çıta.** Linear (açık: `docs/design/linear-referans/README.md`; koyu: aynı README'nin "Koyu tema" bölümü, bugün ölçüldü). Aştığımız yer: koyuda durum renkleri bölüm tonunda ve 4.5:1 üstü kanıtlı.
4. **Gerilim.** Renk (yeni görünüş) ↔ ürün kimliği (ADR-0006: GMİM camgöbeği). Hasım sorusu: "Yeni stil seçildi, kimse fark etmedi; koyu tema hâlâ kötü" → bu yüzden koyu düzeltmeler stil kararından bağımsız ve önce.
5. **Kanıt.** `globals.css` `.dark` bloğu: 18 satır "koyu karşılık yok". Koyu ölçüm `local-artifacts/olcum/2026-12-04-renk-koyu/olcum.json`: 80 satır, axe 0, taşma 0; 36/80 ekranda koyuda daha az yazı rengi (açık 380 → koyu 289). Kontrast hesabı: scratchpad `paletler.mjs` (OKLCH → sRGB → WCAG), bütün öneri çiftleri ≥ 4.5 (kenar ≥ 3).
6. **Yeni bilgi hipotezi.** Koyu temanın asıl sorunu kontrast değil anlam kaybı; axe bunu göremez. Ölçüt: "ekran başına yazı rengi sayısı koyuda açıktan az olmamalı".
7. **Tasarım.** (a) K1–K5 değer düzeltmesi → aynı ölçüm, renk sayısı koyu ≥ açık; (b) stil → DESIGN.md + token; (c) tema seçimi → `theme.ts`, ilk boyama betiği, hesap menüsü, test.
8. **Ölçü.** Tahmin: K1–K5 sonrası koyu renk sayısı 289 → ≥ 380, axe 0 kalır. Hakem: ölçüm betiği + sarsma testi + işi yapmayan görsel inceleme ajanı.
9. **Kararlar (Fatih).** 1) Renk stili: Bugün / A Camgöbeği tek aile (önerim) / B Sıcak kâğıt-petrol / C Lacivert / D Mürekkep (ana düğme siyah, bölüm rengi küçük işaretlerde; Fatih istedi, ADR-0006 madde 6 ve 8 ile çelişir). 2) Tema: Bugünkü / üç seçenek, ilk açılış sistem (önerim) / üç seçenek, ilk açılış açık.
10. **Çerçeve dışı.** `ui/toast.tsx` ve `hooks/use-toast.ts` hiçbir yerden kullanılmıyor (silme ayrı onay). Açık temada 8 renk sRGB dışında (LOW, stil işinde düzelir).
