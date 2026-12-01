# Giriş ekranı yenileme — istişare (ajan sözleşmesi)

**Tarih:** 2026-12-01 · **Tür:** iş (tasarım) · **Durum:** Fatih'in onayını bekliyor

## 1. İstenen ve önerim

İstenen: `/` giriş ekranı "Awwwards gibi", animasyonlu, Hallmark'tan yararlanarak. Bugün: başlık + alt başlık + iki alan + düğme, boş tuval (`src/app/portal-client.tsx`).

Alanın en iyisinin istenmeden yapacağı:
- Hareketi süs değil **kimlik** yapar: deniz fakültesine ait tek bir motif (deniz haritasındaki derinlik eğrileri gibi ince, yavaş kayan çizgiler), bölüm rengiyle boyanır. GMİM ↔ DUİM geçişinde motif rengi yumuşakça değişir.
- Formu bekletmez: alanlar ilk karede kullanılabilir; giriş hareketi ≤ 600 ms ve yalnız `opacity`/`transform`.
- Girişin kendisini anlatır: düğme basılınca yükleniyor durumu, hata alanın altında hafif sarsıntıyla, başarıda ekran Ana Sayfa'ya kesintisiz geçer (View Transitions).
- Azaltılmış harekette motif durur, yalnız 150 ms opaklık kalır (DESIGN.md Motion).
- Telefon (390 px) ve masaüstü (1440 px) aynı ürün: masaüstünde iki sütun (solda motif + ad, sağda form), telefonda üstte kısa motif şeridi, form ilk ekranda.

## 2. Tür

**Derinlik.** Tek ekran, çok iyi yapılsın. Yükseklik yok (akış zaten var). Menzil: kartografi (deniz haritası izobat çizgileri) motif kaynağı olarak.

## 3. Çıta

- Linear giriş ekranı (ADR-0006 tek referans): sade form, karanlık/aydınlık, tek vurgu.
- Vercel / Stripe giriş ekranları: hafif, sürekli arka plan hareketi, form anında kullanılır.
Aştığımız yer: motif alanın kendi verisinden (deniz) gelir ve bölüm rengini taşır; azaltılmış hareket ve 390 px çıtadakilerden daha sıkı ölçülür.

## 4. Ekip ve gerilim

- Marka/hareket (Hallmark, Emil): ilk izlenim, tek imza hareketi.
- Hız (PRODUCT ilke 1, ADR-0006 madde 3c "giriş ve ilk açılış"): LCP ve etkileşime hazır olma süresi kötüleşmemeli.
- Tasarım sistemi (DESIGN.md:462): "Sayfa yüklenirken orkestre giriş animasyonu kullanma." Doğrudan çatışma → Fatih kararı (§9).
- Erişilebilirlik: kontrast motif üstünde 4.5:1, odak görünür, azaltılmış hareket.

Hasım sorusu — "başarısız oldu, neden?": (a) yapay/AI-üretimi gibi göründü (gradyan blob, cam efekti); (b) telefonda form aşağı itildi, ilk ekranda görünmedi; (c) canvas/JS animasyonu eski telefonda takıldı; (d) uygulamanın geri kalanıyla kopuk göründü. Önlem: SVG + CSS, JS animasyon kütüphanesi yok; motif yalnız giriş ekranında; renk ve yazı DESIGN.md tokenlarından.

## 5. Ham madde, alet

- Bildiğim: Hallmark yeni sayfa için; impeccable tasarım otoritesi; `animate`, `choreograph`, `animation-performance`, `review-animations`; `modern-web-guidance` (View Transitions, `prefers-reduced-motion`).
- Doğrulandı:
  - Oturum 7 gün (`src/app/api/login/route.ts:8`) → giriş ekranı kişi başı ~haftada bir görülür; "sık eylemde animasyon yok" kuralına takılmaz.
  - DESIGN.md:462 orkestre giriş animasyonunu yasaklıyor → istisna kararı gerekir.
  - `framer-motion` zaten bağımlılık (`package.json:63`); yeni bağımlılık gerekmez.

## 6. Yeni bilgi hipotezi

Tahmin: SVG motif + CSS ile 390 px'te LCP bugünküne göre ≤ +50 ms; Hallmark kapısı "generated değil" der. Yanlışsa motif sadeleşir.

## 7. Tasarım (adımlar)

