# Kapanmış işlerin yeni düzene göre sörveyi (E3.7?) — ajan sözleşmesi (ambition Adım 2)

Tarih: 2026-12-07 · Tür: istişare · Durum: Fatih anlaştı ("o zaman düzgünce yap", 2026-12-07; §9 kararları evet). Spec: [E3.7](../../specs/2026-12-07-e3-7-kapanmis-isler-sorveyi.md).

## 1. İstenen ve önerim

Fatih: E3.6 yeni düzeni (DESIGN.md kalıp kataloğu, ADR-0029/0033/0034, kalıp testi, envanter, kanıt kapısı) kurdu; ama E3.6'ya kadar **kapanmış** işlerde (E1, E2, E3, E3.5 ve öncesi) bu düzene uymayan eksikler olabilir. E3.6 spec'i yalnız **açık** işlere "değişiklik bildirimi" yazdı (spec "Değişiklik bildirimi", hikâye 29); kapanmış işleri bulma ve düzeltme görevi tanımlanmadı. Sonraki E4–E7 bazı eksikleri kendi ekranında düzeltebilir. Bu iş E3.7 mi olmalı?

Önerim: evet, E3.7 — ama tek parça değil, E3.5'in yöntemiyle iki adım: **önce bul (sörvey), sonra yerine dağıt ve kalanı toplu düzelt.** Ve E3.7'den önce iki ön koşul:
1. **E3.6'nın ölçüm aleti kör noktasını kapatır** (açılış hâli ölçülmüyor; kalıp testi yalnız parça varlığına bakıyor). Kör alet ile sörvey yapılırsa Sıra gibi sapmalar yine kaçar. Bu, E3.6'nın kendi kabul ölçütü (hikâye 30) — E3.6'nın içinde kapanır.
2. **E3.5'in açık kutuları E3.5'te kapanır** (bilet 09: bağımsız görsel inceleme, Fatih'in gözü, `besideOwn` silme önerisi). Sözleşme v5 kuralı: "düzeltme hatayı üreten işin içinde kapanır." E3.7'ye taşınmaz; aksi hâlde kural kendi ilk uygulamasında delinir.

Alanın en iyisinin burada ayrıca yapacağı: sörveyi ekran ekran değil **kalıp × ekran × durum** matrisiyle yapmak (açılış, kayıt açık, yığın, telefon, koyu) ve her bulguyu **yerine** bağlamak: o ekranı zaten açacak bir iş varsa (E4–E7) o işin spec girdisi olur; yoksa E3.7'nin düzeltme biletine girer. Böylece aynı ekran iki kez yapılmaz.

## 2. Tür

**Derinlik** (sörveyin kapsamı ve doğruluğu) + **yükseklik** (sörvey bir kez değil, her yeni kural sonrası aynı aletle tekrar koşulabilsin: "kural değişti → sörvey betiği koşar → bulgular yerine düşer"). Menzil: klas kuruluşlarının yeni kuralı mevcut filoya uygulama yöntemi (aşağıda).

## 3. Çıta

- **Klas kuruluşları (bildiğim):** yeni kural çıkınca mevcut gemilere geriye dönük uygulanacak maddeler belirlenir; sörveyde bulunan eksik "condition of class" olarak vadeyle kayda girer; vade çoğu zaman gemi zaten havuza gireceği tarihtir. Bizde: bulgu → vade = o ekranı açacak E-işi; ekranı açacak iş yoksa ayrı onarım (E3.7 düzeltme biletleri).
- **Tasarım sistemi benimseme takibi (bildiğim):** GitHub Primer ve Shopify Polaris, bileşen benimsenmesini ve eski kalıp kullanımını otomatik sayar (lint + kullanım panosu); eski kalıp sayısı yalnız azalır. Bizde envanter + kalıp testinin IZIN listesi aynı işi görüyor.
- Bizim farkımız: sörvey bulgusu otomatik olarak "yeri" ile birlikte yazılır (E4–E7 ya da E3.7), ve sörvey aleti E3.6'nın kendi kapısı olduğundan sonraki her kural değişikliğinde tekrar koşar.

## 4. Ekip ve gerilim

- **Sörveyör (denetim):** her ekranı her durumda Personel/Onaylar gibi referans ekranla yan yana ölçer. İtiraz: kapsam büyür, iş biter mi? Cevap: E3.5'teki gibi önce sayı, sonra spec; kapsamı GMİM + Ar.Gör + Temsilci (bellek: kosular-yalniz-gmim-argor-temsilci).
- **Ürün (Temsilci'nin işi):** her bulgu düzeltilmeye değmez; atama işini (en sık iş) bozan önce. İtiraz: öncelik yoksa E3.7 E4'ü aylarca geciktirir. Cevap: E4–E7'nin ekranına düşen bulgular E3.7'de düzeltilmez, o işin girdisi olur; E3.7 yalnız başka işin açmayacağı ekranları düzeltir.
- **Planlama:** ekran listesi "Sıra kuralı: bir sonraki spec öncekinin uygulaması bitince yazılır". İtiraz: E3.7 araya girince E4 gecikir. Cevap: E4'ün spec'i sörvey bulgularını girdi olarak ister; sörvey E4 spec'inden önce bitmeli, düzeltmesi E4 ile paralel olabilir (dosya çakışması yoksa).
- **Hasımın sorusu — "E3.7 başarısız oldu. Neden?"** (a) Kör aletle sörvey yapıldı, sapmalar yine kaçtı → ön koşul 1. (b) Bulunanlar "sonra" diye bir listeye yazıldı, kimse açmadı → her bulgunun yeri ve vadesi zorunlu, düzeltme defterine bağlı. (c) E3.5'in açıkları E3.7'ye yığıldı, v5 kuralı delindi → ön koşul 2. (d) Bilet "çözüldü" ama amacı tutmadı (Sıra bilet 13) → kabul, spec'in Problem Statement'ındaki somut durumu tarayıcıda yeniden üretir.

## 5. Ham madde, yöntem, alet

Kanıt (yoklandı):
- E3.6 spec yalnız açık işleri sayıyor: "Değişiklik bildirimi. E3.6 kapanırken her açık iş için tek satır" (`docs/specs/2026-12-06-e3-6-tasarim-duzeni.md`, Implementation Decisions); Out of Scope: "E3.5'in kendi düzeltmeleri (bilet 10–13) ve kabulü (bilet 09): E3.5'te."
- Kapanmış işlerde uyumsuzluk var: ikinci mutabakat 20 "kodda tutmuyor" satırı buldu, çoğu E3.6'dan önce koddaydı (`docs/istisare/2026-12-06-tasarim-yonetisimi/mutabakat-ikinci-kosu.md`); Sıra açılışta tam genişlik tablo, seçimle yeniden diziliyor (E3.5 bilet 10 notu "Seçim yokken liste tam genişlikte"; tarayıcı karşılaştırması 2026-12-07, `scratchpad/kiyas/`).
- E3.5 açık: bilet 09'da iki boş kutu (bağımsız görsel inceleme, Fatih'in gözü) ve `besideOwn` silme önerisi (`src/components/entity/record-navigation-context.tsx:321`).
- Ekranların E4–E7 kapsamı (`docs/design/urun-temeli/ekran-listesi.md` §1): Görevler (E4), Takvim (E5), görev penceresi (E6), Gelen kutusu + Ayarlar gruplaması (E7). **Başka işin açmayacağı ekranlar:** Onaylar (E1), Görevlendirme sırası (E2), Personel/kişi kaydı (E3), Duyurular (yalnız Peek istisnası E4'te), Hesap, Raporlar, yönetim ekranları (Veri Aktarımı, Puan Baremleri, Dönem, Yurtdışı Telafisi — E7 yalnız gruplar), giriş ekranı.

Alet: kalıp testi (`src/test/kalip-uygunlugu.test.ts`), envanter (`scripts/olcum/envanter/`), gezinme yürüyüşü (`scripts/olcum/gezinme/`), mutabakat yöntemi, işi yapmamış okur (görsel), Playwright yan yana karşılaştırma.

## 6. Yeni bilgi hipotezi

Tahmin: E4–E7'nin açmayacağı ekranlarda 15–30 uyumsuzluk çıkar; bunların yarıdan fazlası "açılış hâli" ve "durum" türünden (Sıra gibi), yani bugünkü kontrollerin göremediği tür. Bu doğruysa asıl öğrenilen: kalıp uygunluğu parça değil **durum** düzeyinde tanımlanmalı.

## 7. Tasarım (anlaşmadan sonra)

0. **E3.6 içinde:** kalıp testi/envanter açılış hâlini ölçer (kuyruk/rehber ekranı seçimsiz açılışta bölünmüş mü, ilk kayıt seçili mi; Sıra bugün kırmızı vermeli). Bitti: `e2ce3d4` ve bugünkü uçta Sıra kırmızı; kabul sınavı yeniden.
1. **E3.5 içinde:** bilet 09'un açıkları (görsel inceleme, `besideOwn` kararı, Fatih'in gözü); Sıra'nın açılış hâli bilet 10/13'ün artığı olarak E3.5'te açılır (v5 kuralı) — ürün sorusu (tablo mu kuyruk mu) Fatih'e.
2. **E3.7 sörvey:** bütün ekranlar × durum (açılış, kayıt açık, yığın, telefon, koyu) × Ar.Gör/Temsilci; referans ekran Onaylar/Personel; çıktı: bulgu tablosu (ekran, durum, kural, kanıt, yer: E4–E7 ya da E3.7). Bitti: tablo git içinde; işi yapmamış okur ikinci kez örneklem koşar.
3. **Dağıtım:** E4–E7'ye düşenler ekran listesindeki satıra "girdi" olarak yazılır; E3.7'ye kalanlar için spec + toplu bilet (E3.5 yöntemi).
4. **E3.7 düzeltme:** biletler; kabulde sörvey aleti yeniden koşar → E3.7 bulguları 0.

## 8. Ölçü

- Tahmin yukarıda (§6), sonuçtan önce.
- Hedef: E4–E7 dışındaki ekranlarda kalıp/durum uyumsuzluğu → 0; her bulgunun yeri ve vadesi dolu (100%).
- Dış hakem: kalıp testi + envanter (makine), işi yapmamış okur (örneklem), Fatih'in gözü.

## 9. Önerdiğim kararlar (Fatih)

1. **E3.7 açılır:** "Kapanmış işlerin yeni düzene göre sörveyi ve E4–E7 dışındaki düzeltmeler"; önce sörvey, sonra spec ve bilet. Öneri: evet.
2. **Ön koşullar yerinde kapanır:** E3.6'nın açılış-hâli ölçümü E3.6'da; E3.5'in bilet 09 açıkları ve Sıra açılış hâli E3.5'te. Öneri: evet.
3. **Sıralama:** E3.6 ön koşulu → E3.5 kapanışı → E3.7 sörvey → E4 spec'i sörvey bulgularını girdi alır; E3.7 düzeltmeleri E4 ile dosya çakışması yoksa paralel. Öneri: evet.

## 10. Çerçeve dışı

- E3.6'nın main'e birleşmesi (Fatih).
- Bölüm Başkanı, Dekan, DUİM sörveyi (ilk koşu GMİM Ar.Gör + Temsilci).
- Şema işleri (Ş1–Ş3).
