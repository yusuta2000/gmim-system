# Alan belgeleri

Matt Pocock skill'leri kodu incelemeye başlamadan önce projenin alan belgelerini buradaki kurallarla okur.

## İncelemeden önce oku

- **`GLOSSARY.md`** (kökte): terimler. Tek bağlam; `GLOSSARY-MAP.md` yok.
- **`docs/decisions/`**: kararlar (ADR). Dosya adı `ADR-NNNN-kisa-ad.md`. Dokunacağın alana değen ADR'leri oku. Yeni ADR, `docs/decisions/TEMPLATE.md` şablonuyla yazılır; `docs/adr/` kullanılmaz.
- **`PRODUCT.md`**: amaçlar ve başarı ölçütleri (T1–S1). Ölçütler spec'lerde bu adlarla anılır.
- **`DESIGN.md`**: arayüz ve kullanım (UI + UX) için tek güncel kaynak; karar kaydı gerekçedir, ikisi aynı commit'te değişir. Ekran işinde önce "Kalıp kataloğu" (niyet → kalıp → parça), sonra "Ekran tipleri ve gezinme" (açılış, yığın, geri, adres, bölüm).
- **`docs/design/urun-temeli/`**: iş envanteri, nesne haritası, değişmezler, gezinme modeli, ekran listesi.
- **`AGENTS.md`**: proje kuralları. Çatışmada AGENTS.md önce gelir.
- **`docs/agents/code-review.md`**: kod incelemesinde standart kaynakları, makine kapısı ve tasarım uyumu ekseni. `code-review` skill'i Standards kaynaklarını buradan alır.

Bu dosyalardan biri yoksa sessizce devam et.

## Sözlüğün dilini kullan

Bir alan kavramını adlandırırken (bilet başlığında, test adında, öneride) `GLOSSARY.md`'deki terimi kullan. Sözlüğün kaçınılacak dediği eş anlamlılara kayma.

Örnek: "talep" değil "bildirim". "Ret" tek başına kullanılmaz: kişinin geri çevirmesi "geri çevirme", Temsilci'nin onaylamaması "onaylanmama"dır. "Sıralama" değil "görevlendirme sırası".

Gereken kavram sözlükte yoksa ya projenin kullanmadığı bir dil icat ediyorsun ya da gerçek bir boşluk var. Boşluksa `/domain-modeling` için not al.

## ADR çelişkisini açıkça yaz

Çıktın bir ADR ile çelişiyorsa sessizce geçme:

> _ADR-0017 madde 2 ile çelişiyor (panel listenin üstüne biner), ama yeniden açmaya değer, çünkü…_

`docs/design/urun-temeli/degismezler.md` dosyasında "değişmez" işaretli bir kural açılamaz. "Açılabilir" işaretli bir kural ancak yeni bir ADR ile değişir.
