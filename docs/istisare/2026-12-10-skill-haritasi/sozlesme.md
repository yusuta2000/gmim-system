# Skill haritası (istişare, 2026-12-10)

**Tür:** istişare. **Anladığım:** hangi iş adımında hangi skill çağrılır, bir skill sonraki adımda yeniden çağrılır mı, bu nereye yazılır ve Fatih bir skill'i nasıl çağırır. **Ana hat:** görev penceresi prototipi; bu oturumda kalan düzeltmelerin çoğunu `better-layout` ve `better-interface` buldu, ama ikisi de ancak Fatih çağırınca çalıştı.

## 1. İstenen ve önerim

Fatih: "hangi skill'i ne zaman çağırmamız gerektiğini bilmiyoruz, kaçırıyoruz; her yerde impeccable çağırmaya gerek yok; ilk adımda şu, sonra bu, belki beşinci adımda ilkini yeniden; nereye kaydedelim?"

Önerim: **tek bir skill haritası**: iş adımı → skill → ne zaman yeniden çağrılır → çıktısı. Yanında **sinyal tablosu**: Fatih'in sözü ("kaymış", "yazı farklı", "göze batıyor") → o katmanın sahibi skill. Harita tek yerde durur, öteki yerler ona bağlanır. Tasarım kapısı (hook) haritayı okur: ekran dosyasına yazmadan önce "o adımın skill'i" çağrılmış mı diye bakar, her seferinde `impeccable` istemez.

## 2. Tür

**Yükseklik.** Sonuç: Fatih'in bir hatayı göstermesine gerek kalmadan doğru skill o adımda kendiliğinden çağrılsın. Ölçü: bir ekran turunda Fatih'in bulduğu ve bir skill'in bulabileceği hata sayısı.

## 3. Çıta

- Bir kalite yönetim sisteminin **iş akışı + kontrol planı** (ISO 9001 süreç haritası, otomotivde control plan): her adımda hangi kontrol, hangi aletle, kim, ne zaman tekrarlanır. Bizim karşılığı: adım → skill → yeniden çağırma.
- Bizim farkımız: harita yalnız belge değil, kapı (hook) onu okur ve kanıt betiği (`docs/runbooks/skill-kaniti.md`) alt ajan kayıtlarıyla karşılaştırır.

## 4. Ekip ve gerilim

- **Tasarım sahibi (impeccable):** yeni yüzey ve yeni dünya kararı. Gerilim: açıklaması her şeyi kapsıyor ("design, critique, audit, polish …"), bu yüzden bütün ekran işini yutuyor; `better-*` skill'leri gölgede kalıyor.
- **Katman sahipleri (better-\*):** her biri tek katmanın sahibi (`improve-ui/references/katmanlar.md` tablosu zaten var). Gerilim: dar oldukları için kendiliğinden tetiklenmiyorlar.
- **Süreç (AGENTS.md "Skill sırası", issue-tracker tablosu):** brif ve bilet için var, ana oturumun prototip turları için yok.
- **Hasım sorusu:** "Harita yazıldı ama yine kaçırıldı, neden?" → harita okunmadı (kapı okumuyor), ya da sinyal tablosu Fatih'in kendi sözlerini içermiyor.

## 5. Ham madde (doğrulandı)

- `docs/agents/issue-tracker.md:43-53` "Skill seçimi" tablosu: ekran görünüşü için yalnız `impeccable → hallmark`; `better-*` yok.
- `AGENTS.md:70` "Skill sırası" örneği: `impeccable → hallmark → Emil`; `better-*` yok.
- `.claude/hooks/tasarim-kapisi.sh`: src altındaki her `.tsx`/`.css` yazımı için oturumda `impeccable` çağrılmış olmalı (Fatih kararı 2026-12-09, retro madde 1). Bu, "her yerde impeccable"ın kaynağı.
- `.claude/skills/improve-ui/references/katmanlar.md:5-15`: katman → sahip skill tablosu (erişilebilirlik, yerleşim, metin, tipografi, renk, yüzey, hareket, kullanılabilirlik, yapay görünüm).
- `docs/runbooks/skill-kaniti.md`: alt ajan kaydını bilet "Skill sırası" ile karşılaştıran betik; ana oturumu okumaz.
- Bu oturumun kanıtı: görev penceresinde Fatih'in "kaymış", "iki çubuk", "yazı farklı" dediği hataların hepsini `better-layout` / `better-interface` ölçümle buldu (sözleşme `2026-12-09-amac-ve-yol` §32, §34, §35); ikisi de prototip turlarında hiç çağrılmamıştı.

## 6. Yeni bilgi hipotezi

Göstermeden önce her ekran turunda `better-interface` çağrılırsa, Fatih'in bulduğu görünüş hatası sayısı yarıdan aşağı iner (bu oturumda Fatih'in 9 görünüş düzeltmesinden 7'sini skill ölçümü buldu).

