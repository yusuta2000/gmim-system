# Altı önerinin değerlendirmesi ve prototip brifi (karar oturumu, 4. tur)

Tarih: 2026-12-09. Yöntem: `impeccable` (shape: keşif → yön → brif; kod yok), kayıtlı kararlara karşı. Önceki tur:
[bolme-amaci.md](bolme-amaci.md). Sözleşme: [sozlesme.md](sozlesme.md).

## 1. Ölçüt (sözleşmeden, değişmedi)

Sonuç: kayda bakarken bağlam kaybolmasın (Takvim'de kim boş, sıra kimde; listede sıradaki iş). Ölçü: kayıt açıkken
kaynak görünür mü, kayıtlar arası geçişte kaç ekran değişimi. Sözleşmenin kendi uyarısı (§4, satır 41): "Peek geri
geldi" başarısızlıktır. 3. turda tam olarak bu oldu.

Fatih'in bu oturumdaki yönü (kayıtlı söz):
- "Takvim kendi başına böyle olmalı, kalıcı sağ kenar olmamalı; bilgilendirme kenardan açılıp kapanabilir olmalı."
- "Bu yandan açılan anında gelmeli, beklememeli."
- "Sınav yanda, ders kartta açılıyor": bir kural bütün öğe türlerine.
- "Kartı iptal etmiştik": yüzen kart yok.
- Linear Inbox'ta liste ve kayıt yan yana; issue uzun olduğu için ayrı ekran. Bizim kayıtlarımız kısa.

## 2. Değerlendirme

| # | Öneri (3. tur) | Hüküm | Dayanak | Yerine |
|---|---|---|---|---|
| 1 | 1440 px altında bölme ızgaranın üstüne biner | **Ret** | ADR-0042 madde 7 (Takvim'de Peek kalktı); DESIGN.md "Peek … listenin üstüne biner" yalnız adlı istisna; sözleşme §4 hasım sorusu; Fatih "kartı iptal etmiştik" | Prototipin sorusu (§3): kayıt nerede açılır |
| 2 | Üzerine gelince önizleme kartı (iş kutusunda) | **Ret** (bu biçimiyle) | DESIGN.md satır 409, 642: önizleme kartı adın arkasına kısa bakış, "tam bilgi → kayıt"; 3. turda kart bölmenin aynısını taşıdı ve aynı kayıt açıkken de çıktı | İş kutusunda kart yok. Kesilen ad sorunu ipucu kararına (sözleşmenin ayrı konusu) kalır |
| 3 | "Bilgi üzerine gelince, iş bölmede" | **Ret** | 1 ve 2'nin sonucu: bilgi ikiye bölündü, iki yerde aynı yazdı | Kayıt tek yerde: bilgi ve iş birlikte. Temsilcide eksik varsa iş (eksik + uygun kişiler + Ata) başta; Ar.Gör'de kendi durumu ve yanıtı başta |
| 4 | Kalıcı gün paneli kalksın, gün başlığına basınca gün açılsın | **Kabul, kayıt gerekir** | Fatih'in yönü; ADR-0043 madde 3 ve DESIGN.md "≥ 1280 px'te sağda 320 px gün paneli" ile çelişir | Gün de bir kayıt gibi aynı yerde açılır; karar oturumu kapanırken ADR-0043 madde 3 "Değişti" alır |
| 5 | Düzenle ve ⋯ kaydın baş satırında | **Kabul** | ADR-0017 madde 3-B | Gerçek sistemde açık: yığın bölmeleri (Onaylar, Personel, Sıra) bu yeri kurmuyor; ayrı düzeltme |
| 6 | Tek kaydırma, ızgara paneli doldurur | **Kabul** | DESIGN.md satır 325 "ızgaralar panelin tamamını kullanır" | Gerçek takvim hatası (gizli alan taşması, elle yazılmış yükseklik, 2 sn bekleme): prototipten bağımsız düzeltme işi |

Sonuç: 1–3 tek bir açık soruya iner. 4–6 karar ya da düzeltme işidir, prototip gerektirmez.

## 3. Prototip brifi (`prototype` skill, UI dalı, alt biçim A)

**Soru:** Bir kayda (sınav, görev, ders, gün) basınca kayıt nerede açılsın?

**Yer:** gerçek ekranlar, `/calendar` (Bölüm · Hafta) ve `/tasks`; seçenekler `?variant=` ile, altta sabit seçenek
çubuğu. Ekran kopyalanmaz; yalnız açılış değişir. Atılacak dal: `prototip/kayit-acilisi` (main'e girmez).

| Seçenek | Ne | Kaynak görünür mü | Bedeli |
|---|---|---|---|
| A · Kenar bölmesi | Sağ kenarda, kenara yapışık, kartsız bölme; açılınca ızgara/liste daralır; × ve Esc kapatır. Onaylar ve Personel'deki bölmenin aynısı | Evet | 1280 px'te hafta sütunları daralır, iş adları kesilir |
| B · Tam sayfa (bugünkü) | Kayıt Takvim'in içinde tam sayfa, "‹ Takvim" ile döner (ADR-0042 madde 7); Görevler'de E4 hedefi tam sayfa + "3 / 25" | Hayır | Ölçüte uymaz; karşılaştırma için kontrol seçeneği |
| C · Yerinde açılır şerit | Basılan satırın altında, ızgara/liste genişliğinde bir şerit açılır; satırlar aşağı kayar; × ve Esc kapatır | Evet (sütunlar daralmaz) | Altta kalan kişiler aşağı iner; açık şerit uzunsa ızgara uzar |

Üç seçenekte ortak: kayıt içeriği aynı (madde 3'teki sıra), takvimdeki veriyle anında açılır, düzenle ve ⋯ baş
satırda, iş kutusunda üzerine gelince kart yok, gün başlığına basınca gün aynı yerde açılır.

**Bitti ölçütü:** 1440×900 ve 1280×720'de her seçenek için ekran görüntüsü; kayıt açıkken kaynak görünür mü ve görünen
kişi/satır sayısı ölçülür; ana panel taşması 0; yüzen kart yok (DOM'da bölme `position: absolute/fixed` değil, gölge yok).

**Uygulayıcı:** sözleşme §7 gereği Gemini Neon (T3, `gemini-4-neon`, medium; runbook `docs/runbooks/t3-gemini-kosusu.md`).
Claude brifi yazar, sonucu `hallmark` ile DESIGN.md ve ADR'lere karşı denetler.

## 4. Kaldırılması önerilen (onay bekler)

- `src/app/(portal)/calendar/prototip/` ve `src/app/(portal)/tasks/prototip/` (git dışı kopya prototip).
- `src/components/design-system/record-container.tsx` içindeki `RecordActionsSlot` dışa açma satırı (yalnız kopya
  prototip için eklendi; commit'lenmedi).
- `.scratch/karar-oturumu/` ölçüm betikleri kalır (kanıt).

## 5. Sonraya

- Linear hangi alanda örnek alınır, hangisinde alınmaz (Fatih, 2026-12-09: "başka zamanda bakacağız"). Başlangıç:
  AGENTS.md satır 85 "Gezinme Linear gibidir … yerinde önizleme açılır" belirsiz; DESIGN.md'de 14 Linear ölçümü.
