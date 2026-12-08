# Açık işler envanteri ve sıra taslağı (2026-12-08)

Kaynaklar: `docs/status/CURRENT.md` "Açık kapılar"; `docs/design/urun-temeli/ekran-listesi.md` (E4–E7, Ş1–Ş3, §5); temsilci görüşmesi (`docs/istisare/2026-12-07-sinan-gorusmesi/sozlesme.md` §2); düzenleme açığı (`docs/superpowers/specs/2026-12-01-duzenleme-acigi-istisare.md` §5b–5c); E3.7 sörvey girdileri (`docs/istisare/2026-12-07-kapanmis-isler-sorveyi/olcum.md` §"Sonraki işler"); E4 sözleşmesi; 2026-12-07/08 logbook'larının "Remaining work" bölümleri; `.scratch/*/issues` (açık bilet 0); bu klasörün `sozlesme.md`'si (Takvim ikinci tur).

Durum, yerel `main` `0debc6b` ile `origin/main` (1 commit geride: yalnız Hydrogen–Sonnet belgesi) üzerinden okundu.

## 0. Şu an canlıda olup kapısı kapanmamış iş

| İş | Kanıt | Eksik |
|---|---|---|
| E5 Takvim (14 bilet) + Takvim görsel uyumu (10 bilet) | `origin/main` `a20036c`, `b95d78e` içeriyor → Vercel'de yayında. `CURRENT.md` hâlâ "push yok" diyor (eskimiş) | Claude kapısı: `code-review`, bağımsız görsel inceleme, `hallmark`, `better-writing` (metin tablosu), `changelog.ts` kaydı (en üst kayıt giriş ekranı; **Takvim kaydı yok**, yöneticiler değişikliği Raporlar → Değişiklikler'de göremiyor), logbook kapanışı, `CURRENT.md` düzeltmesi, envanter temel çizgisi güncellemesi |
| Giriş ekranı improve-ui | `0e0c93f` canlıda; changelog kaydı var | Gerçek kullanıcı süre testi (ölçülmedi, kabul edilebilir) |

## 1. Ekran işleri (şemasız)

| Kod | İş | Kaynak | Bağımlılık | Not |
|---|---|---|---|---|
| **T2** | Takvim ikinci tur: bildirilen görev "onay bekliyor" (hata), ders çipi yerinde kart, Ar.Gör kendi ders programını girer, sınav kaydı nerede açılır | Fatih 2026-12-08 (`sozlesme.md` §2) | Kayıt açılış ilkesi kararı | Kullanılan ekran; temsilcinin ana yüzeyi |
| **K** | Kabuk: ortak ipucu (kısayollu) + bölme aç/kapa (Takvim, Onaylar, Personel, Sıra) | Fatih 2026-12-08 | Yeni kalıp (ADR-0033) | `@ui-sdk/react` Tooltip/Resizable var, bağımlılık yok |
| **E4** | Görevler: Peek kalkar, tam sayfa kayıt, "3 / 25", telefonda arama üstte; Duyurular da | Ekran listesi; E4 sözleşmesi Q1–Q5 (cevapsız) | Kayıt açılış ilkesi kararı (Q5 "kenar yok" önerisi T2 ile çelişebilir) | Düzeltme defterinin ölçüm işi (E4 kapanışı tekrar oranı) |
| **E5.5** | Form parçaları: tarih 6, saat 4, sayı, açılır liste, arama, onay kutusu, ipucu ~7 (33 yer) | ADR-0036; temsilci m4 saat hatası | — | E6'dan önce (karar verilmiş) |
| **E6** | Görev penceresi: "kim uygun", başlık = barem, süre yarım saat listesi, G06–G08; "Bir tane daha" belirsizliği | Ekran listesi; temsilci m7–8 | E5.5; saat alanı için Ş5 | |
| **E7** | Gelen kutusu kuyruk + Ayarlar; G04; temsilcinin gelen kutusundan kabul edebildiğini bilmemesi (m17) | Ekran listesi; temsilci m17 | E1 kuyruk parçası | |
| — | E1 kalanları: satır 61 px, klavyeyle karar ve sayaç, toplu kararda 409 hatası kayboluyor | E1 logbook | — | 409 hatası gerçek hata; diğerleri cila |
| — | Temsilcinin **kendi** bildirdiği görevi kendi onaylaması | CURRENT | Kural kararı (Fatih) | Q3/ADR-0038'den ayrı |

