# improve-ui turu: Yeni görev / Görev bildir penceresi (ajan sözleşmesi, ambition Adım 2)

Tarih: 2026-12-04 · Kapsam: `task-compose.tsx` penceresi, Temsilci ("Yeni görev": Görev ata / Kayıt bildir) ve Ar.Gör ("Görev bildir": Onaya gönder) · 1440 · 390 · 360 · 360-yazı130.

## İkinci deneme (ilk öneriler geri çekildi)

İlk rapordaki öneriler geri çekildi: kontrollerin yerini değiştirmekten ibaretti, ayrıntılar uydurulmuştu, elle taklit çizimle sunulmuştu (Fatih: "slop ötesi kötü işler"; `.claude/skills/improve-ui/DUZELTMELER.md` son satır). Ölçüm bulguları geçerli: `local-artifacts/olcum/2026-12-04-gorev-pencere-once/`.

1. **İstenen ve önerim.** Fatih önerilerin düzeltilmesini istedi. Alanın en iyisi öneriyi resimle değil gerçek ekranla getirirdi: projenin bileşenleriyle, staging verisiyle çalışan, atılacak bir prototip. Öneri sayısı az, her öğesi bir bulguya dayalı.
2. **Tür.** Derinlik. Yükseklik değil (akış tek pencere), menzil yalnız yöntemde (koşullu form alanı: yalnız gerektiğinde açılan alan, form oluşturucularda yerleşik).
3. **Çıta.** Linear "New issue" (ölçüldü, `docs/design/linear-referans/README.md` son bölüm). Aşılacak yer: puanın nereden geldiği pencerede açıkça görünür (Linear'ın karşılığı yok).
4. **Ekip ve gerilim.** Tasarım yönetmeni (impeccable critique A) ↔ mekanik kanıt (impeccable detect, B) ↔ puan kuralının sahibi (barem/kabul/onay kuralları değişmez). Hasım sorusu: "Yeni pencere daha temiz ama temsilci barem dışı puanı nasıl gireceğini bulamadı." Bu, prototipte adım adım denenir.
5. **Ham madde.** Kod: `src/features/tasks/components/task-compose.tsx`, `task-form.tsx`, kişi seçici `src/features/calendar/components/supervisor-actions.tsx:116-137`. Ölçüm ve bilişsel yürüyüş: yukarıdaki klasör. Staging barem: 7 kategori (Bölüm Toplantısı 2 … Gözetmenlik (mesai dışı) 5).
6. **Yeni bilgi hipotezi.** Tahmin: kural tek kontrole toplanınca masaüstünde özellik satırı 1, telefonda 2 satır olur; barem dışı puan 1 tık uzar.
7. **Tasarım.** (a) impeccable critique: A Opus, B Sonnet, ayrı ayrı. (b) Eleştiriden tek öneri (impeccable shape). (c) Ayrı çalışma kopyasında (`../gmim-prototip`, detached worktree, commit yok) prototip, kendi sunucusu 3002. (d) Her durum gerçek ekran görüntüsü; ajan tam boyutta Linear'ın yanında kendisi bakar. (e) Rapor: bugün / prototip / çıta.
8. **Ölçü.** Hakem: aynı ölçüm betiği prototip üstünde (satır sayısı, axe, taşma), impeccable detect. Hedef: masaüstü 1 satır, telefon ≤ 2 satır, axe 0.
9. **Önerdiğim kararlar.** En çok bir; raporda.
10. **Çerçeve dışı.** Temsilcinin kendi kaydını onaylaması (CURRENT.md açık kapı); diğer 4 yerel kişi listesi.

## Üçüncü çağrı (aynı gün, Fatih iki güncel ekran görüntüsüyle yeniden `/improve-ui` dedi)

- İkinci denemenin sonucu kayıtta yok (logbook, CURRENT.md'de iz yok); Fatih'in gördüğü belli değil → anlaşmada tek karar olarak soruldu.
- İkinci denemeye kendi gözümle Linear'ın yanında baktım; dokunmadığı görünüm katmanı: özellik düğmeleri 48 px kutu (Linear 24 px hap), "Görev bildir"de başlık altında odak çizgisi (Linear'da yok), alt satırda ayırıcı çizgi (Linear'da yok), açıklama yazısı pencerede ayrı satır, "Kime" bloğu pencereyi 451 px'e uzatıyor (Linear 262).
- İstenen kapsamda eksik kalan: düğmelerin **içi** (kişi seçici, barem listesi, tarih, süre açık hâlleri). Linear kişi seçicisi ölçülü (`yeni-issue-kisi-secici-1353.jpg`).
- Önerim: ikinci denemenin iki esaslı düzeltmesi (sıra kişi seçiminde, sessiz 0 puan yok) korunur; üstüne görünüm katmanı ve açık hâller aynı prototipte, aynı ölçümle.
