# Takvim bölmesinin amacı ve prototipin kırıkları (karar oturumu, 3. tur)

Tarih: 2026-12-08. Kaynak: Fatih'in prototip geri bildirimi (8 ekran görüntüsü). Tür: istişare; iş "başlat" ile başlar.

## 1. İstenen ve önerim

Fatih sordu: sağ bölme ne için var (bilgi mi, eksik gözetmeni atamak mı, düzenlemek mi)? Takvim kalıcı sağ kenar olmadan
kendi başına durmalı, bölme açılıp kapanmalı. Ayrıca üç kaydırma çubuğu, sıkışık bölme, kalem ve ⋯'nın yeri, düğmelerin
uyumu, bölmenin geç açılması, ızgaranın aşağı uzamaması ve aşağı kaydırınca kırılma.

Önerim: **bilmek üzerine gelince, yapmak bölmede.** İş kutusunun üstüne gelince önizleme kartı bilgiyi verir (ne, ne zaman,
nerede, kaç eksik). Bölme yalnız bir işe basınca açılır ve rolün işini yapar: Temsilcide eksik gözetmeni tamamlamak
(başta "1 eksik" ve sıradaki uygun kişiler, tek tıkla ata), Ar.Gör'de kabul et / reddet. Düzenle ve ⋯ bölmenin baş
satırında. Kalıcı gün paneli kalkar; gün başlığına basınca gün bölmede açılır.

## 2. Tür

Derinlik: istenen bir ekranın doğru çalışması. Yükseklik değil (yeni akış kurulmuyor). Menzil: vardiya çizelgesi
araçlarından "açık vardiya → uygun kişiler" yöntemi.

## 3. Çıta

- Linear: üzerine gelince önizleme (bilgi), basınca Peek/kayıt (iş). İki ayrı niyet, iki ayrı katman.
- Vardiya çizelgesi araçları (Deputy, When I Work): kişi × gün ızgarası; boş vardiyaya basınca uygun kişiler müsaitlik ve
  sıra ile listelenir, tek tıkla atanır. Bizim ızgara zaten bu ızgaradır (satırlar görevlendirme sırası).
- Bizim farkımız: öneri sırası puan ve son görevle gelir (görevlendirme sırası), çakışma ızgarada görünür.

## 4. Ekip ve gerilim

- Etkileşim tasarımı: bölme bir iş için açılmalı; bilgi için açılan bölme gezinmeyi yavaşlatır.
- Takvim/vardiya planlama: ızgaranın genişliği kutsal; bölme ızgarayı daraltıyorsa üstüne binmeli (Peek gibi).
- Ön yüz mühendisliği: yükseklikler elle yazılmış hesaplarla değil, paneli dolduran esnek düzenle kurulmalı.
- Gerilim: bölme üstüne binerse hafta sonu sütunları kapanır; iterse çipler kesilir. 1280'de ikisi de bedelli.
- Hasımın sorusu: "Bu iş başarısız oldu. Neden?" → Temsilci yine tam sayfa kayda gidip formu orada doldurdu, çünkü
  bölmede atama gömülüydü. Ölçü: atama bölmeden kaydırmadan yapılabiliyor mu.

## 5. Ham madde ve ölçüm (alet: Playwright, `.scratch/karar-oturumu/kirik.mjs`, sonuç `sonuc3.json`, `sonuc3b.json`)

| # | Bulgu | Ölçüm / kanıt | Kök |
|---|---|---|---|
| 1 | Üç kaydırma çubuğu | Sınav bölmede açılınca ana panel taşıyor: 1366×768'de 68 px, 1470×800'de 36, 1280×720'de 116 | Bölmedeki gizli, mutlak konumlu bir yardımcı alan (`TEXTAREA`, gözetmen formu) bölmenin dışına çıkıyor; bölme konum kabı değil (`roster-grid.tsx:89` `relative` yok) |
| 2 | Aşağı kaydırınca kırılma | Sayfa kayınca ızgaranın yapışkan başlığı (z-30) sayfa başlığının (z-10) üstüne biniyor | 1'in sonucu + katman sırası (`roster-grid.tsx:138,240`, `page-header.tsx:29`) |
| 3 | Izgara aşağı uzamıyor | Altta 76–189 px boş; 1440×720'de 10 kişiden 7'si görünüyor, 1280×800'de 9'u. **Gerçek ekranda da var** | Yükseklik elle: `max-h-[calc(100dvh-14.5rem)]` (`roster-grid.tsx:114`), bölme `-12.5rem` (`:89`) |
| 4 | Bölme geç açılıyor | İlk açılış 1,87–2,42 s, aynı kayıt ikinci kez 0,09–0,16 s (yerel, staging veritabanı) | Bölme kaydı ağdan bekliyor; takvimde başlık, saat, yer, gözetmen ve durum zaten elde |
| 5 | Kalem ve ⋯ en altta, ayrı satırlarda | Bölmede y=386 ve y=450 | Prototip bölmesi kaydın eylem yuvasını (`RecordActions`, `record-container.tsx:53-66`) vermedi. Düzeltme: yuva yalnız `RecordPanel` ve `RecordPage` içinde kuruluyor; Onaylar, Personel ve Sıra'nın yığın bölmesi (`record-stack-step.tsx`) de kurmuyor, orada açılan sınavda da kalem ve ⋯ en altta kalır (gerçek sistemde de var) |
| 6 | Gözetmen ata kaydırmadan görünmüyor | Bölme sonunda, 320 px'te | Kayıt tam sayfa için dizildi; Temsilcinin asıl işi en altta |
| 7 | Bölme sıkışık | 112 px etiket sütunu + değer; "3 atandı · 4 gerekli" ve "1 eksik" aynı bilgiyi iki satırda söylüyor | Tam sayfa kaydı 320 px'e aynen konmuş |
| 8 | Panel aç/kapa düğmesi | Kalıcı kenar kalkınca işi kalmıyor | Fatih'in yönü |
| 9 | Sınav ekle / Görev oluştur | DESIGN.md'ye uyuyor: tek dolu düğme, 32 px, 8 px köşe (`DESIGN.md:288,392`). Görev oluştur, kenar çubuğundaki kalemle aynı işi yapıyor | İki giriş |

