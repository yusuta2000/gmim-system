# Prototip bağımsız kontrolü (2026-12-01)

Kontrol eden: yapımcıdan bağımsız denetçi. Ölçüt: `docs/design/prototip-brifi.md` (§9 bağlayıcı), ADR-0006 madde 4, 7, 8.
Ölçüm aracı: sahte olmayan, DOM'dan hesaplayan Playwright betikleri (`scratchpad/pw/measure.mjs`, `m.js`, `m2.js`). Yazı boyutları, renkler, x konumları, kutular `getComputedStyle` ve `getBoundingClientRect` ile sayıldı. Göz kararı kullanılmadı.
Not: statik çizici tıklama işleyicilerini düşürür. Etkileşimler koddan okundu.

## 1. Kontrol tablosu

Okuma: tamam = kurala uyuyor, KALDI = ihlal var, KARAR = iki kural çelişiyor ya da kural sessiz (bölüm 3).
"Boyut" sütunu: sayfadaki farklı yazı boyutu sayısı (sayfa başlığı ve kabuk hariç); yüzen katman ayrı yazıldı. Sınır 5.
"Düzeltmeden sonra" durumu yazıldı. Eski ihlaller bölüm 2'de.

### Telefon (Ar.Gör, 390 x 844)

| Ekran | Tek odak | Boyut | Komşu rol | Tabular | Accent | Kutu | Hizalama | Veri | Görünürlük |
|---|---|---|---|---|---|---|---|---|---|
| 01 Gelen | tamam (odak kartı) | 5 (13,14,16,20,22) | tamam | tamam | tamam | tamam | tamam | tamam | tamam |
| 02 Kayıt (e-posta açılışı) | tamam (başlık + Ne zaman) | 5 (13,14,16,17,20) | tamam | tamam | KARAR (geri bağlantısı accent-ink) | tamam | tamam: başlık, etiket kutusu, dt hepsi x=20; dd hepsi x=128 | tamam | tamam |
| 03 Kabul sonrası bildirim | tamam | 4 + bildirim 1 | tamam | tamam | KARAR (Geri al accent-ink) | tamam | tamam | tamam | tamam |
| 04 Ret sayfası | tamam | kayıt 5, alttan sayfa 3 | tamam | tamam | tamam (iki dolu düğme, biri karartma altında) | tamam | tamam | tamam | tamam |
| 05 Ret sonrası | tamam | 4 | tamam | tamam | tamam | tamam | tamam | tamam | tamam |
| 06 Gelen, kabul sonrası | tamam (kart "Bölüm kurulu"na geçer) | 5 | tamam | tamam | tamam | tamam | tamam | tamam | tamam |
| 07 Görevler | tamam ("Yanıt bekleyen" bölümü) | 3 | tamam | tamam | tamam | tamam (1 etiket kutusu) | tamam | tamam | tamam |
| 08 Filtre sayfası | tamam | sayfa 3, katman 3 | tamam | KARAR (süzgeç sayıları tabular) | tamam | tamam | tamam | tamam | tamam |
| 09 Takvim | tamam (seçili gün 11 Ara) | 4 | tamam | tamam (gün, saat) | tamam (bugün, kendi sınav çizgisi) | tamam | tamam | tamam: yalnız GEM 312E ve GMI 105 | tamam: eksik sayısı yok |
| 10 Puanlar | tamam ("Sıradaki kişi") | 5 | tamam (düzeltildi) | tamam (sıra, puan) | tamam | KARAR (kendi satırı gri zemin) | tamam | tamam: 8, 10, 10, 10, 10, 12, 13, 13, 15, 17 | tamam |
| 11 Kişi, başkası | tamam | 4 | tamam | tamam | tamam | tamam | tamam | tamam | tamam: yalnız ad, puan, sıra |
| 12 Kişi, kendi | tamam | 5 | tamam (düzeltildi) | tamam | tamam | tamam | tamam | tamam: dökümde 3+3+2+2 = 10 | tamam |
| 13 Duyurular | tamam (en yeni okunmamış) | 4 | tamam | tamam | tamam | tamam | tamam | tamam | tamam |
| 14 Duyuru kaydı | tamam | 3 | tamam | tamam | tamam | tamam | tamam | tamam | tamam |
| 15 Hesap | tamam | 5 | tamam | tamam | tamam | tamam | tamam | tamam | tamam |
| 16 Görev kaydı (onaylanmış) | tamam | 4 | tamam | tamam | tamam | tamam | tamam: x=20 / 128 | tamam: Lab 25 Kas Çar | tamam |

### Masaüstü (Temsilci, 1440 x 900)