## 2. Şema paketi (repo sahibi, tek migration)

| Kod | İş | Durum |
|---|---|---|
| Ş1 | Değişiklik kaydı (atayan, onaylayan, puan değişikliği) | Paket hazır değil |
| Ş2 | Geri çevirme / onaylanmama ayrı durum + neden | — |
| Ş3 | Yokluk (Ar.Gör girer, takvimde görünür, eşit payı düzeltir) | Önerilen ek: "Meşgul (saatli)" türü |
| Ş4 | Kendime Notlar | Önerildi (temsilci m10) |
| **Ş5** | Görev başlangıç–bitiş saati | E5'te söz verildi, tabloya **yazılmadı** |
| **Ş6** | Ders programı satırına dönem bağı | Yeni (2026-12-08) |
| — | Görev `periodId` (kapalı dönem koruması gözetmenlikte çalışmıyor) | Taslak migration var (`prisma/migration-drafts/`) |
| — | Telefon takvimi aboneliği (.ics, kişiye gizli adres) | Şema ister |

## 3. Veri bakımı (dry-run → Fatih onayı; production repo sahibinde)

- Fizik 1 sınavının 5 kaydı: salt okuma teşhisi (`fizik1-sorgu.sql`) çalıştırılmadı.
- MAT sınavının bağsız 4 gözetmenlik görevi: temsilci arayüzden düzeltecek.
- Tam resmi adlar: liste hazır (`.scratch/tam-adlar/liste.md`, 9 kişi); veritabanına yazma bekliyor.
- Eski dönem ders programı satırları: sayılmadı; temizleme yolu yok.
- Yetim gözetmenlik görevi sorgusu; Raporlar → Düzeltme planı gerçek veride hiç çalışmadı.
- Barem adları ve açıklamaları (temsilci m11: "Dr. Ar.Gör ders verme"); ücretli ders kuralı sözlüğe (m12).
- Workbook senkron: DUİM ilk senkronu ve gerçek hesapla duman.

## 4. Güvenlik ve altyapı

- Next.js 16.2.11 yaması; giriş güvenliği (pasif kişi girişi, oturum iptali, deneme sınırı, şifre uzunluğu): ayrı spec bekliyor.
- Neon parolası git geçmişinde (rotation repo sahibinde); eski giriş bilgilerinin dış sistemlerde iptali.
- Staging `PORTAL_URL`, production `FIX_PLAN_EMAILS` (repo sahibi).
- Hız hissi (ADR-0037): sunucu bölgesi → ölçüm → TanStack Query; bilet yok.
- Rate limiting için ortak depo; Core Web Vitals ölçümü; klavye/odak derin testi; `SISTEM_DOKUMANTASYONU.md` Bölüm 10 eskimiş.

## 5. Bildirim ve iletişim

- WhatsApp'ta bildir (`wa.me`), istişare taslağı var.
- E-postalar İTÜ filtresinde Junk; temsilci "e-postalar kutuyu dolduruyor" (m13).
- Sınavdan bir gün önce hatırlatma.

## 6. Düzenleme açıkları ve eksik özellikler (2026-12-01 listesi, kalanlar)

- Görev düzenleme (açıklama, tarih, barem); kişi bilgisi düzenleme; barem düzenleme kodsuz.
- Silmede "Geri al"; kayıt başına değişiklik geçmişi (Ş1'e bağlı).
- Ar.Gör'ün kabul ettiği gözetmenlikten "gelemiyorum" / takas.
- Excel'den sınav programı içe aktarma; sınav kopyala; takvimde sürükle-bırak.
- Eşzamanlı tıklama yarışlarının gerçek veritabanında testi.

## Sıra (grilling 2. turda Fatih onayladı, 2026-12-08: Q1 sıra, Q2 karar oturumu kapsamı, Q3 şemayı biz hazırlarız, Q4 veri bakımı E5 kapanışından sonra)

İlk taslak her işi "önce" ve "küçük" diye koydu (Fatih: "her şeyi her şeyin öncesine alıyoruz"). Sıra ölçütü artık açık:
(a) bitmemiş iş önce kapanır; (b) Fatih'in gözüyle denenecek kararlar tek tek değil, **toplu bir karar oturumunda** verilir (E5'te tuvalde yapıldığı gibi); (c) yatay kural (bütün ekranları bağlayan) dikey işten (tek ekran) önce karara bağlanır; (d) temsilcinin doğrudan işine yarayan ve Fatih kararı gerektirmeyen iş paralel hatta yürür.

