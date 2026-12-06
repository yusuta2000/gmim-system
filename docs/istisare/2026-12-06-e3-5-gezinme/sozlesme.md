# E3.5 Gezinme denetimi ve kuralı — ajan sözleşmesi (ambition Adım 2)

Tarih: 2026-12-06 · Ana oturum · Tür: iş (derinlik + yükseklik)

**Sonuç satırı.** Hizmet ettiği sonuç: E4–E7 yazılırken kişi/görev/sınav geçişleri kaynağı koparmasın. Ölçü: envanterdeki kopuk geçiş sayısı → 0 ve her geçişi tarayıcıda sınayan tekrar koşulabilir betik. Bu çıktıyla verilecek karar: gezinme kuralı ADR'si (ekran tipi × hedef nesne → açılış biçimi) ve düzeltme biletlerinin sırası.

## 1. İstenen ve önerim

İstenen (ekran listesi E3.5 satırı): koddaki bütün geçişleri rol bazında haritala; tarayıcıda sına (kaynak yerinde mi, dönüş bağlantısı var mı, dönüşte seçim/kaydırma/arama korunuyor mu, kaç ekran değişiyor); kopuklukları iş sıklığına göre sırala; tek spec + toplu bilet + gezinme kuralı ADR'si.

Alanın en iyisinin ayrıca yapacağı:
- **Kural düzyazı değil, tablo olur:** satır = kaynak ekran tipi (Kuyruk, Rehber, Liste ve kayıt sayfası, Takvim, Sıra, Ayarlar, Pencere), sütun = hedef nesne (Kişi, Görev, Sınav, Barem, Duyuru, başka ekran). Hücre = açılış biçimi (yerinde / sayfa + "‹ kaynak" / pencere). Boş hücre yok; E4–E7 spec'i hücreye bakar, yorum yapmaz.
- **Kural koda tek parça olarak girer:** bugün her ekran kendi `href`'ini kuruyor (ör. `person-actions.tsx:54` `calendarHref(person)`). Kök neden tek bir "kişi adresi" yardımcısının bağlamı taşımaması. Düzeltme: geçişi kuran tek fonksiyon (kaynak + hedef → adres + geri etiketi). Böylece E4–E7 kuralı çiğneyemez.
- **Regresyon kilidi:** her geçiş için otomatik kontrol (yürüyüş betiği) — insan bakmadan "0 kopuk" tekrar ölçülür. Bu yükseklik kısmı.
- **Gözden kaçan geçiş türleri:** tarayıcı geri tuşu, derin bağlantı (adresi yapıştırınca aynı yer), yeni sekmede açma (⌘+tık), odak dönüşü (WCAG 2.4.3: geri dönünce odak tıklanan satıra döner), e-posta/bildirim bağlantıları, menü (⋯) işleri, toast içindeki bağlantılar, ⌘K.

## 2. Tür

- **Derinlik:** denetimin kalitesi ölçülür (eksiksiz envanter, her geçişte aynı 6 ölçüt).
- **Yükseklik:** kalıcı kilit (tek geçiş fonksiyonu + yürüyüş betiği) Fatih'i her yeni ekranda "kopukluk var mı" bakmaktan çıkarır.
- Menzil: aşağıdaki çıtalardan (Apple HIG hiyerarşik/düz gezinme, Material "up vs back") yöntem alınır; ayrı bir alan aleti yok.

## 3. Çıta

- **Linear:** Inbox'tan açılan issue sağda, kuyruk yerinde; issue sayfasında "‹ Inbox" ve "1 / 4"; adres seçimi taşır, geri tuşu çalışır; ⌘+tık yeni sekme. (bildiğim)
- **GitHub bildirimleri:** bildirimden PR'a geçiş, dönüşte süzgeç ve okunmuş durumu yerinde. (bildiğim)
- **Material "Up vs Back" / Apple HIG:** "yukarı" hiyerarşide bir üst, "geri" zamanda bir önceki; ikisinin karışması kopukluğun klasik nedeni. (bildiğim)
- Ayrıntılı tarama (beş yol, ortak/farklı noktalar, başarısız örnekler): `.scratch/e3-5-gezinme-denetimi/cita-uygulamalar.md` (yerel).
- Aştığımız yer: Linear kuralını yazılı tablo olarak yayınlamaz ve rol bazında sınamaz; biz her geçişi her rolde betikle sınayıp kilitleriz.