1. Hallmark ile tek yön + 390/1440 statik taslak (alt ajan, Opus medium). Bitti: iki PNG.
2. `animate` + `choreograph`: giriş (≤600 ms), bölüm değişimi, gönderim/hata/başarı. Bitti: hareket tablosu.
3. Uygulama `portal-client.tsx` + yeni `src/app/parcalar/` dışı bileşen (`login-motif.tsx`). Önce test: form ilk render'da etkin; reduced-motion'da motif animasyonsuz.
4. Ölçüm: `ekran.mjs` giriş 390/1440, axe 0, `overflowX` false; Playwright LCP önce/sonra.
5. `review-animations` + `hallmark` denetimi (bağımsız alt ajan, Sonnet medium).
6. Changelog, logbook, commit (Fatih onayı).

Skill sırası: `hallmark` → `impeccable` → `animate` → `choreograph` → `modern-web-guidance` → `tdd` → `animation-performance` → `review-animations` → `code-review`.

## 8. Ölçü

- Tahmin: LCP farkı ≤ +50 ms; axe 0 ihlal; 390 px'te Giriş yap düğmesi kaydırmadan görünür; reduced-motion'da `animation-name: none` motifte.
- Hedef: Hallmark ve review-animations kapısında "yapay" bulgusu 0.
- Dış hakem: Playwright ölçümü + bağımsız alt ajan denetimi + Fatih'in gözü.

## 9. Önerdiğim kararlar (Fatih)

1. **DESIGN.md:462 istisnası:** giriş ekranı tek "imza" ekranıdır; orada bir kere oynayan giriş hareketi ve yavaş arka plan motifi serbest. Uygulama içindeki ekranlarda kural aynen kalır. Öneri: evet → ADR-0007.
2. Motif: deniz haritası derinlik eğrileri (ince çizgi, bölüm rengi). Öneri: evet; Hallmark taslağında beğenilmezse tek alternatif gösterilir.
3. Yeni bağımlılık yok (SVG + CSS, gerekirse mevcut framer-motion). Öneri: evet.

## 10. Çerçeve dışı

- Giriş güvenliği (deneme sınırı, pasif kişi girişi) ayrı spec'te bekliyor.
- "Şifremi unuttum" akışı yok; eklemek yeni özellik.
- Logo/İTÜ resmi kimliği gerekmiyor (ADR-0006 madde 2).

## 11. Seçim ve denetim (2026-12-01)

- Dört yön (A deniz haritası, B editoryal tipografi, C ürün, D teknik resim) ve üç B×A karışımı tuvalde denendi. Fatih **AB2 · Koyu editoryal panel**'i seçti (`docs/design/tuval/giris/AB2-*.dc.html`); C ve D tuvalden kaldırıldı.
- Denetim: impeccable critique/audit (tek bağlam, Fatih'in isteği) + dedektör + durağan ekran görüntüleri (1440×900, 1366×768, 390×844, 375×667) + Codex dış göz (gpt-6.2-sol, high, salt okunur).
- Uygulanan: "Giriş yap" boşken soluk/devre dışı değil, gönderince alan altında mesaj ve ilk boş alana odak; kimlik hatası form düzeyinde; `role="status"` ile yükleniyor/başarı duyurusu; gönderim sürerken alanlar ve bölüm düğmesi kilitli; bölüm düğmesi hedefi söyler ("DUİM’e geç"); köşe 8 px, harf aralığı -0.04em, derinlik etiketi 12 px; form öğeleri görünür başlar (yalnız 6 px kayma); çizim 1,3 s; azaltılmış harekette gecikme, basma ölçeği ve renk geçişi yok; masaüstünde alt çizgiler ve içerik tabanı iki sütunda hizalı, sayfa 100dvh (1366×768'de kaydırma yok); kapakta tekrar eden "Bölüm" alanı kaldırıldı; telefonda kapak yüksekliği ekran boyuna göre (375×667'de "Giriş yap" görünür).
- Bilinçli olarak alınmayan Codex önerileri: renk geçişini opaklık katmanlarına çevirmek (ADR-0007 renk geçişini açıkça tanımlar, maliyet ihmal edilebilir); kapaktaki bölüm kodunu nötr yapmak (yönün imzası); masaüstü kontrolleri 32 px yapmak (uygulamada ortak `Input` 44 px, düğme `--control-h`; tuval ölçüsü uygulamada bileşenden gelir); masaüstü sağ sütunu üste hizalamak (taban hizası bilinçli).
- Uygulamaya geçerken: telefon tuvali sabit 390×844; kodda akışkan (`width:100%`, `min-height:100dvh`). "Dönem" etkin dönemden okunur. 320 px, büyütülmüş metin ve açık klavye ayrıca denenir.