## 6. Yeni bilgi hipotezi

Tahmin: bölme bilgi için değil iş için açılınca, bölme açık kalma süresi kısalır ve kalıcı kenara ihtiyaç kalmaz.
1280'de üstüne binen bölme, iten bölmeden daha az bilgi kaybettirir (yalnız Cmt/Paz kapanır, çipler kesilmez).

## 7. Tasarım (karar sonrası, tek toplu iş)

1. Düzen: ana panel kaymaz; ızgara paneli doldurur (esnek), tek kaydırma ızgarada. Bitti: 4 ekran boyunda `#main-content`
   taşması 0, 10/10 kişi 1512×945'te görünür, boşluk < 24 px.
2. Bölme: kalıcı gün paneli yok; işe ya da gün başlığına basınca açılır, Esc/× ile kapanır; konum kabı. Bitti: açılış
   takvim verisiyle < 100 ms (ilk boyama), taşma 0.
3. Bölme içeriği role göre: Temsilci için başta eksik + sıradaki uygun kişiler + Ata; düzenle ve ⋯ baş satırda; bilgi
   satırları kısaltılmış. Ar.Gör için Kabul et / Reddet.
4. Önizleme kartı iş kutusunda (bilgi). Bitti: üzerine gelince 400 ms'de kart, basınca bölme.
5. Aynı kural Benim/Kişi ve Görevler bölmesinde.

## 8. Ölçü

Tahmin (sonuçtan önce): 1–3 tek düzen değişikliğiyle kapanır; 4 için ağ beklemesi ilk boyamadan çıkar. Dış hakem:
`kirik.mjs` (taşma, görünen satır, açılış süresi) ve Fatih'in kendi ekranı.

## 9. Önerdiğim kararlar (Fatih'in)

1. Bölmenin amacı: bilgi üzerine gelince (önizleme kartı), iş bölmede (rolün işi). Öneri: evet.
2. Bölme ızgaranın üstüne mi biner, ızgarayı mı iter? Öneri: 1440 altında üstüne biner, 1440 ve üstünde iter.
3. Görevler'deki "Görev oluştur" kenar çubuğundaki kalemle aynı iş: biri kalsın mı? Öneri: E4'te karar.

## 10. Çerçeve dışı

- Sol menüyü daraltma (+240 px) ayrı karar.
- Ders kaydının kendi ekranı yok.

## 11. Karar ve prototip sonucu (2026-12-08)

Fatih: "evet, öneriler kabul; düzelt ve prototipte göster". Kabul edilenler: §9 madde 1 (bilgi üzerine gelince, iş
bölmede), madde 2 (1440 altında üstüne biner, 1440 ve üstünde iter), madde 3 (Görev oluştur E4'te). ADR, karar oturumu
kapanırken öteki kararlarla birlikte yazılır.

Prototipte ölçülen (`.scratch/karar-oturumu/kanit3.mjs`, `sonuc3-duzeltme.json`, görüntüler
`.impeccable/kanit/karar-oturumu/3-duzeltme/`; 1512×945, 1440×900, 1366×768, 1280×720):

| Ölçü | Önce | Sonra |
|---|---|---|
| Takvim'de ana panel taşması (sınav açıkken) | 36–116 px, üç kaydırma çubuğu | 0 px; kayan tek şey ızgara (yalnız sığmayınca) |
| Görünen kişi satırı | 1440×720'de 7/10, altta 76–189 px boş | 1440×900 ve 1512×945'te 10/10; 1366×768'de 9/10, 1280×720'de 8/10, boşluk yok |
| Bölmenin açılışı | 1,87–2,42 s | 124–193 ms (takvimdeki sınav verisiyle) |
| Kalem ve ⋯ | bölmenin en altında | bölmenin baş satırında (sınav, görev, ders) |
| Eksik gözetmen | formun en altında, kaydırarak | başta "1 eksik", sıradaki 3 kişi "Ata" ile, "Uygun 1 kişiyi ata" |
| Önizleme kartı | yok | üzerine gelince ≈ 790 ms'de (400 ms bekleme + çizim) |
| Kalıcı sağ kenar ve aç/kapa düğmesi | var | yok; bölme basınca açılır, × ya da Esc ile kapanır |

Prototipte kalan açıklar: Benim/Kişi görünümünde iş kutusunda önizleme kartı yok (ortak `MonthGrid` parçası); Ar.Gör'ün
bölmesinde Kabul et / Reddet kurulmadı (yönetici hesabıyla ölçüldü); 1280×720'de Benim haftası sayfayı 29 px kaydırır
(gerçek ekranda da aynı, saat satırları sığmıyor). Gerçek koda tek değişiklik: `record-container.tsx` eylem yuvasını
dışa açar (`RecordActionsSlot`); ekranların davranışı değişmez.
