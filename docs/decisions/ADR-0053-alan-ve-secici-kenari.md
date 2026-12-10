# ADR-0053 — Form alanı ve seçici kenar hizası, tek kaydırma ve seçici parçaları

**Status:** Accepted

**Date:** 2026-12-10

## Context

Görev penceresi prototipi (`prototip/gorev-penceresi`, 10. ve 12. turlar; istişare sözleşmesi §32 ve §35) sırasında iki ortak tasarım sistemi parçasında tekrar eden görsel ve kullanım sorunları ölçüldü:

1. `Field` etiketleri, ipuçları ve hata satırları kutunun dış kenarından başlıyordu; kutunun içindeki metin ise 1 px kenarlık + 12 px iç dolgu (13 px) içeriden başlıyordu. Üstteki etiket ile altındaki metin arasında 13 px sol kenar kırılması oluşuyordu.
2. `PropertySelect` açılır kutusunda hem dış kapsayıcı (`pickerContent`) hem liste (`pickerList`) kayabiliyordu ve sonuç varken boş "bulunamadı" satırı yer tutuyordu. Ayrıca `pickerItem` içindeki `gap-x-2` ve sağa yaslı `lead` sütunu yüzünden `lead` olmayan listelerde satır adı arama kutusundan 8 px içeride, `lead` olan listelerde ise sıra numarası sağa itilmiş duruyordu.
3. Sınav ve ders seçicilerinde grup başlığı ve seçilemeyen satır (`disabled`) için ortak parça API'si yoktu; ekranların kendi başlık sınıfı yazmasını önlemek için tek kaynak gerekti.

## Decision

1. **`Field` etiket, ipucu ve hata satırı kutu içi yazısıyla aynı sol kenardan başlar (`fieldTextInset`).** `field.tsx` içinde `fieldTextInset = 'ps-[calc(0.75rem+1px)]'` mantıksal özelliği tanımlanır, görünür `<label>`, ipucu `<p>` ve `<FormError>` üzerine uygulanır ve radyo grubu gibi başka parçaların da kullanması için dışa aktarılır (`hideLabel` etiketi `sr-only` kalır). **Neden:** Fatih, üstteki etiketle kutu içi metnin farklı kenarlardan başlamasını "üstteki yazı sola kaymış gibi oluyor" diyerek işaretledi; `better-layout` ortak kenar ve mantıksal özellik kurallarıyla 13 px kırılma 0 px'e indi (sözleşme §32).
2. **`PropertySelect` açılır kutusunda yalnız liste kayar ve eşleşen seçenek varken boş durum gizlenir.** `pickerContent` üzerine `overflow-hidden`, `SelectEmpty` üzerine `empty:hidden` eklenir. **Neden:** Fatih seçicilerde çift kaydırma çubuğu gördüğünü bildirdi; ölçümde 720 px yükseklikte hem kutu hem liste kayıyordu, `overflow-hidden` ve `empty:hidden` ile tek kaydırıcıya indi (sözleşme §35 madde 1).
3. **`PropertySelect` içinde arama yazısı, `lead` ve ad aynı sol kenardadır.** `pickerItem` üzerindeki `gap-x-2` kaldırılır; boşluklar `lead` (`me-2 text-start empty:me-0 empty:min-w-0`), `figure` (`ms-2 empty:ms-0`) ve `SelectItemIndicator` (`ms-2`) üzerinde mantıksal kenar boşluklarıyla kurulur. **Neden:** Fatih "Barem ara en sola kaymış, Kişi ara da en solda kalıyor" dedi; `lead` yokken hayalet sütun boşluğu 0 px, `lead` varken sıra/kod arama yazısıyla aynı sol kenardadır (sözleşme §35 madde 2).
4. **`PropertyGroup` ve `PropertyItem` `disabled` ortak parçada tek kez tanımlanır.** `PropertyGroup`, `SelectGroup` + `SelectGroupLabel` (`text-section-label`) sarmalar; `PropertyItem` `disabled` prop'unu `SelectItem`'a iletir ve `data-disabled` görünüşünü taşır. **Neden:** Ekranlar kendi grup başlığı sınıfı veya kapalı satır biçimi yazmasın, erişilebilir `role="group"` / `aria-labelledby` ve `aria-disabled` davranışı tek yerde korunsun (sözleşme §15 "Tek kaynak", §26).

## Etki