## 4. Ekip ve gerilim

- **Bilgi mimarı (OOUX):** nesne–ilişki tablosundan kuralı çıkarır. İster: tek tutarlı kural.
- **Ürün (iş sıklığı):** `isler.md` sıklığıyla sıralar. İster: en sık işte en kısa yol, gerekirse istisna.
- **Erişilebilirlik:** odak dönüşü, geri bağlantısının adı, ekran okuyucuya ekran değişimi duyurusu.
- **Test mühendisi:** her geçişi betikle sınar; adresin durumu taşımasını ister.
- Gerilim: IA "istisna yok" der, ürün "Onaylar'da kişi yerinde açılsın ama Sıra'da sayfa olsun" der → tablo istisnayı hücre olarak yazar, düzyazıya kaçmaz. Test mühendisi "her durum adreste" der, sadelik "kaydırma konumu adrese girmesin" der → kaydırma oturum belleğinde, seçim/süzgeç adreste.
- **Hasım sorusu — "E3.5 başarısız oldu, neden?"** (a) Envanter yalnız `href`'leri buldu; menü, toast, ⌘K, e-posta bağlantıları kaçtı. (b) Kural "liste ekranında yerinde" gibi muğlak kaldı; E4 "Görevler liste mi kuyruk mu" diye yeniden yorumladı. (c) Düzeltme ekran ekran yapıldı, tek fonksiyon kurulmadı; E5 yine kendi `href`'ini yazdı. Önlem: envanter kaynakları listesi (§5), tablo kuralı, tek fonksiyon + betik.

## 5. Ham madde, yöntem, alet

- Kod (E3 dalı): `.tsx`'lerde 46 dosyada `href`/`<Link`/`router.push` (`git grep` çıktısı, 2026-12-06). Ek kaynaklar: menü öğeleri (`MenuItem` `href`), `RecordContainer backHref/backLabel`, `page-help-content.ts`, e-posta şablonları, ⌘K komutları, bildirim zili.
- Model: `docs/design/urun-temeli/gezinme-modeli.md` §1–§3 (kural 2: "başka nesneye geçiş sayfa geçişidir, kaynak adıyla geri döner").
- Sıklık: `docs/design/urun-temeli/isler.md` (rol × iş, Excel hacmi).
- Yürüyüş koşum takımı: `local-artifacts/olcum/urun-temeli/{harness,lib,walk}.mjs` (Playwright, e-posta maskeli, dokunuş/bağlam sayacı) — yeniden kullanılır.
- Doğrulanmış iddialar:
  - "Takvimini gör" takvime düz adresle gidiyor: `src/features/people/components/person-actions.tsx:54` (E3 dalı).
  - Geri bağlantısı deseni var ama ekran başına elle: `RecordContainer mode="page" backHref backLabel` (`record-container.test.tsx`, `showcase.tsx:189`).
  - Sıra → kişi için yardım metni "‹ Görevlendirme sırası ile aynı yere dönersiniz" diyor (`page-help-content.ts:82`), Fatih ise Personel kişi sayfasına atladığını gördü → metin ile davranış ayrışmış olabilir; yürüyüşte ölçülecek.

## 6. Yeni bilgi hipotezi (tahmin)

- Envanter 40–60 geçiş çıkaracak; bunların ~%25'i (10–15) en az bir ölçütte kopuk.
- Kopuklukların ≥%70'i 2–3 kök nedenden doğacak (bağlamsız kişi adresi, takvim süzgecinin adreste olmaması, geri etiketinin sabit yazılması), ekran başına ayrı nedenden değil.
- En sık kopuk ölçüt "dönünce seçim/kaydırma korunuyor mu" olacak; "dönüş bağlantısı yok" ikinci.

## 7. Tasarım

