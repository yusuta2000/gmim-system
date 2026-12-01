# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

İki kullanıcı grubu **eşit önceliklidir** (Fatih, 2026-11-30):

- **Ar.Gör** (`user`): bölümün araştırma görevlileri. Çoğunlukla telefondan, kısa aralarda girer. İşleri: yapılmış bir görevi bildirmek, kendisine atanan görevi veya sınav gözetmenliğini kabul/ret etmek, puanını ve görevlendirme sırasını görmek, duyuruları okumak.
- **Yöneticiler**: Ar.Gör Temsilcisi (`admin`, bugün Begüm ve Sinan), Bölüm Başkanı (`baskan`), Dekan (`dekan`, iki bölümü de görür). Çoğunlukla dizüstünde, toplu işte. İşleri: bekleyen görevleri onaylamak/puanlamak, görev ve gözetmen atamak, sınav eklemek, kişileri yönetmek, dönem açıp kapamak, Excel ile senkron, raporlara bakmak.

Fiilen yalnız GMİM kullanıyor; DUİM yapısı korunur.

## Product Purpose

Bölümdeki angarya işlerin (gözetmenlik, ders programı, MÜDEK, toplantı tutanağı…) **adil dağıtımı**. Her yapılan iş barem kategorisine göre puan getirir; puanı en düşük kişi bir sonraki görevlendirmede ilk sıradadır. Portal bu döngüyü (bildir/ata → kabul/onay → puan → sıra) Excel ve e-posta trafiği olmadan tek yerde tutar.

Başarı: Temsilci bekleyen işleri birkaç dakikada temizler; Ar.Gör kendisine düşen işi ve sırasını telefondan bir bakışta görür; kimse "bu puan nereden geldi" diye sormaz.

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
