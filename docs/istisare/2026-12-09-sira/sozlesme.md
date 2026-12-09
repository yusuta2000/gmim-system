# Sıra: Takvim kayıt açılışı, açık Takvim işleri, hesap devri (2026-12-09)

Tür: istişare. Fatih: "Takvim'de doğru olanı geri alırken sildin; göreve basınca yeni sayfa açılıyor, düzeltelim. Başka ne vardı? Vercel/GitHub devri. Ne yapalım?"

## 1. Bulgu: ne kayboldu, ne duruyor

- Canlı Takvim bugün kaydı **tam sayfa** açıyor (ADR-0042 madde 7). Fatih'in "yeni sayfa açıyor" dediği bu.
- 3. turda kurulan iyi hâl (sağ kenar bölmesi; ana panel taşması 0; açılış 124–193 ms; kalem ve ⋯ baş satırda; eksik gözetmen başta "Ata" ile) **silinmedi**. İki yerde duruyor:
  - git dışı kopya prototip: `src/app/(portal)/calendar/prototip/` (`.git/info/exclude:9`), ölçüm `.scratch/karar-oturumu/sonuc3-duzeltme.json`, görüntüler `.impeccable/kanit/karar-oturumu/3-duzeltme/`;
  - main'deki seçenek prototipi `/calendar?variant=a` (commit `f099b6d`).
- Ama hiçbiri gerçek ekranın varsayılanı değil. Prototip kuralı gereği gerçek koda taşınmadı. Kayıp his buradan.
- Fatih'in son oturumdaki sözü: "A'yı zaten biz yapmamış mıydık" → seçilen yön A (kenar bölmesi). Kayda geçmemişti; ADR bu işin ilk adımı.
- `main` = `origin/main` (2026-12-09 kontrol).

## 2. Önerim: üç iş, bu sırayla

1. **Hesap devri, yusuta yanındayken.** Kişiye bağlı tek iş bu: yusuta'nın GitHub, Vercel ve Neon girişi gerekiyor. Plan hazır: `docs/istisare/2026-12-09-hesap-devri/sozlesme.md` §7. Tahmin 1 saat, yayın kesintisi 0.
2. **Takvim A'yı gerçek koda al.** Kapsam: kayıt (sınav, görev, ders, gün) ≥1280 px'te sağ kenar bölmesinde açılır, ızgara yerinde kalır; telefonda tam sayfa sürer. Değerlendirmenin kabul edilen 4–6. maddeleri birlikte: gün başlığına basınca gün aynı bölmede (kalıcı gün paneli kalkar), Düzenle ve ⋯ baş satırda, tek kaydırma ve 2 sn beklemenin düzeltmesi (`docs/istisare/2026-12-08-karar-oturumu/degerlendirme.md` §2). Yüzen kart ve üzerine gelince önizleme yok (aynı dosya, madde 1–3 ret).
   - Kayıt: ADR (ADR-0042 madde 7 ve ADR-0043 madde 3 "Değişti"), DESIGN.md Takvim satırı, aynı commit.
   - Kaynak: kopya prototipin `pane.tsx`, `exam-pane.tsx` parçaları; gerçek `RecordContainer` ile.
   - Hakem: `kirik.mjs` (taşma 0, açılış < 300 ms, 1280/1440 görünen kişi satırı), gezinme yürüyüşü 0 kopuk, Fatih'in kendi ekranı.
   - Skill sırası: `tdd` → `impeccable` → `vercel-react-best-practices` → `hallmark` → `code-review`.
   - Bitince: `?variant=` prototipi ve git dışı kopya kaldırılır (liste Fatih'e, onayla).
3. **Kalan Takvim işleri** (takvim ikinci tur, `docs/istisare/2026-12-08-takvim-ikinci-tur/sozlesme.md`): simge düğmelerine ipucu (0/16), Ar.Gör'ün kendi ders programını girmesi (ADR-0002, negatif test), Ş paketi (görev saati, program dönemi, "meşgul"; şema, repo sahibinde). E5 yönetici dağıtım panosu ve Fizik 1 teşhisi `CURRENT.md` sırasında.

## 3. Hasım sorusu

"Bölme yine başarısız oldu, neden?" → kopyadan kopya aldık ve gerçek ekranın araç satırı, Ay/Gün görünümleri, Benim yüzü düştü (düzeltme defteri 2026-12-08). Önlem: yalnız açılış değişir; öteki her şey bugünkü koddan.

## 4. Fatih'e ayrılmış kararlar

- Sıra: devir önce (yusuta yanındayken), Takvim A sonra. Öneri: evet.
- Takvim A'yı kim uygular: ADR-0044 uygulayıcı dağılımı; öneri Claude bu oturumda, alt ajan yok (son oturumdaki güven kaybı).

## 5. Çerçeve dışı

- Görevler ekranında kayıt açılışı (E4'e kaldı; Fatih: "takvim ok, görevler ok değil").
- Linear'ın nerede örnek alınacağı (Fatih: "başka zamanda").
- "minneler": sesli yazımdan; anlamı netleşmedi.