| Adım | İş | Bitti ölçütü · aletin çıktısı |
|---|---|---|
| 0 | E3 main'e birleşir (ön koşul, ekran listesi E3.5 satırı) | `git log main` E3 commit'lerini içerir; `bun run test` + `bun run build` temiz |
| 1 | Statik envanter: her geçiş = kaynak ekran, rol, tetik (ad, menü, düğme, toast, ⌘K, e-posta), hedef, bugünkü açılış biçimi, geri etiketi | `.scratch/e3-5-gezinme-denetimi/gecisler.csv`; kaynak listesindeki her tür en az bir kez aranmış (arama komutları dosyada) |
| 2 | Yürüyüş betiği: her geçiş × 4 rol (user, admin, baskan, dekan) × 2 genişlik (1440, 375): 6 ölçüt (kaynak yerinde, geri bağlantısı ve adı, dönüşte seçim, dönüşte süzgeç/arama, dönüşte kaydırma, ekran değişimi sayısı) + geri tuşu + derin bağlantı + odak dönüşü | `local-artifacts/olcum/e3-5-gezinme/sonuc.json` ve `ozet.md`; staging verisi, `gmim-dev-main` |
| 3 | Sıralama ve kök neden: kopuklar iş sıklığıyla çarpılır; kök nedene gruplanır | `.scratch/e3-5-gezinme-denetimi/bulgular.md` |
| 4 | Kural ADR'si: ekran tipi × hedef nesne tablosu, boş hücre yok; `gezinme-modeli.md` §3'ü günceller | `docs/decisions/ADR-0029-…md` (numara o an kontrol) |
| 5 | Spec + biletler: tek geçiş fonksiyonu (önce test), yapılmış ekranların düzeltmesi kök nedene göre, yürüyüş betiğinin kalıcılaşması | `docs/specs/2026-12-0x-e3-5-gezinme-kurali.md`, `.scratch/e3-5-gezinme-denetimi/issues/` |
| 6 | Dış okuma: spec'i işi yapmamış bir okur (Sonnet orta efor alt ajan) "E4 yazarı bu tabloyla tek doğru cevaba ulaşır mı" diye sınar | bulgular işlenmiş, spec'te not |

**Skill sırası (spec ve brif için):** `ambition` (bu dosya) → `codebase-design` (tek geçiş fonksiyonunun arayüzü, adım 5) → `better-accessibility` (odak dönüşü, geri bağlantısı adı, adım 2 ve 5) → `modern-web-guidance` (geri tuşu/adres durumu, kaydırma geri yükleme, adım 5) → uygulamada `tdd` → `code-review`. Görsel biçim değişmiyor; değişirse ADR-0027'ye göre `impeccable`.

Alt ajan: adım 1 envanteri Sonnet orta efor (salt okuma); adım 2 betiği ana oturumda ya da Opus orta efor. Modeller açılmadan Fatih'e yazılır (Fable/Astra yok).

## 8. Ölçü

- Tahmin (yukarıda §6) adım 2'den önce yazıldı.
- Hedef: 0 kopuk geçiş; envanterdeki geçişlerin %100'ü betikte; kural tablosunda 0 boş hücre.
- Dış hakem: yürüyüş betiğinin çıktısı (adım 2, düzeltme sonrası tekrar); işi yapmamış okur (adım 6); son göz Fatih.

## 9. Önerdiğim kararlar (Fatih'e ait)

1. **E3'ün önce main'e birleşmesi** (ön koşul). Sıra: ADR-0026 + `next.config.ts` commit'i, ADR-0027 commit'i → E3 dalı main üstüne → birleştirme. Önerim: evet. Push yok.
2. Kural ADR'si görünürlük kuralı değil, gezinme kuralı → ajan yazar, Fatih okur (AGENTS.md "Kim karar verir": geri alınabilir teknik karar). Önerim: Fatih son tabloyu görür.

## 10. Çerçeve dışı

- E3'ten açık sorular: hesap ekranında adalet bilgisi, silme listesi, AGENTS.md "adı, toplamı ve sırası" satırı.
- E4 Görevler "3 / 25" sayfası, E5 takvim gün gün görünümü (kural onlara uygulanır, yapılmaz).
- Görsel biçim değişiklikleri.
