# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Öncelik [Amaçlar ve ölçütler](#amaçlar-ve-ölçütler) bölümünde (Fatih, 2026-12-04). Temsilci de bir Ar.Gör'dür: kendi işini yapıp puan alır, temsilcilik işi puan getirmez. Bölüm Başkanı ve Dekan'ın işi denetimdir; görevlendirme sırasında yer almazlar.

- **Ar.Gör** (`user`): bölümün araştırma görevlileri. Telefondan ve e-postadaki bağlantıyla bilgisayardan, kısa aralarda girer. İşleri: yapılmış bir görevi bildirmek, kendisine atanan görevi veya sınav gözetmenliğini kabul/ret etmek, puanını ve görevlendirme sırasını görmek, duyuruları okumak.
- **Yöneticiler**: Ar.Gör Temsilcisi (`admin`, bugün Begüm ve Sinan), Bölüm Başkanı (`baskan`), Dekan (`dekan`, iki bölümü de görür). Çoğunlukla dizüstünde, toplu işte. İşleri: bekleyen görevleri onaylamak/puanlamak, görev ve gözetmen atamak, sınav eklemek, kişileri yönetmek, dönem açıp kapamak, Excel ile senkron, raporlara bakmak.

Fiilen yalnız GMİM kullanıyor; DUİM yapısı korunur.

## Product Purpose

Bölümdeki angarya işlerin (gözetmenlik, ders programı, MÜDEK, toplantı tutanağı…) **adil dağıtımı**. Her yapılan iş barem kategorisine göre puan getirir; puanı en düşük kişi bir sonraki görevlendirmede ilk sıradadır. Portal bu döngüyü (bildir/ata → kabul/onay → puan → sıra) Excel ve e-posta trafiği olmadan tek yerde tutar.

Dağıtımın kuralları ve geçmişi kişilerde değil portalda durur; Temsilci değişince sistem aynen sürer (Fatih, 2026-12-04).