| Ekran | Tek odak | Boyut | Komşu rol | Tabular | Accent | Kutu | Hizalama | Veri | Görünürlük |
|---|---|---|---|---|---|---|---|---|---|
| 01 Gelen | tamam | 5 | tamam | tamam (düzeltildi) | tamam | tamam (2 etiket kutusu) | tamam | tamam | (yönetici) |
| 02 Görev Peek | tamam | sayfa 3, Peek 5 | tamam | tamam | KARAR (geri bağlantısı) | tamam | tamam: başlık, etiket, dt x=1045; dd x=1169 | tamam | (yönetici) |
| 03 Onaylar | tamam (seçim çubuğu) | 3 | tamam | tamam | tamam | KARAR (5 etiket kutusu, sınır 2) | tamam | tamam | (yönetici) |
| 04 Takvim, Ay | tamam | 4 | tamam | tamam | tamam (bugün) | tamam | tamam | tamam | (yönetici) |
| 05 Takvim, Hafta | tamam | 4 | tamam (düzeltildi) | tamam (saat sütunu) | tamam | tamam | tamam | tamam | (yönetici) |
| 06 Sınav Peek | tamam | sayfa 4, Peek 5 | tamam | tamam | tamam | tamam | tamam: 1045 / 1169 | tamam | (yönetici) |
| 07 Puan Tablosu | tamam | KALDI: 6 (12,13,14,16,20,22) | tamam (düzeltildi) | tamam | tamam | tamam | tamam: puan sütunu 912'de biter | tamam | (yönetici) |
| 08 Kişi Peek (Can) | tamam | Peek 5 | tamam (düzeltildi) | tamam | tamam | tamam | tamam: bölüm etiketleri hepsi x=1045 | tamam: 3+3+2+2 = 10 | tamam: son 5 görev + e-posta yalnız yönetici |
| 09 Kişi, görev | tamam | Peek 4 | tamam | tamam | KARAR (geri bağlantısı) | tamam | tamam (düzeltildi) | tamam | (yönetici) |
| 10 Gözetmen ekle | tamam | sayfa 5, pencere 3 | tamam | tamam | tamam | tamam | tamam | tamam | (yönetici) |
| 11 Ret penceresi | tamam | sayfa 3, Peek 5, pencere 3 | tamam | tamam | tamam | KARAR (6 etiket kutusu) | tamam | tamam | (yönetici) |
| 12 Onay bildirimi | tamam | 3 + bildirim 1 | tamam | tamam | KARAR (Geri al) | tamam | tamam | tamam: 3+4+4 = 11 puan | (yönetici) |
| 13 Takvim, Liste | tamam | 4 | tamam | tamam | tamam | tamam | tamam | tamam | (yönetici) |
| 14 Duyurular | tamam | 4 | tamam | tamam | tamam | tamam | tamam | tamam | (yönetici) |
| 15 Personel + Peek | tamam | Peek 5 | tamam (düzeltildi) | tamam | tamam | tamam | tamam | tamam: 5+4+4 = 13 | tamam |
| 16 Gelen + sınav Peek | tamam | sayfa 5, Peek 5 | tamam | tamam | KARAR (iki dolu düğme, ikisi de görünür) | tamam | tamam | tamam | (yönetici) |
| 17 Önizleme kartı | tamam | sayfa 3, Peek 5, kart 2 | tamam | tamam | tamam | tamam | tamam | tamam: 10 puan, sıra 3 / 10 | (yönetici) |

### Dil sayfası, bölüm 6 ile 8

| Bölüm | Sonuç |
|---|---|
| 6.1 ile 6.9 parçalar | Parçalar aynı dosyadan geliyor. Eski ihlaller: Emre Aydın dökümü "Bölüm idari işi" gibi var olmayan barem adları kullanıyordu; telefon takvim örneği Ar.Gör'e "1 gözetmen eksik" gösteriyordu. İkisi de düzeltildi. |
| 7.1 ile 7.4 kalıplar | Eski ihlaller: MÜDEK "Onaylandı 26 Kas" (veride "Onay bekliyor", teslim 27 Kas), Erasmus onayı Emre Aydın adına (veride Can Öztürk, onaylanmış), "Kabul ettiniz" (bildirim metni "Kabul edildi"), bildirim yüksekliği "16 px" (prototip 12 px). Hepsi prototip verisine çekildi. |
| 8 Nereden açılır | Tablo prototiplerle uyuşuyor. |

## 2. Yapılan düzeltmeler

Yedek: `scratchpad/orig-backup/` (düzeltmeden önceki hâl).

