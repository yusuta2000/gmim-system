# Toplu karar oturumu: kayıt nerede açılır, bölme, ipucu — ajan sözleşmesi (ambition Adım 2)

Tarih: 2026-12-08 · Ana oturum · Tür: iş (tasarım kararı; Fatih'in gözüyle denenecek)

Sıra yeri: ekran listesi §5, "Ek 2026-12-08", adım 2. Girdi: [takvim ikinci tur](../2026-12-08-takvim-ikinci-tur/sozlesme.md) madde 4, 5, 7, 8; [E4 sözleşmesi](../2026-12-07-e4-gorevler/sozlesme.md) Q2 ve Q5; E5 kapısında ertelenen "Benim masaüstünde olay kartı hâlâ 'Aç'" bulgusu.

**Sonuç satırı.** Hizmet ettiği sonuç: kayda bakarken bağlamın (takvimde kimin boş olduğu, listede sıradaki iş) kaybolmaması. Ölçü: kayıt açıkken kaynağın görünür kalıp kalmadığı (ekran tipine göre evet/hayır) ve kayıtlar arası geçişte ekran değişimi sayısı. Bu çıktıyla verilecek karar: Takvim, Görevler (E4) ve Gelen kutusu (E7) için tek açılış kuralı; Kabuk + Takvim ikinci tur ve E4 spec'leri buna göre yazılır.

## 1. İstenen ve önerim

İstenen: dört konuyu birlikte deneyip karar vermek: (1) kayıt nerede açılır, (2) yan bölme aç/kapa, (3) ders kartı, (4) ipucunun görünüşü; ayrıca E4'ün "3 / 25" gezinmesi ve dar liste kenarı.

Alanın en iyisinin ayrıca yapacağı: tek tek ekran değil, **açılış biçimini ekran tipine bağlayan tek tablo** kurmak (ADR-0029'un tablosu zaten bu biçimde). Bugün üç biçim yan yana yaşıyor: tam sayfa (Takvim), Peek (Görevler, Duyurular), kuyruk (Onaylar, Personel, Sıra). Fatih'in itirazı tam sayfanın kaynağı gizlemesi. Öneri: "kaynak görünür kalır" ilkesini geniş ekranda tek kural yap; bölme her ekranda aynı parça olsun ve aynı düğmeyle kapansın.

Önerim (denenecek tek yön):
- **≥ 1280 px:** kayıt kaynağın sağında, tek ortak bölmede açılır (Takvim'de gün panelinin yerinde; Görevler ve Gelen kutusunda listenin yanında; Onaylar/Personel/Sıra'da bugünkü kuyruk zaten böyle). Bölmenin başında "‹ kaynağın adı" yerine "Kapat" ve "Kendi ekranında aç".
- **< 1280 px ve telefon:** tam sayfa sürer (ADR-0029).
- **Bölme aç/kapa:** sayfa başının sağında tek düğme (Linear ve Claude masaüstü uygulamasındaki gibi), ipucunda kısayol; tercih ekran başına hatırlanır.
- **Ders kartı:** derse basınca yerinde küçük kart (kim, gün, saat, "her hafta"; yöneticide "Dersi sil").
- **İpucu:** simge düğmelerinde ve kesilen adlarda, kısa gecikmeyle, kısayolu sağda.
- **"3 / 25":** bölmenin başında, ok düğmeleri ve klavyede ↑/↓ (J/K).

## 2. Tür

**Derinlik** ve **menzil.** Derinlik: açılış kuralı ekran tipleriyle tek tabloda. Menzil: Notion'un veri tabanı görünümlerinde kaydın "yan önizleme / orta önizleme / tam sayfa" diye üç açılışı var (bildiğim); Linear'da liste ile kayıt yan yana, sağ ayrıntı bölmesi düğmeyle kapanıyor (bildiğim). Bizim kuyruk ekranlarımız bu ikisinin arasında.

## 3. Çıta

- **Notion:** kayıt yan önizlemede açılır, liste görünür; tek tıkla tam sayfaya geçer.
- **Linear:** liste + kayıt; ayrıntı bölmesi düğmeyle kapanır; her simgede kısayollu ipucu.
- **Google Takvim:** olaya basınca yerinde kart; ayrıntı ayrı sayfa.

Çıtayı aştığımız yer: Takvim'de bölme açıkken ızgara görevlendirme sırasıyla birlikte görünür kalır; kayda bakarken "kim boş ve sıra kimde" sorusu kapanmaz.

## 4. Ekip ve gerilim

- **Etkileşim tasarımı:** bir kap türü daha eklemek yerine var olan kuyruk bölmesini (QueueLayout) Takvim'e ve Görevler'e genişlet.
- **Gezinme kuralı (ADR-0029):** tam sayfa kuralı kopuk geçişleri (24/35) kapatmıştı; bölme geri, Esc ve adres kurallarını (madde 3, 4, 6, 7) aynen taşımalı. Yürüyüş 0 kopuk kalmalı.
- **Telefon:** bölme yok; tam sayfa sürer.

Hasımın sorusu: "Bu iş başarısız oldu. Neden?" Bölme Takvim'de ızgarayı daralttı, 1280 px'te hafta sütunları okunmaz oldu; ya da Peek geri geldi ve E3.5'in düzelttiği kopukluklar döndü. Önlem: 1280 ve 1440 px'te ölçüm (kişi satırı sayısı, sütun genişliği); bölme ADR-0029 kurallarını test ile taşır.

## 5. Ham madde ve yoklama

- Takvim kayıt açılışı tam sayfa: ADR-0042, ADR-0029 madde 9; `RecordContainer mode="page"`.
- Hafta bölmesi kapanmıyor: `department-calendar-face.tsx:217`.
- Kuyruk ekranları tek parça: `QueueLayout` (`queue-layout.tsx:28`), Onaylar/Personel/Sıra.
- İpucu parçası kodda yok; `@ui-sdk/react` 0.1.0-beta.23'te `Tooltip`, `TooltipShortcut`, `resizable` var.
- Görevler ve Duyurular bugün Peek (ADR-0029 madde 9, E4'e kadar).

## 6. Yeni bilgi hipotezi

Tahmin: 1280 px'te Takvim hafta ızgarası + 360 px kayıt bölmesi birlikte okunur kalır (kişi sütunu 12rem + 7 gün ≥ 90 px). Tutmazsa bölme 1440 px'ten başlar. Prototip ölçümüyle doğrulanır.

## 7. Tasarım

1. **Prototip (gerçek parçalarla, git dışı):** `/prototip/karar` rotası, staging verisi; Takvim Bölüm·Hafta + kayıt bölmesi, Görevler listesi + bölme + "3 / 25", bölme aç/kapa düğmesi, ders kartı, ipucu. Bitti: 1280 ve 1440 px'te açık/koyu ekran görüntüsü, `axe` 0, yatay taşma 0. Uygulayıcı: Gemini Neon (T3, orta), sonra Claude denetimi.
2. **Tuvalde özet:** "Ar.Gör Portalı tuvali"ne tek çerçeve: her konunun hangi soruya cevap verdiği + ekran görüntüsü + önerilen tek yön.
3. **Fatih dener:** prototipi kendi tarayıcısında tıklar; kararlar tek mesajda.
4. **Kayıt:** ADR (açılış kuralı, bölme kalıbı, ipucu kalıbı), DESIGN.md katalog, ADR-0029/0042 "Değişti"; E4 sözleşmesi Q2/Q5 kapanır.

## 8. Ölçü

- Tahmin: prototip 1 koşu (Neon), denetim ve düzeltme 1 tur.
- Hedef: kayıt açıkken kaynak görünür: Takvim hayır → evet, Görevler kısmen (Peek) → evet; kayıtlar arası geçişte ekran değişimi 0; 1280 px'te hafta sütunu ≥ 90 px.
- Dış hakem: Fatih'in denemesi; prototip ölçüm betiği (genişlik, taşma, axe).

## 9. Fatih'e ayrılmış kararlar

1. **Karar oturumunun biçimi:** gerçek parçalarla tıklanabilir prototip (yerel) + tuvalde tek özet çerçeve. Öneri: evet.
2. Açılış kuralı, bölme, ders kartı, ipucu, "3 / 25": prototipten sonra, tek mesajda.

## 10. Çerçeve dışı

- Bölme genişliğini sürükleyerek değiştirme (ui-sdk `resizable` var; ilk sürümde sabit genişlik).
- Telefon akışı değişmez.
- Kopya parçaların birleştirilmesi (durum işareti, gün şeridi): ayrı refactor, Fatih onayı.