Etki taraması ([ADR-0032](ADR-0032-etki-taramasi.md)):

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | `Field` ve `PropertySelect` kullanan bütün ekranlar ve formlar: Giriş (`portal-client.tsx`), Görevler / görev penceresi / görev kaydı (`tasks-screen.tsx`, `task-compose.tsx`, `task-record.tsx`), Takvim / sınav ve gözetmen formları / haftalık program (`exam-form.tsx`, `supervisor-form.tsx`, `supervisor-actions.tsx`, `weekly-schedule.tsx`), Duyurular (`announcements-screen.tsx`, `announcement-record.tsx`), Personel (`people-screen.tsx`, `person-actions.tsx`), Puan Baremleri (`categories-screen.tsx`), Dönem Yönetimi (`periods-screen.tsx`), Yurtdışı Telafisi (`absence-screen.tsx`), Veri Aktarımı (`import-screen.tsx`) |
| Kalıplar | `pencere` (`Field`), `gorev-penceresi` (`PropertySelect`, `PropertyGroup`, `PropertyItem`), `alttan-sayfa` |
| Ortak parçalar | `Field` (`fieldTextInset`), `PropertySelect` (`pickerContent` `overflow-hidden`, `SelectEmpty` `empty:hidden`, `PropertyGroup`, `PropertyItem` `disabled` ve `lead`/`figure` mantıksal boşlukları) |
| Değişen kararlar | yok |
| DESIGN.md | `Components` → `Form alanı (Field) ve seçici (PropertySelect)` bölümü; `Kalıp kataloğu` → `gorev-penceresi` satırı (`ADR-0053` anılır) |

## Alternatives considered

- **Etiketi kutunun dış sol kenarında bırakmak:** Prototip öncesi varsayılan buydu; kutu içi yazıyla 13 px fark yarattığı ve Fatih'in Linear örnekleriyle ters düştüğü için elendi (sözleşme §32).
- **Fiziksel `pl-[calc(0.75rem+1px)]` ve `mr-2`/`ml-2`/`text-right` kullanmak:** RTL ve yön bağımsız yerleşim kuralına (`better-layout` logical properties) aykırı olduğu için elendi; mantıksal `ps-*`, `me-*`, `ms-*`, `text-start` seçildi.
- **Seçicide `lead` yokken ayrı bir `hasLead` boolean prop'u eklemek:** `vercel-composition-patterns` (boolean prop şişmesinden kaçın) ilkesine aykırı ve çağıran tarafta unutulmaya açık olduğu için elendi; CSS `empty:me-0 empty:min-w-0` doğrudan DOM içeriğine göre sıfırlar.
- **Grup başlığını her ekranın kendi `SelectGroupLabel` sınıfıyla yazması:** Tek kaynak ilkesini bozduğu ve ekranlar arası tipografi sapmasına yol açtığı için elendi; `PropertyGroup` ortak parçada toplandı.

## Consequences

- `Field` kullanan 15 tüketici dosyada etiket, ipucu ve hata satırları 13 px içeri kayarak kutu içi metinle hizalanır; çok dar sütunlu formlarda uzun etiketlerin sarması gözlemlenebilir (prototipte 7.5rem sütunda "Gerekli gözetmen" sarmıştı, görev penceresinde sütun 9rem olarak çözülür).
- `PropertySelect` kullanan 4 tüketici dosyada (`task-compose.tsx`, `exam-form.tsx`, `supervisor-actions.tsx`, `supervisor-form.tsx`) çift kaydırma ve arama/satır sol kenar kayması kendiliğinden düzelir.
- Yeni seçiciler `PropertyGroup` ve `PropertyItem disabled` kullanarak `DESIGN.md` kurallarına ek CSS yazmadan uyar.

## Migration impact

- Mevcut `Field` ve `PropertySelect` çağrıları geriye dönük uyumludur; tüketici ekranlarda zorunlu kod değişikliği yoktur.
- `fieldTextInset` hem `@/components/design-system/field` hem `@/components/design-system` üzerinden dışa açılır.

## Evidence

- Prototip kaynakları: `prototip/gorev-penceresi` dalında `src/components/design-system/field.tsx` ve `src/components/design-system/property-select.tsx`.
- Birim testleri: `src/components/design-system/field.test.tsx` ve `src/components/design-system/property-select.test.tsx`.
- Tasarım kararları: `DESIGN.md` ("Components" ve "Kalıp kataloğu").