| # | Dosya | Ne | Kural |
|---|---|---|---|
| 1 | 9 ortak parça (ortak CSS bloğu: AyIzgara, Bildirim, EylemCubugu, KayitIzgara, KisiKaydi, NavOge, OdakKarti, PuanSatiri, Satir) | `.pc-btn.ay-ok{padding:0;flex-shrink:0}` ve `.ay-ok svg{flex-shrink:0}`. Önce: telefonda ‹ › düğmesi 44 genişlikte, dolgu 16+16, simge 12 x 20'ye eziliyordu. Şimdi: 44 x 44, simge 20 x 20. | Brief §9.6 (44 px düğme, görünür ok) |
| 2 | Aynı 9 parça (ortak blok) | `.pc-btn.ay-seg{height:24px}`. Önce: Ay / Hafta / Liste seçicisi 40 px yüksekti (düğme 32 + dolgu 8), yanındaki "Bugün" 32 px. Şimdi 32 px. | §1 yükseklik (masaüstü 32) |
| 3 | Aynı 9 parça | `.ay-blok .ay-tam` rengi muted. Önce: hafta bloğunda "GMI 211" 12/500 ink, altında "Termodinamik I" 12/400 ink; yalnız ağırlık farkı. | §9.1 (alt alta roller en az 2 px ya da renk) |
| 4 | `NavOge.dc.html` | Kenar çubuğu ve sekme sayı rozetinden `pc-num` (tabular) kaldırıldı. Tek bir sayı, alt alta karşılaştırılmıyor. | §9.1 tabular kuralı |
| 5 | `KisiKaydi.dc.html` | "Bu dönem" etiketi ile "Barem / Adet / Puan" başlığı tek satıra indi (etiket sol sütunda, Adet ve Puan sağda). Önce: 13/600 muted ile 14/400 muted alt alta (1 px fark, aynı renk). Başlık rolü Bölüm etiketi (13 telefon, 12 masaüstü) oldu. | §9.1 komşu roller |
| 6 | `PuanSatiri.dc.html` | Başlık satırından "Sıra" yazısı kaldı (boş hücre). Önce telefonda "Sıra" 13/600 ile altındaki sıra sayısı 14/400, ikisi muted. Brief yalnız "Puan" sütun başlığını ister. | §9.1, §9.7 |
| 7 | `Prototip-Masaustu.dc.html` | Kişi Peek'inde "İletişim" bölüm etiketi kaldı; "E-posta" alan etiketi aynı ızgarada duruyor. Önce 12/600 muted etiketin hemen altında 13/400 muted alan etiketi vardı. İletişim yine yalnız yöneticide. | §9.1, §3 |
| 8 | `Prototip-Telefon.dc.html`, `Prototip-Masaustu.dc.html` | Geri bağlantısı: kutu soldan 16 / 1041 idi, başlık 20 / 1045. Şimdi kutu 20 / 1045, simgenin çizgisi simge kutusunun soluna dayalı (yol `m8 18-6-6 6-6`), yani görünen ok da başlıkla aynı x'te. | §9.3 tek sol kenar |
| 9 | `KisiKaydi.dc.html` (varsayılan veri) | Emre Aydın örneği prototip verisine çekildi: Gözetmenlik (mesai içi) 3, Staj komisyonu 3, Tutanak 2 = 8; son görevler GMI 105, staj defteri, anabilim dalı tutanağı; yaklaşan GMI 211 (yanıt bekliyor), MAT 103. | §4 demo verisi |
| 10 | `AyIzgara.dc.html` (varsayılan veri) | Sınav yerleri prototip verisiyle aynı (A-101, A-201, B-105). | §4 |
| 11 | `Dil.dc.html` | Örnek verileri prototiplerle uyumlu hâle getirildi (bkz. bölüm 1, Dil). Telefon takvim örneği artık yalnız Ar.Gör'ün kendi iki sınavını gösteriyor. 7.2 bildirim metni "Kabul edildi, 5 puan eklendi." "Atayan Muhammed..." yerine "Kişi Muhammed...". Bildirim yüksekliği "12 px". | §4, §3, §2 |

Düzeltilmeyen ama ölçülüp geçenler: "A-101", "B-204", "GEM 312E" orantılı çiziliyor (tire 7,36 px, "A-101" 40,97 px; tabular olsaydı 52 px). Ar.Gör kaydı 844 px'te kaydırmadan başlık, Ne zaman, Nerede, Atayan, Puan, Kabul et, Reddet gösteriyor (Puan y=412, çubuk y=659 ile 780). E-postadan kabule 2 dokunuş (bağlantı, Kabul et). Haftalar: 1 Aralık 2026 Salı, 27 Kas Cuma, 25 Kas Çarşamba, 20 Kas Cuma, 19 Kas Perşembe, 3 Ara Perşembe, 8 Ara Salı, 11 Ara Cuma; hepsi doğru. Puanlar ve sıralar iki prototipte aynı. Barem dökümü toplamları puana eşit (10, 8, 13).