| # | İş | İçindekiler | Neden bu sırada | Bağımlılık |
|---|---|---|---|---|
| 1 | **E5 kapanışı** | E5 + Takvim uyumu kapısı (`code-review`, görsel inceleme, `hallmark`, `better-writing`), değişiklik günlüğü, `CURRENT.md`; kapıda çıkan durum etiketi hatası (aşağıda) | Canlıda kapısız iş. Kanıt: `origin/main` kapı commit'i yok, changelog'da Takvim kaydı yok | — |
| 2 | **Karar oturumu (toplu)** | Kayıt nerede açılır (Takvim, Görevler, Gelen kutusu: yatay kural); panel aç/kapa; ders çipi kartı; ipucunun görünüşü. Tuvalde/prototipte birlikte denenir | E4 ve E7'nin açılış satırı ve T2 buna bağlı. Fatih: "bunları birer birer değil toplu bakıp deneyip karar vereceğiz" | 1 |
| 3 | **K + T2** | Ortak ipucu, bölme aç/kapa, Takvim ikinci tur (ders kartı, Ar.Gör kendi ders programı, kayıt açılışı); ilk bilet Next.js 16.2.11 | 2'nin kararlarını uygular | 2 |
| 4 | **E4 Görevler** | Spec 2'nin kararıyla yeniden okunur | | 2, 3'ün ipucu parçası |
| 5 | **E5.5 → E6** | Form parçaları, sonra görev penceresi (saat alanı Ş5 ile) | ADR-0036 sırası | Ş5 canlıda |
| 6 | **E7** | Gelen kutusu + Ayarlar | | 2 |

Paralel hatlar:
- **Veri bakımı** (1'den sonra, 2–3 ile paralel; ekran koduna dokunmaz): Fizik 1 teşhisi, tam adlar, eski ders programı sayımı. Dry-run sayıları Fatih'e; canlı yazım repo sahibinin oturumunda.
- **Şema paketi**: migration, kod ve staging denemesi bu oturumlarda hazırlanır (3 ile paralel; dosya çakışması yok: `prisma/`, `src/app/api/`); repo sahibi yalnız canlıya uygular. 5'ten önce canlıda olmalı.
- **Bildirim** ve **düzenleme açıkları**: 6'dan sonra ayrı istişare.

### Durum etiketi hatası: tek ekran değil, tek kök

Uygulamanın tek durum sözlüğü `src/lib/format.ts:207–208` (atanmış → "Yanıt bekliyor", bildirilen → "Onay bekliyor"). Takvim kendi üç durumlu sözlüğünü kurmuş, ikisini birleştirmiş: `calendar-board.ts:355,425` (eşleme), `month-grid.tsx:120` (Ar.Gör ve Benim yüzü), `roster-grid.tsx:30` ve `:497` (Bölüm ızgarası ve lejant), `department-day-panel.tsx:18` (gün paneli). `exam-record.tsx:58` gözetmen satırıdır, orada "yanıt bekliyor" doğru. Düzeltme: takvim dört durumu taşır ve metni tek sözlükten alır; beş yer birlikte değişir, bir test sözlük dışı durum metnini yakalar.

### Next.js yaması: gerçek durum

Kurulu sürüm 16.2.10 (`node_modules/next/package.json`). `bun audit` 16.2.11'in kapattığı 3 yüksek, 2 orta uyarı gösteriyor. Uygulanabilirlik: özel sunucu yok (Vercel), sunucu eylemi (`'use server'`) yok, `src/proxy.ts` yalnız çerez varlığına bakıyor ve asıl yetki API'de. Yani acil değil; 3. işin ilk bileti olarak ayrı commit, `test` + `build` ile.
