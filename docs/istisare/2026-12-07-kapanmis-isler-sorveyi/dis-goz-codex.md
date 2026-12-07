# Dış göz: Codex (gpt-6.2-sol, effort high, salt okuma) — E3.7 spec ve bilet bölünmesi

Tarih: 2026-12-07 · İstem: `/private/tmp/…/codex-e37/istem.md` (çerçevesiz; yalnız rapor biçimi verildi). Ham rapor aşağıda; kaynak konumları `yol:satır` olarak.

**Bu hâliyle hayır.** Bul, dağıt ve toplu düzelt sırası amaca uygun. Ancak spec, Sıra için yürürlükteki kararı ihlal sayıyor. Ayrıca eksik ölçümle sıfır bulguya ulaşmayı ve E4–E7’ye yanlış iş devretmeyi engelleyen kapılar eksik. İnceleme belge, kod ve Git geçmişi üzerinden yapıldı.

### 1. Engelleyici bulgular

- **Sıra için kırmızı sonuç, mevcut kurala aykırı.** ADR-0029 madde 2 ve DESIGN.md, seçim yokken tam genişlik ve kapat/Esc ile bu hâle dönüşü açıkça tarif ediyor. Spec ve E3.5-14 ise ilk kişinin seçili olmasını ve kapatın kalkmasını istiyor. Fatih’in tablo/kuyruk kararını testten önce alın. Değişiklik seçilirse yeni ADR, etki taraması ve DESIGN.md güncellemesiyle beklentiyi sabitleyin. Tam genişlik korunursa bugünkü açılış uyumlu sayılmalı. ADR-0029:34 (`docs/decisions/ADR-0029-kayit-kaynak-ekranda-acilir.md:34`) · DESIGN.md:512 (`DESIGN.md:512`) · Spec:70 (`docs/specs/2026-12-07-e3-7-kapanmis-isler-sorveyi.md:70`)
- **Eksik koşu sıfır bulgu verebilir.** Telefon genişlik, koyu tema ayrı bir boyut. Bunları durum sayınca örneğin telefonda koyu temada açık kayıt zorunlu olmuyor. Mevcut envanter sekiz ekranı sayıyor ve eksikleri önceki koşunun kapsamına göre arıyor. Rota ve yüzey × rol × etkileşim × genişlik × tema için beklenen kapsamı önceden çıkarın. Giriş, kabuk, yönetim ve pencereleri ekleyin. Gerekçeli “uygulanmaz” ile ölçülemeyen satırı ayırın ve ikincisinde koşuyu düşürün. Spec:75 (`docs/specs/2026-12-07-e3-7-kapanmis-isler-sorveyi.md:75`) · envanter.mjs:19 (`scripts/olcum/envanter/envanter.mjs:19`) · sayim.mjs:130 (`scripts/olcum/envanter/sayim.mjs:130`)
- **Dolu “yer” sütunu doğru devir garantisi vermiyor.** Takvim yüzeyinde E5’in olay kartı ve E6’nın alttan sayfa işi kesişiyor. E7 ayarları grupluyor, ekran içlerini devralmıyor. Sahibi ekran yerine davranış veya parça ve kural üzerinden belirleyin. E4–E7’nin her biri için §6’ya doğrulanabilir devir koşulu koyun. Bulgu kimliği, beklenen davranış, tekrar koşma yolu ve kapanış ölçütü spec’e taşınsın. Bulgu çıkmayan işte de ölçüm kaydı bulunsun. Spec:78 (`docs/specs/2026-12-07-e3-7-kapanmis-isler-sorveyi.md:78`) · DESIGN.md:569 (`DESIGN.md:569`) · Ekran listesi §6 (`docs/design/urun-temeli/ekran-listesi.md:88`)

### 2. Önemli bulgular

- `6a8860d` ağacında envanter ve kalıp testi yok. Ölçüm aletinin sürümüyle ölçülen uygulamanın sürümünü ayrı sabitleyin. “Makinenin ölçebildikleri” listesini koşudan önce seçin ve her örneği sapmanın gerçekten bulunduğu sürüme bağlayın. İkinci mutabakattaki bazı farklar kodla, bazıları belge değişikliğiyle kapanmış. Spec:121 (`docs/specs/2026-12-07-e3-7-kapanmis-isler-sorveyi.md:121`) · İkinci mutabakat:24 (`docs/istisare/2026-12-06-tasarim-yonetisimi/mutabakat-ikinci-kosu.md:24`)
- İnsan örneklemi makinenin göremediği niteliklere bakıyor. Bu niteliklerde uyumu iki bağımsız okurun aynı örneklemdeki kararlarıyla ölçün. Ayrılıkların nasıl çözüldüğünü ve görsel bulguların kapanışta nasıl yeniden sınandığını yazın. Spec:79 (`docs/specs/2026-12-07-e3-7-kapanmis-isler-sorveyi.md:79`) · Spec:102 (`docs/specs/2026-12-07-e3-7-kapanmis-isler-sorveyi.md:102`)

### 3. Küçük bulgular

- 15–30 tahmininde sayım birimini sabitleyin. Aynı sapmanın iki rol ve üç genişlikte görünmesi altı kanıt üretebilir. Spec:146 (`docs/specs/2026-12-07-e3-7-kapanmis-isler-sorveyi.md:146`)

### 4. Alanın en iyisi burada neyi yapardı?

Devir teslimini prova ederdi. İşi yapmamış bir okur, yalnız ekran listesindeki bağlantıyla bir bulguyu yeniden üretir ve spec’e sınanabilir bir kabul maddesi yazar. Devir bu prova geçince açılır.

### 5. Bölünme

- **01 → 14 → 15** sırası karar netleşince işler. 01 kırmızı kanıtı üretir, 14 ile yeşil doğrulanır ve birlikte birleşir. E3.5 zaten `6a8860d` ile main’de. 15’i yeni değişikliklerin yeniden kabulü olarak yazın. `besideOwn` için Fatih’in kararı yeterli.
- **02 ve 03 ayrı kalsın.** Aletin kapsam ve tarihsel örnek doğrulaması 02’de bitsin. 03’ün tam koşusu 15’in değişiklikleri birleştikten sonra yapılsın.
- **04’ü ikiye ayırın.** Doğrulanmış devir E4 spec’ini açsın. Düzeltme biletleri ortak parça ve davranışa göre gruplansın. Sörveyin sonradan bulduğu E3.5 işleri de kapanışa açık bağımlılık olsun. Karar bekleyen veya kapsam dışı bulguların sahibi ve vadesi kayda girsin.