## 3. Kararlar (sahibine)

| # | Konu | Neden düzeltilmedi | Öneri |
|---|---|---|---|
| K1 | Masaüstü Puan Tablosu 6 boyut kullanıyor (12, 13, 14, 16, 20, 22). | §9.7 puan sütunu 16/600 der, §9.4 "Sıradaki kişi" 20 ve 22 der, §9.1 sınır 5 der; üçü çelişiyor. | Masaüstünde puan sütununu 14/600 yap (liste başlığı boyutu, ağırlık 600). Telefon zaten 16 = liste başlığı. §9.7'yi "puan 600 ağırlık, liste başlığı boyutunda" diye düzelt. |
| K2 | Onaylar listesinde 5 satırda "Onay bekliyor" etiket kutusu (ret penceresi açıkken 6). | §9.2 bu listede etikete izin verir, §9.5 ekranda en fazla 2 etiket der. | Onaylar'dan etiketi kaldır. Sayfa adı zaten "Onaylar", her satır aynı durumda; §9.0 "aynı bilgi iki kez" der. İstisnayı yalnız karışık durumlu listeye (Gelen, Görevler) sınırla. |
| K3 | Gelen + sınav Peek (ekran 16): sayfadaki odak kartında ve Peek çubuğunda iki dolu "Gözetmen ekle". | §9.5 "ekranda en fazla bir ana düğme" der; ama ikisi aynı işi yapar. | Peek açıkken odak kartının düğmesi ikincil görünüme geçsin (Peek üstte). Aynı işi yapan ikinci dolu düğme gerekmez. |
| K4 | Accent: geri bağlantısı ("‹ Gelen kutusu") ve bildirimdeki "Geri al" accent-ink. | §9.5 listesi "metin içindeki bağlantı" der; geri bağlantısı ve Geri al listede yok. | Listeye "geri bağlantısı ve Geri al" ekle. Tek bağlantı rengi kalır, ikinci renk icat edilmez. |
| K5 | Tabular rakam: süzgeç sayfasındaki durum sayıları (7, 2, 1, 4) alt alta. | §9.1 sayılan hücre listesinde yok, ama "alt alta karşılaştırılan" ölçütüne uyuyor. | Kalsın; §9.1 listesine "süzgeç sayıları" ekle. |
| K6 | Toplam satırı (16/600 ink) hemen üstündeki barem satırından (16/400 ink) yalnız ağırlıkla ayrılıyor. | Kural "yalnız ağırlık yetmez" der, ama toplam satırı aynı rolün vurgulu hâli sayılabilir. | Kalsın (kıl çizgisi ayırıyor). Kural metnine "toplam satırı istisna" ekle. |
| K7 | Telefon Puan Tablosu'nda kendi satırı gri zeminli ("siz" yazısı zaten var). | §9.2 kutuyu yalnız odak kartı ve yüzen katmana verir; §1 "vurgulu satır" der. | Zemini kaldır, "(siz)" yetsin. Masaüstünde aynı zemin Peek'te seçili satırı gösteriyor (durum, kutu değil), o kalsın. |
| K8 | Görevler "Yanıt bekleyen" bölümünde satır etiketi yok. | §9.4 "normal satır + etiket" der, §9.0 "bölüm başlığı + etiket = aynı bilgi iki kez" der. | Şimdiki hâl (etiketsiz) doğru. §9.4 cümlesinden "+ etiket" çıksın. |

Uygulandı (2026-12-01), brifteki §9.9 kararlarına göre:
- K1: Uygulandı (2026-12-01). `PuanSatiri` puan sütunu 600 ağırlıkta liste başlığı boyutunda (telefon 16, masaüstü 14); masaüstünde artık 5 boyut.
- K2: Uygulandı (2026-12-01). `Prototip-Masaustu` Onaylar satırlarında durum etiketi kalktı (`durum=""`).
- K3: Uygulandı (2026-12-01). `OdakKarti` yeni `soluk` özelliği: açıkken ana düğme ikincil görünür. Masaüstü Peek açıkken `soluk` verir; telefon ve varsayılan değişmedi.
- K4: Uygulandı (2026-12-01). Geri bağlantısı ve "Geri al" zaten metin bağlantısı ve accent-ink; kodda değişiklik gerekmedi, kural §9.9'a yazıldı.
- K5: Uygulandı (2026-12-01). Telefon süzgeç sayfasında sayılardan tabular kalktı.
- K6: Uygulandı (2026-12-01). `KisiKaydi` Toplam satırı: tek kıl çizgisi (son barem satırının alt çizgisi) ve satırın tamamı 600 ink (adet toplamı da).
- K7: Uygulandı (2026-12-01). `PuanSatiri` yeni `siz` özelliği: adın yanında meta "(siz)"; telefondaki gri zemin kalktı. Masaüstü Peek'te seçili satır zemini durum olarak kaldı.
- K8: Uygulandı (2026-12-01). Telefon Görevler "Yanıt bekleyen" satırlarında etiket yok (satır durumu boşaltıldı); masaüstü zaten etiketsizdi.