Başarı rol başına [Amaçlar ve ölçütler](#amaçlar-ve-ölçütler) bölümünde ölçülür.

## Amaçlar ve ölçütler

Fatih, 2026-12-04. Kaynak: "Rol amaçları ve başarı ölçütleri" kararı (ürün temeli haritası).

**Öncelik.** Temsilci'nin dağıtım işi ve herkesin kendi işi eşit, ikisi birinci. Adalet görünürlüğü ve denetim ikinci; mümkünse aynı veriden, var olan ekranlarda okunur.

**Temsilci:** görevi kime vereceğini puana ve müsaitliğe göre kolay ve adil belirlemek (eskiden Excel'de yapılan iş).
- **T1 Atama:** görev penceresinde sıradaki kişiler nedenleriyle tek listede: puan, sıra, o gün sınav ya da ders çakışması, son görev tarihi. Karar için başka ekran açılmaz.
- **T2 Doğrulama:** Onaylar'da bekleyen bildirim gözden kaybolmadan kişinin o dönemdeki bütün görevleri görülür (2026-12-04: 80 görevden 5'i).
- **T3 Sonuç:** onaylanan bildirimlerden Düzeltme planına çift kayıt olarak düşen sayısı 0.

**Ar.Gör (Temsilci'nin kendi işi dahil):** kendi işini zamanında ve rahatça görmek. Telefon ve bilgisayar eşit; giriş çoğunlukla e-postadaki bağlantıdan.
- **A1 Çizelgem:** önündeki sınav ve görevler gün gün tek ekranda, açılıştan en çok bir dokunuş.
- **A2 Yanıt:** atanan işi e-postadaki ya da bildirimdeki bağlantıdan en çok iki dokunuşla kabul ya da ret.
- **A3 Bildirmeden önce bulmak:** kendi bütün görevlerinde ad ya da tarihle arama, telefonda da görünür.

**Bölüm Başkanı ve Dekan:** dağıtımı denetlemek. Atama ve onay yetkileri kalır; ekranlar denetime göre kurulur.
- **D1:** bölümün dönem puan dağılımı ve herkesin eşit paydan sapması tek ekranda.
- **D2:** her puanın kaynağı bir tıkla: görev, barem, puan, atayan, onaylayan, tarih, düzeltme. 2026-12-04'te tutmuyor: onayda atayan siliniyor, onay tarihi ve puan değişikliği saklanmıyor. Değişiklik kaydı veritabanı değişikliği ister (repo sahibi).
- **D3:** Dekan aynı görünümü iki bölüm için açar.

**Herkes:** dağıtımın adil olduğunu görebilmek.
- **H1:** "Neden yine ben?" sorusunun cevabı kişinin kendi ekranında: yazılı sıra kuralı, kendi dönem puanı, eşit paya göre yeri. Başkalarından ne kadarının görüneceği ADR-0002'ye ek kararla belirlenir.
- **H2:** görevin puanının nedeni görevin kaydında barem adıyla görünür.

**Süreklilik:** Temsilci değişince dağıtım bozulmaz.
- **S1:** yeni Temsilci dağıtım kuralını (sıra, barem) ve bütün geçmişi portaldan öğrenir; önceki Temsilci'ye ya da Excel'e sormaz.

**Adalet ölçüsü:** dönem puanı. Eşit pay kişinin dönemde bulunduğu süreye göre hesaplanır. Zor işler baremde daha çok puan getirir, ayrıca sayılmaz; görev sayısı destek bilgidir.

**Ölçüm:** her ölçüt değişiklikten önce ve sonra tarayıcıda koşan bir yürüyüş betiğiyle sayılır: ekran değişimi, tık ya da dokunuş, görünen kaydın tüm kayıtlara oranı, çift kayıt sayısı. Bağlamı bilmeyen bir ajan ekran görüntülerinden "neredeyim, nasıl dönerim" sınamasını yapar. Son söz Fatih'in gözü. Süre ölçütü yok (ADR-0006 madde 5: kullanıcı testi yok).

## Positioning

Genel bir iş takip aracı değil, **görevlendirme sırası** (nöbet çizelgesi mantığı) etrafında kurulu bir araç: puan tablosu bir başarı sıralaması değil, "sıradaki kim" listesidir. Gözetmenlik ataması → kabul → barem puanı zinciri ve barem önerisi (gün/saat/ders) bölüme özgüdür.

## Operating Context

- Ana takip Excel'i hâlâ var; portal ile tam senkron yapılabilir (Veri aktarımı).
- E-posta bildirimleri gider (İTÜ filtresinde Junk'a düşebiliyor).
- Dönem başında puanlar sıfırlanır/taşınır; Yurtdışı Telafisi kuralı vardır.
- Rol görünürlüğü bağlayıcıdır: [ADR-0002](docs/decisions/ADR-0002-rol-gorunurlugu.md). Ar.Gör yalnız kendi görev ve gözetmenliklerini, herkesin yalnız adını/toplam puanını/sırasını görür; iletişim bilgisi ve başkalarının görevlendirmeleri yalnız yöneticide.

## Capabilities and Constraints

- Ekranlar: Ana Sayfa, Görevler, Takvim (sınavlar + haftalık program), Puan Tablosu, Duyurular; yöneticiye ek olarak Personel, Onaylar, Veri Aktarımı, Puan Baremleri, Dönem Yönetimi, Yurtdışı Telafisi, Raporlar.
- Stack: Next.js 16, React 19, TypeScript, Tailwind 4, shadcn/Radix; yeni ve yenilenen bileşenlerde `@ui-sdk/react` kademeli ([ADR-0004](docs/decisions/ADR-0004-arayuz-yenileme-arac-ve-yon.md)). Veritabanı yapısı değişmez ([ADR-0003](docs/decisions/ADR-0003-hafif-calisma-ve-yayin-duzeni.md)).
- Arayüz dili Türkçe, hitap "siz".
- Terimler: görev, gözetmenlik, barem (puan kategorisi), daimi görev, dönem, temsilci, telafi, görevlendirme önceliği.
- Risk iştahı düşük: gönüllü, resmi olmayan bir yan proje; önemli olan yalnız veri bütünlüğü ve geri dönüş (düzeltme defteri I2, kabul edilen risk).

## Brand Commitments

- Resmi İTÜ logosu veya kurumsal renk zorunluluğu **yok**; ad "İTÜ DF Ar.Gör Portalı" ve bölüm rengi yeterli (Fatih, 2026-11-30). Mevcut renkler kötü değil ama tonları ve birbirleriyle uyumu yenilenebilir.
- Gezinme yönü bağlayıcı: bağlantılı içerik + yerinde önizleme (Linear'ın Peek kalıbı), role göre ([ADR-0004](docs/decisions/ADR-0004-arayuz-yenileme-arac-ve-yon.md) madde 5; tek tasarım referansı Linear, [ADR-0006](docs/decisions/ADR-0006-tasarim-yonu-kullanici-ve-kimlik.md) madde 6). ⌘K arama bu kararın parçası değildir.

## Evidence on Hand

- Staging demo verisi (14 kişi, 118 görev, 4 sınav) ve yedi test hesabı.
- Ekran görüntüleri ve ölçüm: `docs/design/screens/`, `docs/design/metrics-dev.json`.
- Kullanıcı sayısı, kullanım sıklığı veya memnuniyet verisi yok; tasarımda uydurulmaz.

## Product Principles

1. **Hız hissi önce.** Fatih'in ilk şikâyeti sayfa geçişlerindeki boş/iskelet bekleme; sonra işlem sonrası tepkinin gecikmesi, sonra ilk açılış. Görsel cila bunların önüne geçmez.
2. **Sıra adil ve açıklanabilir.** Her puanın kaynağı (görev, barem, onaylayan) bir tıkla görülür.
3. **Bulunduğun yerden gör, tıklayınca git.** Ad ve kayıtlar bağlantıdır; önizleme rolün görme yetkisini aşmaz.
4. **İki kullanıcı, iki sahne.** Ar.Gör'ün telefondaki tek dokunuşluk işi ile Temsilci'nin masadaki toplu işi ayrı ayrı iyi olmalı.
5. **Küçük, geri alınabilir adımlar.** Canlıda iki kişilik `main`; her aşama tek başına yayına çıkabilir.

## Accessibility & Inclusion

WCAG 2.2 AA hedefi: klavye ile tüm işlemler, görünür odak, 4.5:1 metin kontrastı, 44 px dokunma hedefi (telefon kullanımı), `prefers-reduced-motion` desteği.
