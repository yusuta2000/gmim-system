# Takvim uyum düzeltmesi — ajan sözleşmesi (ambition Adım 2)

Tarih: 2026-12-08 · Dal: `e5-takvim` · Kaynak: Fatih'in 3 ekran görüntüsü (Bölüm · Hafta, seçili gün).

## 1. İstenen ve önerim

İstenen: (1) seçili günde ızgara çizgileri kayboluyor; (2) yazı/hiyerarşi site geneliyle "aynı gibi ama değil".

Alanın en iyisi burada tek tek yama yapmaz: takvimdeki her yazı biçimini ve her zemin/çizgi katmanını çıkarır, sitenin geri kalanının envanteriyle karşılaştırır, sitede karşılığı olmayan her biçimi ya siteninkine bağlar ya da kural olarak kaydeder. Önerim: önce ölçüm (envanter farkı), sonra tek parti düzeltme, sonra aynı ölçümle "sonra".

## 2. Tür

**Derinlik.** Sorun yeni özellik değil, mevcut ekranın kalitesi. Yükseklik yok (kalıcı akış gerekmiyor); menzil olarak tipografi denetiminden "stil envanteri" (CSS Stats / Project Wallace yöntemi: farklı font-size × weight × renk sayısı) alınır.

## 3. Çıta

- **Notion Calendar (Cron)** ve **Linear Cycles görünümü:** seçili gün yalnız başlıkta işaretlenir (dolu sayı rozeti); sütun ya hiç boyanmaz ya hover'dan hafif boyanır; ızgara çizgisi hiçbir durumda kaybolmaz. Başlık satırında gün adı ve sayı aynı yazı boyunda, ağırlık farkıyla ayrılır.
- **Google Calendar:** hafta sonu sütunu ayrı zemin almaz; seçili/bugün tek işaret (dolu daire) taşır.
- Bizim aşacağımız yer: takvim, sitenin geri kalanıyla **ölçülerek** aynı biçim setini kullanacak (çıtalar bunu kendi içinde yapar, biz bunu sayıyla kanıtlarız).

## 4. Ekip ve gerilim

- **Görsel tasarımcı (impeccable):** biçim sayısını azaltır, hiyerarşiyi 2–3 basamağa indirir.
- **Erişilebilirlik:** seçili gün yalnız zeminle değil, başlıkta da ayırt edilmeli; çizgi/zemin kontrastı 1.1:1 altında kalmamalı.
- **Ürün (DESIGN.md sahibi):** "seçili gün = `surface-selected` zemin" kayıtlı kural; değişirse DESIGN.md + ADR aynı commit'te.
- Gerilim: tasarımcı sütun boyamasını kaldırmak ister; erişilebilirlik bunun yerine güçlü bir başlık işareti şartı koyar; ürün tarafı mevcut "seçili satır = surface-selected" kuralıyla tutarlılığı savunur.
- Hasımın sorusu: "Bu iş başarısız oldu. Neden?" → Çizgiyi düzeltip yazıya dokunduk ama asıl uyumsuzluk büyük dönem başlığı (`figure`) ve sarkan kişi satırlarıydı; Fatih yine "aynı gibi ama değil" dedi. Önlem: envanter ölçümü sadece yazı boyunu değil satır yüksekliği ve sarmayı da sayar.

## 5. Ham madde ve doğrulanan iddialar

- **Çizgi kaybının nedeni (doğrulandı):** `src/app/globals.css:124-125` — `--surface-selected: oklch(0.905 …)` ve `--hairline: oklch(0.910 …)`. Seçili zemin çizgiyle neredeyse aynı açıklıkta; çizgi zemine karışıyor. Koyu temada da `selected 0.288 < çizgi 0.290` (DESIGN.md:386) — aynı sorun.
- Seçili sütun zemini: `src/components/design-system/roster-grid.tsx` `RosterGridColumnHeader` ve `RosterGridCell` (`isSelected ? 'bg-surface-selected'`).
- Yazı rolleri (bildiğim + DESIGN.md:301-309): masaüstünde `list-title` 13/500, `section-label` 13/600 muted, `meta` küçük muted. Takvimde gün başlığı `meta` (gün adı) + `list-title` (sayı) karışık; köşe `section-label`; kişi altı `meta` `flex-wrap` → bazı satırlar 2, bazıları 3 satır (ekran görüntüsü 3: Emre AYDIN tek satır meta, Mehmet KAPLAN iki satır).
- Sayfa başı: DESIGN.md:326 "liste sayfasında büyük başlık yok", oysa takvim dönem başlığı `figure` (DESIGN.md:460) — sitedeki en büyük biçimlerden biri bu ekranda başlık olarak duruyor.
- Hafta sonu sütunu dar ve iki satırlı başlık ("Cmt / 19"), diğer günler tek satır.

## 6. Yeni bilgi hipotezi

Tahmin: takvim ekranında sitenin geri kalanında hiç geçmeyen 3–5 yazı biçimi (boy × ağırlık × renk) ve 2 zemin basamağı (seçili sütun, hafta sonu) var; "aynı gibi ama değil" hissinin çoğu bu birkaç fazlalıktan ve sarmadan kaynaklanıyor, renk paletinden değil.

## 7. Tasarım (adımlar)

