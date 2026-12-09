# Hesap devri: GitHub, Vercel, Neon fakülte ortak Gmail'ine (2026-12-09)

Tür: istişare. Fatih repo sahibi yusuta'nın yanında; fakülte ortak Gmail'iyle (itudfydo) Vercel ve Neon hesabı açıldı. Soru: GitHub'da yeni hesap mı, organizasyon mu; sıra ne?

Ana hat: ürünün hedefi temsilci değişince bozulmayan kalıcı sistem (bellek: urun-vizyonu-ve-benimseme). Sahiplik bir kişinin kişisel hesabında kaldıkça bu hedef tutmaz.

## 1. İstenen ve önerim

İstenen: GitHub için hesap/organizasyon seçimi ve sıra. Alanın en iyisi ayrıca şunu yapardı: taşımayı veriyi kopyalamadan, **devir (transfer)** ile yapmak; canlı bağlantı adresini değiştirmemek; açıkta duran eski canlı parolayı devirle birlikte değiştirmek.

Önerim: GitHub organizasyonu (sahibi itudfydo hesabı; Fatih ve yusuta da sahip). Repo, Vercel projeleri ve Neon projesi kopyalanmaz, devredilir.

## 2. Tür

Yükseklik: sonuç kalıcı sahiplik; bir kişinin ayrılması sistemi durdurmamalı.

## 3. Çıta

Kurumsal açık kaynak projeleri: repo bir organizasyonda, en az iki sahip, ortak giriş parolası günlük işte paylaşılmaz; altyapı hesapları kurumsal e-postada, kurtarma bilgisi kurumda.

## 4. Ekip ve gerilim

- Sürekliliği isteyen (kurum): organizasyon, çok sahip.
- Basitliği isteyen (gönüllü proje): tek ortak hesap, herkes aynı parolayla girer. İtiraz: parola paylaşımı iz bırakmaz, kişi ayrılınca parola değişmeli.
- Hasım sorusu: "Devir başarısız oldu, neden?" → Vercel yeni repo adresine bağlanmadı ve yayın durdu; ya da Neon Vercel üzerinden açılmış ve devredilemedi.

## 5. Ham madde (doğrulanan)

- Repo **açık (public)**: `gh repo view yusuta2000/gmim-system` → `visibility: PUBLIC`. Bu yüzden Fatih'in commit'leri yusuta'nın ücretsiz Vercel'inde yayınlanıyor.
- Vercel ücretsiz planı özel repoda ortak çalışmayı desteklemiyor; commit yazarı hesap sahibi olmalı (vercel.com/docs/deployments/troubleshoot-project-collaboration). Repo açık kaldıkça sorun yok; kapatılırsa ücretli plan gerekir.
- GitHub devri: eski adresler yönlenir, ortak çalışanlar kalır (docs.github.com, transferring-a-repository). Ücretsiz organizasyon sınırsız repo verir.
- Neon devri: Neon organizasyonları arasında devir var, bağlantı adresi değişmez; **Vercel'in yönettiği organizasyona girip çıkamaz**, entegrasyonlar önce kaldırılır (neon.com/docs/manage/orgs-project-transfer).
- Vercel proje devri: belgede bulunamadı; bildiğim: proje ayarlarında "Transfer" var, ortam değişkenleri ve alan adı birlikte gider. Uygulamada ekranda doğrulanacak.
- Açık risk: git geçmişinde staging dışı bir Neon parolası var, değiştirme repo sahibinde bekliyor (`docs/logbook/2026/2026-11-30-role-visibility-agents-md-and-redesign-start.md:39`). Repo açık olduğu için bu parola herkese açık.

## 6. Yeni bilgi hipotezi

Tahmin: canlı veritabanı Vercel üzerinden açılmış (Vercel Storage), yani Neon tarafı Vercel projesiyle birlikte gider; ayrı Neon hesabına gerek kalmaz. Yanlışsa Neon devri ayrı adım olur.

## 7. Tasarım (sıra)

1. Bak: yusuta'nın Vercel'i → canlı proje → Storage. Veritabanı orada mı, yoksa neon.tech hesabında mı? Bitti: yer biliniyor.
2. GitHub: itudfydo ile GitHub hesabı → ücretsiz organizasyon → Fatih ve yusuta sahip olarak davet → yusuta repoyu organizasyona devreder. Bitti: `gh repo view <org>/gmim-system` çalışır.
3. Vercel: iki proje (canlı, staging) itudfydo'nun Vercel'ine devredilir, Git bağlantısı organizasyondaki repoya bağlanır. Bitti: boş bir commit sonrası iki yayın "success".
4. Neon: Vercel'deyse 3. adımla gelir. neon.tech'teyse itudfydo'nun Neon organizasyonuna devredilir (bağlantı adresi aynı). Bitti: itudfydo Neon'da proje görünür, canlı site açılır.
5. Canlı Neon parolası değiştirilir, Vercel'deki ortam değişkeni güncellenir, yeniden yayın. Bitti: canlı giriş çalışır.
6. Yerelde `git remote set-url`; AGENTS.md repo satırı, ADR. Bitti: `git pull` yeni adresten.

## 8. Ölçü

Hakem: GitHub commit durumu (iki Vercel yayını success) ve canlı sitede giriş. Tahmin: 1 saat içinde, yayın kesintisi 0.

## 9. Önerdiğim kararlar

- GitHub organizasyonu (önerim) mi, itudfydo kişisel hesabı mı.
- Repo açık kalır (Vercel ücretsiz plan için gerekli); parola değiştirilir.
- Bugün açılan boş Neon projesi (raspy-resonance) devirden sonra silinir.

## 10. Çerçeve dışı

- ADR-0044'ün "Fatih'i yusuta'nın Neon'una davet" adımı bu devirle gereksizleşir; ADR güncellenir.
- Gmail uygulama parolası (e-posta bildirimleri) zaten ortak hesapta; değişmez.
