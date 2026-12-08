Sen bu repoda bir spec ve bilet setine dış göz incelemesi yapıyorsun. Hiçbir dosyayı değiştirme, commit yapma. Yalnız oku ve Türkçe rapor ver.

Bağlam: İTÜ DF Ar.Gör Portalı (Next.js 16, React 19, Tailwind). Takvim ekranı (E5) işlevsel olarak bitti; kullanıcı (Fatih) görsel uyumsuzluk bildirdi. Bir ölçüm turu yapıldı, kararlar ADR'ye, uygulama planı spec ve biletlere yazıldı. Senin işin bu planı uygulanmadan önce sınamak.

Oku:
- docs/decisions/ADR-0043-takvim-gorsel-uyum.md (kararlar)
- docs/specs/2026-12-08-takvim-uyum.md (spec)
- .scratch/takvim-uyum/issues/01..10-*.md (biletler)
- docs/istisare/2026-12-08-takvim-uyum/sozlesme.md (Fatih'in sözleri ve ölçüm notu; "Revizyon 1" ve "Ölçüm sonucu" bölümleri dahil)
- local-artifacts/olcum/takvim-uyum-rapor.html (ölçüm raporu; "Söylediklerin ve karşılıkları" tablosu ve "bağımsız incelemenin bulduğu 25 şey" tablosu)
- DESIGN.md ("Takvim", tipografi tablosu, "Yüzeyler", "Sayfa başı", "Kalıp kataloğu" bölümleri), docs/decisions/ADR-0042-*.md, docs/agents/issue-tracker.md (bilet kuralları), AGENTS.md
- Kod: src/components/design-system/roster-grid.tsx, src/components/design-system/month-grid.tsx, src/components/design-system/segmented-switch.tsx, src/features/calendar/components/calendar-screen.tsx, department-calendar-face.tsx, department-day-panel.tsx, cell-add-menu.tsx, calendar-month.tsx, exam-record.tsx, src/features/calendar/calendar-board.ts, src/app/globals.css (RosterGrid blokları, satır ~455-560)

Şu sorulara cevap ver, her bulguda dosya:satır kanıtıyla:
1. Kapsam: Fatih'in sözleri ve raporda "doğrulandı" denen bulgular spec/biletlerde karşılık buluyor mu? Karşılıksız kalan, ya da raporda söylenip spec'e girmeyen ne var?
2. Çelişki: ADR-0043 / spec, DESIGN.md, ADR-0042 ya da diğer ADR'lerle çelişiyor mu? Değişmesi gerektiği hâlde "Değişti" işareti ya da DESIGN.md güncellemesi planlanmamış bir kural var mı?
3. Uygulanabilirlik: Spec'in koda dair varsayımları doğru mu? Özellikle: (a) seçili gün zemininin kaldırılması bugün çerçevesi ve yapışkan başlıkla çakışır mı; (b) açık ızgarada yapışkan kişi sütunu yatay kaydırmada sol kenar/zemin bozulur mu; (c) boş hücre düğmesinin `absolute inset-0` olması hücre menüsünün çapasını ya da odak halkasını bozar mı; (d) `colSpan` ile çok saatli iş yapışkan başlık ve `buildBoardDayHours` çıktısıyla uyumlu mu; (e) iki SegmentedSwitch'in aynı boya inmesi için `compact` hangi değer olmalı, Görevler sayfası ne kullanıyor; (f) dönem adını PageHeader view yuvasına taşımak Benim/Kişi (MonthGrid) yüzlerinde ve 1024–1279 px'te nasıl çalışır; (g) `formatDay` ve diğer mevcut biçimleyicilerle kopya riski.
4. Biletler: bağımlılıklar ve dosya sahipliği doğru mu (aynı dosyaya aynı anda dokunan biletler, eksik "Blocked by")? Her bilet tek başına uygulanabilir ve "bitti" kutuları doğrulanabilir mi? Kanıt kutularında ölçülemeyen ya da belirsiz olan var mı?
5. Risk: Bu plan uygulanınca neyi kırabilir (telefon gün şeridi, Ar.Gör görünümü, koyu tema, en kötü veri testleri, erişilebilirlik)? Hasım sorusu: "Bu iş bitti ama Fatih yine 'aynı gibi ama değil' dedi. Neden?"

Biçim: önce 3–5 satır özet (genel hüküm), sonra önem sırasına göre numaralı bulgular (HIGH/MEDIUM/LOW, her biri: ne, kanıt dosya:satır, öneri). En fazla 20 bulgu. Uydurma yok: kodda göremediğin şeyi "doğrulanamadı" diye yaz. Rapor 1500 sözcüğü geçmesin.