1. **Ölç (önce):** tarayıcıda JS ile takvim ve iki karşılaştırma ekranında (Görevlendirme sırası, Görevler) görünen her metnin `font-size/weight/line-height/color` kümesi; zemin ve çizgi renkleri. Çıktı: `docs/istisare/2026-12-08-takvim-uyum/envanter-once.json` + fark tablosu.
2. **impeccable critique** takvim ekranına (Skill aracıyla), envanter fark tablosu eldeyken. Çıktı: bulgu listesi.
3. **Çizgi:** seçili sütunda çizgiler her durumda görünür (test: seçili hücrenin kenar rengi ≠ zemin; kontrast ölçümü).
4. **Yazı:** takvimdeki her biçim sitedeki bir role bağlanır; gün başlığı tek boy; kişi satırı sabit iki satır; dönem başlığı sayfa başı kuralına uyar.
5. **Ölç (sonra)** + önce/sonra ekran görüntüsü, açık ve koyu tema.
6. DESIGN.md + ADR-0042 aynı commit'te; changelog; testler + build.

## 8. Ölçü

- Tahmin (önceden): takvimde sitede olmayan 3–5 biçim; düzeltme sonrası 0.
- Hedef: takvimdeki her yazı biçimi sitede en az bir başka ekranda var (fazlalık 0); seçili sütunda çizgi/zemin kontrastı ≥ diğer sütunlardaki çizgi/zemin kontrastı; kişi satırları eşit yükseklikte.
- Dış hakem: envanter betiğinin çıktısı (model değil) + impeccable critique'i yapan, işi yapmamış alt ajan + Fatih'in gözü.

## 9. Önerdiğim kararlar (Fatih'in)

- **Seçili günün işareti.** Öneri: sütun zemini kalkar (ya da hover kadar hafifler), seçili gün başlıkta dolu sayı rozetiyle (telefon gün şeridindeki `ink` zemin + `on-accent` sayı ile aynı) işaretlenir. Alternatif: gri sütun kalır, yalnız çizgiler güçlenir. Bu DESIGN.md "seçili gün (`surface-selected` zemin)" kuralını değiştirir → ADR-0042 güncellemesi.

## 10. Çerçeve dışı

- Koyu temada `surface-selected` (0.288) ile çizgi (0.290) aynı sorunu liste satırlarında da üretebilir (DESIGN.md:386 sırası) — takvim dışı ekranlar ayrı iş.
- Telefon gün şeridi ve gün paneli tipografisi bu turda yalnız ölçülür, değişmez (ekran görüntüleri masaüstü).

## Revizyon 1 (Fatih'in ikinci mesajı, 2026-12-08)

Eklenenler:
- **Boş hücrede "+" ölü bölge (normal ekran).** Neden (koddan, tarayıcıda doğrulanacak): `RosterGrid.EmptyCellButton` `h-full min-h-11`; tablo hücresinde `h-full` işlemez, düğme 44 px kalır. Normal genişlikte kişi altı satırı (`flex-wrap`) 3 satıra sarınca satır ~75 px olur, düğmenin altında tıklanmayan boşluk kalır. Büyük ekranda satır 2 satır, boşluk yok. Gizli bağ: hücre yüksekliği kişi sütununun sarmasına bağlı, kodda yazılı değil. Sarma düzelince ve düğme hücreyi doldurunca ikisi birlikte kapanır.
- **"3–4 dünya" hissi (ekran 4 ve 7).** Aday dünyalar: (a) kabuk/kenar çubuğu, (b) sayfa başı: küçük "Takvim" başlığı + iki ayrı seçici (solda Bölüm/Benim, sağda Gün/Hafta/Ay) + dev `figure` dönem başlığı + kenarlıklı "Bugün", (c) her yanı çizgili kutu ızgara (sitede listeler kutusuz, DESIGN.md:256), (d) sağ gün paneli: ayrı liste dili. Ölçümle doğrulanacak.
- **Kullanılabilirlik** de ölçüte girer: ölü tıklama bölgesi, eşit olmayan satırlar, seçili günün başlık dışında okunması, seçicilerin yeri.
- **Yöntem:** `improve-ui` skill'i (`disable-model-invocation: true`, yalnız Fatih `/improve-ui takvim` yazarak başlatır). Ölçüm betiği `.claude/skills/improve-ui/scripts/arayuz-katman.mjs` (rota başına yazı boyutu/ağırlık/renk dağılımı, axe, taşma, küçük hedef); açık + koyu.
- **Çıta ürünleri:** önceki tur (`docs/istisare/2026-12-07-e5-takvim/cita.md`, `cita-acilis.md`): Google Takvim, When I Work, Deputy, Planning Center — yalnız yardım sayfası ve herkese açık resimle, hesapsız. Bu tur görsel uyum için Google Takvim'i (Fatih'in hesabı, Claude in Chrome, yalnız okuma) `getComputedStyle` ile ölçmek; Linear değerleri `docs/design/linear-referans/README.md`'den. When I Work/Deputy ekran görüntüleri cita-acilis.md'deki bağlantılardan, "tahmin" etiketiyle.
- **Dal:** iş `e5-takvim` dalında (yerel, main'in 65 commit önünde, push edilmedi). Düzeltmeler aynı dalda sürer.

## Ölçüm sonucu (improve-ui, 2026-12-08)

- Hipotez (bölüm 6) tutmadı: takvimin yazı boyut/ağırlık dağılımı Görevler, Görevlendirme sırası ve Personel ile aynı (13 px ağırlıklı). Ayrışma yerleşim ve çizgide: seçili zemin/çizgi farkı 0.6; üç satırlık sayfa başı ve 22 px dönem başlığı; 1366 px'te 57/75 px eşit olmayan satırlar ve 19 px ölü şerit (26/62 boş hücre); panelde 4 sol kenar.
- Google Takvim ölçülmedi (Chrome eklentisi bağlı değil, yerleşik tarayıcıda oturum yok).
- Rapor (git dışı): `local-artifacts/olcum/takvim-uyum-rapor.html`; ölçümler `local-artifacts/olcum/takvim-uyum-*`.
