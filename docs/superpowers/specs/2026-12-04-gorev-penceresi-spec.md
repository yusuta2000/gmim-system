# 2026-12-04 — Görev penceresi: sıra kişi listesinde, puan tek soru

## Karar

[ADR-0021](../../decisions/ADR-0021-gorev-penceresi-sira-ve-puan-sorusu.md). Fatih önerileri onayladı (1-A, 2-A ve karar istemeyen beş iş). Çalışan örnek: `../gmim-tur3-prototip/src/features/tasks/components/task-compose.tsx` (atılacak prototip, commit yok); ekran görüntüleri ve ölçüm `local-artifacts/olcum/2026-12-04-gorev-pencere-tur3-prototip/`.

## Başarı ölçütü

Aynı ölçüm betiği (prototip için yazılan `proto.mjs`, adres 3000'e çevrilerek) üretim kodunda koşunca:

- Masaüstü 1440: özellik satırı 1 satır (Temsilci ve Ar.Gör, boş hâl); açık her liste düğmenin 4 px altında, sol kenarı düğmeyle hizalı (0 px), ekranın içinde.
- Kişi listesi Puan Tablosu sırasıyla aynı (1. satır = sıra 1), 10 kişinin 10'u listede.
- Telefon 390 ve 360-yazı130: listeler alttan tam genişlik açılıyor, ad kesilmiyor; "Bir tane daha" bölünmüyor ve kenardan taşmıyor.
- Hata hâlinde pencerenin üst kenarı yerinde (masaüstü y aynı), özellik satırı sırası değişmiyor.
- axe: 0 gerçek ihlal (en üst katman listesindeki bilinen yanlış kontrast alarmı ayrıca `elementsFromPoint` ile doğrulanır).
- `bun run test`, `bun run lint`, `bunx tsc --noEmit`, `bun run build` temiz.

## Adımlar

Tek dosya ağırlıklı iş; adımlar **sıralı**, tek uygulayıcı.

1. **Testler önce** (`task-compose.test.tsx`, `tasks-screen.characterization.test.tsx`). Kırmızı görülecek davranışlar:
   - Yönetici "Kişi"yi açınca seçenekler sıra numarası ve puanla, Puan Tablosu sırasıyla; arama süzüyor; kimse seçili değil.
   - Barem boşken gönderim API'ye gitmiyor, "Barem seçin ya da barem dışı puanı yazın." alana bağlı ve duyuruluyor; ilk hatalı alan odaklanıyor (sıra: başlık, kişi, barem).
   - "Barem dışı" seçilince puan kutusu görünüyor ve odağı alıyor; boş bırakılırsa "Puanı yazın."; 0 yazılınca 0 puanla gidiyor.
   - "Puanı temsilci belirlesin" yalnız kayıt bildirirken listede; seçilince istek bugünkü gibi (points 0, reviewer sets).
   - Barem seçilince istek barem puanıyla gidiyor; düğmede "Barem adı · N puan".
   - İşin türü baş satırında; ana düğme "Görev ata" / "Onaya gönder"; Ar.Gör'de tür seçimi yok.
   - Başlık hatası "Görev başlığı en az 3 harf olmalı." (istemci ve `schemas.ts`).
   - Mevcut "sends the same request as the old form" testi yeni seçimlerle aynı gövdeyi doğrular.
2. **Uygulama** (`task-compose.tsx`, `task-form.tsx`, `schemas.ts`). Prototipteki çözüm temel alınır, şu farklarla:
   - Sıra verisi `usePoints(department, manager)` ile (Puan Tablosu'yla aynı sorgu anahtarı; ikinci fetch yazılmaz). Ar.Gör için sorgu gönderilmez.
   - Kişi ve Barem seçicileri aynı dosyada iki küçük bileşen ya da `task-property-select.tsx` gibi tek yeni dosyada; ortak sınıflar tek yerde (`content`, `item`, `search`, `trigger`). Kopya sınıf dizesi yok.
   - ui-sdk Select: `presentation="auto"`, liste `min-h-0 flex-auto` (telefonda kapanmasın), açılır içerik `max-h-[min(var(--available-height),22rem)]`. Sayı kutusunda tarayıcı okları gizli.
   - Tarih: tarayıcının takvim düğmesi gizli, kutuya tıklayınca `showPicker()` (destek yoksa sessizce geçer). Uygulamadan önce `modern-web-guidance` ile doğrulanır.
   - Süre: `field-sizing-content`, yer tutucu "Süre". Alt satır `flex-wrap`, etiket bölünmez.
   - Masaüstü pencere: `lg:top-[12vh]`, dikey ortalama yok, `lg:max-h` buna göre.
   - Hatalar özellik satırının altında tek blokta (`Field` içindeki hata yazısı satırı genişletmesin).
   - Prototipteki `?proto=b` ve B kodu taşınmaz.
3. **Belgeler:** `DESIGN.md` "Sıra şeridi" maddesi ("görev atama penceresinde kişi seçiminin üstünde" → "görev atama penceresinde kişi listesinin içinde, sıraya göre"); `src/features/reports/changelog.ts` en üstte kayıt.

## Dosya sahipliği

| İş | Dosyalar |
|---|---|
| Uygulayıcı (adım 1–2) | `src/features/tasks/components/task-compose.tsx`, `task-compose.test.tsx`, `task-form.tsx`, `tasks-screen.characterization.test.tsx`, `src/features/tasks/schemas.ts`, gerekirse yeni `src/features/tasks/components/task-property-select.tsx` |
| Ana oturum (adım 3, ölçüm, kayıt) | `DESIGN.md`, `changelog.ts`, `docs/` |

## Etki alanı

- **Tüketiciler:** `NewTaskButton` (kenar çubuğu kalemi, `portal-toolbar.tsx:161`) ve Görevler sayfasındaki "Görev oluştur" (`tasks-screen.tsx:167`) aynı pencereyi açar; ikisi de bakılır. `useTaskForm` yalnız bu pencerede.
- **Komşular:** pencere altındaki sayfa (scrim), açık liste pencerenin dışına taşar (en üst katman); telefonda pencere alttan sayfa, liste ikinci alttan sayfa; klavye açıkken (`--keyboard-inset`).
- **Bağlar:** pencerenin dikey konumu (yer varsayımı → üstten sabit), hata yazısının kontrol kabını genişletmesi (bağlam varsayımı → satır altı blok), kişi sırası (kopya davranış: `rank.ts` dışında sıra hesaplanmaz, API'nin `rank` alanı kullanılır).
- **Durum matrisi:** Temsilci (Görev ata, Kayıt bildir) ve Ar.Gör; boş, dolu, hata, her liste açık, "Barem dışı", "Temsilci belirlesin", "Bir tane daha" açık; 1440, 390, 360-yazı130; açık ve koyu tema; sunucu hatası.

## İnceleme

- `code-review`: standartlar + bu spec.
- Görsel inceleme: işi yapmamış alt ajan; yalnız etki alanındaki önce/sonra görüntüleri, Linear görüntüleri ve `better-interface` yolu verilir.

## Skill sırası

1. Uygulayıcı: `tdd` (adım 1, testler kırmızı) → `ui-sdk` (Select, sheet, klavye) → `modern-web-guidance` (`showPicker`, `field-sizing`) → `karpathy-guidelines`.
2. Ana oturum: `code-review` → görsel inceleme (better-interface yolu) → aynı ölçüm → `domain-modeling` (GLOSSARY: Kişi seçici, Barem seçici) → `learn-taste`.
