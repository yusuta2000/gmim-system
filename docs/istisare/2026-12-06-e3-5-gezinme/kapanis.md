# E3.5 kapanış sözleşmesi (ambition Adım 2)

Tarih: 2026-12-06. Ana sözleşme: [sozlesme.md](sozlesme.md).

1. **İstenen ve önerim.** Fatih: 09 bitince alt ajansız kapat, main'e birleştir, dalı sil; koşular yalnız GMİM, `user` + `admin`; kullanım sınırı yakın. Alanın en iyisi burada birleştirmeden önce yeşil ölçümün sahte yeşil olmadığını gösterirdi. Önerim: ölçüt denetiminin 5 BELİRSİZ satırını kapat, yürüyüşü bu iki rolle yeniden koş, sonra birleştir.
2. **Tür.** Derinlik: iş küçük ama "bitti" kanıta bağlı (yükseklik ve menzil bu kapanışta gerekmez; kalıcı akış E3.6'nın işi).
3. **Çıta.** Linear/GitHub sürüm disiplini: ana dala giren her şey yeşil test, yeşil derleme ve tekrarlanabilir ölçümle girer. Farkımız: ölçütün kendisi de bağımsız denetlendi.
4. **Ekip ve gerilim.** Test mühendisi (ölçüt gevşemesin) ↔ yayın sorumlusu (sınır dolmadan kapat). Hasımın sorusu: "Yeşil yürüyüş gerçek kopukluğu gizledi." Cevap: ölçüt denetimi 0 GEVŞETME; kalan BELİRSİZ satırlar sıkılaştırılır.
5. **Ham madde.** `scratchpad/e3-5/olcut-denetimi.md` (14 satır, 0 gevşetme, 5 belirsiz); 09 ikinci koşu özeti (`local-artifacts/olcum/gezinme/2026-12-06-b09-ikinci/ozet.md`: 37 geçiş, 1 kopuk); test-13 kaydı (2852 geçti, tsc 0, docs 0); `prisma/` farkı yok; main = origin/main.
6. **Yeni bilgi hipotezi.** Tahmin: sıkılaştırılmış G34/G35 ve geri alınan G22 bayrağıyla yürüyüş yine 0 kopuk çıkar; çıkmazsa kodda gerçek kopukluk vardır.
7. **Tasarım.**
   1. 09'u doğrula, birleştir → `git log`, ajanın kanıtı.
   2. Ölçüt düzeltmeleri (G22 geri, G34/G35 sıkı + doğrudan adres kolu, G40 bilet 13 adresi, G12 ve madde 2/9 ADR-0029'da), runbook rol kapsamı (GMİM, user + admin) → yürüyüş GMİM user + admin, `ozet.md` kopuk 0.
   3. Görsel bakış (kendim, envanter görüntüleri + kalıp kataloğu taslağı) → bulgu listesi bu dosyaya.
   4. Biletleri kapat (Status resolved, Answer).
   5. `main`'e `--no-ff` birleştir → `bun run test`, `bun run build`, `bun run docs:check` hepsi 0.
   6. Dal, worktree'ler, dev sunucusu temizliği → `git worktree list` yalnız ana klasör.
8. **Ölçü.** Tahmin: test sayısı ≥2852, kopuk 0, build geçer. Hakem: test, build, yürüyüş betiği; ölçüt için bağımsız denetim raporu.
9. **Önerdiğim kararlar.** Push (canlı yayın): main'e birleşip test ve build geçince tek push. Öneri: evet.
10. **Çerçeve dışı.** DESIGN.md uyarlaması, ADR-0024/0028 durum satırları, ekran listesi E4–E7 (E3.6'ya devredildi); `besideOwn` ölü dalı ve eski üç istişarenin taşınması (Fatih'in cevabı bekleniyor).

## Gerçekleşen

- Bilet 09 ikinci geçiş birleşti (066caa4): GMİM Ar.Gör + Temsilci yürüyüşü 36 geçiş, 0 kopuk; 2855 test.
- Ölçüt denetimi (bağımsız okur): 14 değişiklik, 0 gevşetme, 5 belirsiz. Kapanışta (8378054, fdceaf4): G34/G35 odağı tetiğe sıkılaştı, hazırlıksız G34b/G35b eklendi, G40 bilet 13 adresine (bcda322), "tümü" ADR-0029 madde 5'e yazıldı, madde 2/9 çelişkisi zaten çözülmüştü (madde 2 satırı madde 9'a atıflı).
- Tahmin tutmadı: G22'nin komut bayrağı gereksiz değildi. Bayraksız koşuda telefonda Reddet gerekçe sayfası menüyü Görevler'e çeviriyor; kod bunu açık komut sayıyor (task-reject-page). ADR-0029 madde 5'e "telefonda Reddet adımı" eklendi, bayrak geri kondu; G22 0 kopuk. Masaüstünde Reddet yerinde pencere; ölçüt 1 pencere altındaki listeyi görünmez sayıyor (ölçüm sınırı, bayrakla uygulanamaz).
- Değişen 7 geçişin yeniden koşusu (`local-artifacts/olcum/gezinme/2026-12-06-kapanis*`): 0 kopuk.
- Görsel bakış: Sıra ve Personel kişi kaydı ve karar çubuğu 1440 px'te aynı düzende; taşma 0 (09, 70 durum).
- Açık kalan (E3.6 ya da Fatih): iki çubuk aynı anda dolarsa alt alta çıkar (bugün Onaylar önlüyor); Onaylar'da basamak karar çubuğunun testi yok; derin yığında geri adı ekranın adı mı kaydın adı mı.