## 4. Aynı kavram iki yerde farklı kurulmuş

Ortak parçalar tek kaynaktan geliyor (§9.8 uyuyor). Parça olmayıp iki prototipte ayrı yazılanlar:
- Geri bağlantısı (`tp-geri`, `tm-geri`), ikincil düğme (`tp-s` ile `pc-s`), bağlantı ve ad sınıfları (`tp-link/tp-ad` ile `pc-link/pc-ad`), metin alanı (`tp-alan`, `tm-alan`).
- Bölüm etiketi (telefonda satır içi stil, masaüstünde `tm-et`) ve sayfa başlığı.
- "Sıradaki kişi" bloğu: masaüstünde ad bağlantı (Peek açar), telefonda düz metin.
- Duyuru odağı iki kez yazılmış.
- Menü adları: telefon "Gelen", "Puanlar"; masaüstü "Gelen kutusu", "Puan Tablosu" (ADR-0006 madde 7 telefon adlarını onayladı).
- Hesap: telefonda hesap sayfası var, masaüstünde yalnız ad.
- Telefonda kayıttan kişiye gidince geri bağlantısı "Gözetmenlik" gibi kaydın türünü yazıyor, geldiği listeyi değil.

Öneri: önce "sıradaki kişi" (telefonda da dokunulur olsun) ve geri bağlantısı ortak parça olsun. Şimdi eklenmedi: özellik ekleme ve yeniden tasarım yasak.

## 5. §2 kap kuralı ve ADR-0006 madde 4

Kayıt: telefon tam sayfa sağdan (uyar), masaüstü 420 px Peek (uyar). Küçük karar: telefon alttan sayfa, masaüstü ortada pencere (uyar). Bildirim: telefon sekme çubuğunun 12 px üstünde, masaüstü içerik altında ortada (uyar). Toplu seçim: altta sabit çubuk (uyar). Bağlantılı ad: telefon kayıt sayfası, masaüstü önizleme kartı ve Peek (uyar). Kabuk: uyar.
Madde 4: telefon kaydı 844 px'te kaydırmasız ve e-postadan kabule 2 dokunuş: uyar.

## 6. Kapılar (son hâl, her dosya)

Her dosyada: `sloplint: clean. 0 FAIL, 0 REFLEX, 0 WARN across 1 file(s).` ve `detect: 1 ['overused-font']` (yalnız Inter, kabul edilmiş).
Dosyalar: Prototip-Telefon, Prototip-Masaustu, NavOge, OdakKarti, Satir, KayitIzgara, EylemCubugu, AyIzgara, PuanSatiri, KisiKaydi, Bildirim, Dil.
Kapıları yeniden çalıştırma betiği: `scratchpad/gates.sh`.

break-ui teyidi: `tel-break.sh` ve masaüstü b1 ile b11 senaryoları düzeltmelerden sonra hatasız çizildi; uzun ad (Muhammed Mustafa Abdurrahmanoğulları), 5 sınavlı hafta, boş ve tek kayıt durumları bozulmadı.

## 7. Son ekran görüntüleri

- Telefon: `/private/tmp/claude-501/-Users-fatih-Desktop-gmim-system--claude-worktrees-tasarim-yonu-0ddfb0/310a61df-c442-49ec-983b-3568ed7a7898/scratchpad/shots/telefon/`
- Masaüstü: `/private/tmp/claude-501/-Users-fatih-Desktop-gmim-system--claude-worktrees-tasarim-yonu-0ddfb0/310a61df-c442-49ec-983b-3568ed7a7898/scratchpad/shots/masaustu/`
- Dil bölüm 6 ile 8: `.../scratchpad/shots/dil-p0.png` ile `dil-p5.png` (düzeltmeden önceki hâl; Dil düzeltmeleri kapılardan geçti, yeniden çizilmedi).