## 7. Tasarım (taslak harita)

### Adım → skill

| Adım | Skill | Yeniden çağrılır |
|---|---|---|
| Yeni terim, kavram ya da ilişki (ör. Şube) | `domain-modeling` | Her yeni terimde |
| Belirsiz istek, karar ağacı | `grilling` | Karar değişince |
| Kalıp seçimi | Önce DESIGN.md kalıp kataloğu okunur (skill değil). Katalogda yoksa ya da yeni yüzey/yeni görünüş ise `impeccable` (shape / new-work) | Yeni yüzeyde |
| Prototip kurulumu | `prototype`; davranış için `ui-sdk`; ortak parça API'si değişirse `vercel-composition-patterns` | Her turda prototip |
| Kod yazarken | `tdd` → `vercel-react-best-practices`; CSS/tarayıcı özelliği için `modern-web-guidance` | Her kod adımında |
| **Göstermeden önce** (her tur) | `better-interface` (yedi katmanı birlikte) | **Her gösterimden önce** |
| Tek katman düzeltmesi | Katmanın sahibi (aşağıdaki sinyal tablosu) | O katman her değiştiğinde |
| Stil uyumu ("bizim tasarıma uymuyor") | `impeccable critique` + DESIGN.md | Uyum şüphesinde |
| Hareket | `animate` / `review-animations` | Hareket eklenince |
| Kod incelemesi | `code-review` | Birleştirmeden önce |
| Kayıt | `domain-modeling` (sözlük), ADR | Karar anında |

### Sinyal → skill (Fatih'in sözleriyle)

| Fatih şunu derse | Skill |
|---|---|
| "kaymış", "hizasız", "boşluk kötü", "büyük", "dar ekranda bozuluyor" | `better-layout` |
| "yazı farklı", "yazı büyük/küçük", "kalın" | `better-typography` |
| "Tab gitmiyor", "odak görünmüyor", "klavyeyle" | `better-accessibility` |
| "bu söz yanlış", "ne demek bu", "hata mesajı" | `better-writing` |
| "renk", "soluk", "okunmuyor" | `better-colors` |
| "köşe", "gölge", "iki çubuk", "ikon" | `better-ui` |
| "hareket", "zıplıyor", "yavaş açılıyor" | `better-motion` / `animate` |
| "bütün ekran kötü", "göze batıyor" (yer belirsiz) | `better-interface` |
| "bizim tasarımımıza uymuyor" | `impeccable critique` |
| "bu kavram yanlış", "şube/ders/sınav" | `domain-modeling` |

### Fatih'in çağırma biçimi

`/<skill> <çalışılan şeyin sözlükteki adı>`, ör. `/better-layout görev penceresi`. Skill kendi başına bir yere gitmez; ad, ajanın neyi ölçeceğini söyler. Sözlükte adı olmayan şey için ekran adresi verilir (`/calendar?pencere=c`).

### Nereye

1. **Tek kaynak:** `docs/agents/skill-haritasi.md` (yukarıdaki iki tablo). `issue-tracker.md`'deki "Skill seçimi" tablosu buna bağlanır ve kalkar; `AGENTS.md` madde 7 örneği haritaya işaret eder.
2. **Kapı:** `tasarim-kapisi.sh` "impeccable çağrıldı mı" yerine "haritanın ekran adımlarından bir skill çağrıldı mı" diye bakar; gösterimden önce `better-interface` şartı ayrı bir denetim (ekran görüntüsü / gösterim mesajı öncesi) olarak eklenir.
3. **Kanıt:** `skill-kaniti` betiği aynı haritayı okur.

## 8. Ölçü

- Tahmin: harita + kapı sonrası ilk iki ekran turunda Fatih'in bulduğu görünüş hatası ≤ 2 (bu oturumda tur başına 3–5).
- Hakem: düzeltme defterindeki "görünüş" satırları sayısı ve `skill-kaniti` çıktısı.

## 9. Önerdiğim kararlar (Fatih'in)

1. **Tasarım kapısı değişsin:** her ekran yazımında `impeccable` yerine haritadaki adımın skill'i yeterli; yeni yüzey ve yeni görünüşte `impeccable` yine şart. Önerim: evet (2026-12-09 retro madde 1 kararını değiştirir; ADR ile).
2. Gösterimden önce `better-interface` zorunlu olsun. Önerim: evet.
3. Harita `docs/agents/skill-haritasi.md`'de tek kaynak olsun. Önerim: evet.

## 10. Çerçeve dışı

- `impeccable`'ın açıklamasını daraltmak (skill dosyasını değiştirmek Fatih'in kararı; yerel kopya).
- Ana oturum kayıtlarını da `skill-kaniti`'ye okutmak.
- Ajan sistemi denetimi dalının (ADR-0047–0049) kapı değişiklikleriyle çakışma: birleştirmede bakılır.
