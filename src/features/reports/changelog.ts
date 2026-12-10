// Yöneticilere gösterilen değişiklik günlüğü (Raporlar → Değişiklikler).
// Her kullanıcıya görünen değişiklikte EN ÜSTE yeni bir kayıt eklenir (bkz. CLAUDE.md / AGENTS.md).
// Metinler yöneticinin anlayacağı günlük dille yazılır: dosya adı, kod, teknik terim yok.

export type ChangelogEntry = {
  id: string
  date: string // YYYY-MM-DD
  type: 'major' | 'minor'
  title: string
  summary: string
  added: string[]
  fixed: { before: string; after: string }[]
  howTo: string[]
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    id: '2026-12-10-form-alanlari',
    date: '2026-12-10',
    type: 'minor',
    title: 'Form alanları ve aramalı listeler düzeldi',
    summary: 'Formlarda alan adları ve uyarılar kutunun içindeki yazıyla aynı hizada. Aramalı listelerde tek kaydırma çubuğu var.',
    added: [
      'Aramalı listelerde (kişi, barem, ders) arama kutusu ve satırlar aynı sol kenardan başlar.',
    ],
    fixed: [
      { before: 'Alan adı ve uyarı yazısı kutunun kenarına yapışıktı, kutunun içindeki yazıdan daha solda duruyordu.', after: 'Alan adı, ipucu ve uyarı kutunun içindeki yazıyla aynı hizada.' },
      { before: 'Bazı aramalı listelerde iki kaydırma çubuğu çıkıyordu.', after: 'Liste tek kaydırma çubuğuyla kayar.' },
    ],
    howTo: [
      'Değişiklik kendiliğinden görünür; yapılacak bir şey yok.',
    ],
  },
  {
    id: '2026-12-09-eglence-modu',
    date: '2026-12-09',
    type: 'minor',
    title: 'Eğlence modu: deniz, korsanlar ve gemi düdüğü',
    summary: 'İsteyen, hesap menüsünden eğlence modunu açabilir. Ekranın altında bir deniz ve ada, adada dolaşan korsanlar, fareyi takip eden bir korsan gemisi görünür; arkada denizci şarkısı ve dalga sesi çalar. Varsayılan olarak kapalıdır ve yalnız açan kişinin cihazında görünür.',
    added: [
      'Hesap menüsünde “Eğlence modu”: Kapalı, Açık ya da Açık, sessiz.',
      'Mod açıkken bir görevi onaylayınca kısa bir gemi düdüğü çalar (sessiz seçenekte çalmaz).',
      'Sesler ve çizimler sitenin kendi kodunda üretilir; mod kapalıyken hiçbir şey yüklenmez ve çalışmaz.',
    ],
    fixed: [
      { before: 'Bir görevi onaylamanın sesli bir karşılığı yoktu.', after: 'Eğlence modu açıkken onaylayınca kısa bir gemi düdüğü çalar.' },
    ],
    howTo: ['Sol üstte adınıza basın, “Eğlence modu” altında “Açık”ı seçin. Ses sayfaya ilk tıklamada başlar. Kapatmak için “Kapalı”yı seçin.'],
  },
  {
    id: '2026-12-09-gorev-suresi-gorunur',
    date: '2026-12-09',
    type: 'minor',
    title: 'Görev kaydında çalışma süresi görünüyor',
    summary: 'Ar.Gör görev bildirirken “Süre” alanına yazdığı çalışma süresi artık görev kaydında da görünüyor; onaylayan kişi kaç saat çalışıldığını görerek karar verir.',
    added: ['Görev kaydında “Ne zaman” satırının altında “Süre” satırı. Yalnız sayı yazıldıysa (ör. 3) “3 saat” olarak gösterilir.'],
    fixed: [
      { before: 'Bildirilen görevde yazılan süre onay bekleyen kayıtta görünmüyordu; temsilci kaç saat çalışıldığını bilemiyordu.', after: 'Süre, görev kaydında ayrı bir satır olarak görünür.' },
    ],
    howTo: ['Onaylar ya da Görevler ekranında bir göreve basın; sağda açılan kayıtta “Süre” satırına bakın.'],
  },
  {
    id: '2026-12-08-takvim-kim-musait',
    date: '2026-12-08',
    type: 'major',
    title: 'Takvim yenilendi: kimin ne zaman müsait olduğu tek bakışta',
    summary: 'Takvim artık iş dağıtırken kimin boş olduğunu gösteriyor. Yöneticide kişiler görevlendirme sırasıyla satır satır, günler sütun sütun dizilir; bir güne basınca o günün işleri ve kimin boş olduğu sağda görünür. Ar.Gör kendi takvimini saat saat görür.',
    added: [
      'Yöneticide “Bölüm” görünümü: her kişinin satırında puanı, son görevinden bu yana geçen gün ve o hafta ne iş aldığı. Gün, Hafta ve Ay olarak bakılabilir.',
      'Sağdaki gün panelinde o günün sınavları (kaç gözetmen atandı, kaç eksik, kim kabul etti) ve görevlendirme sırasıyla kişiler; o gün işi olmayanın yanında “Boş” yazar.',
      'Bir kişinin bir güne denk gelen hücresine basınca menü açılır: “Görev oluştur”, o günün sınavına “Gözetmen ata” ya da “Sınav ekle”; kişi ve gün hazır gelir.',
      'İş türleri renkle ayrılır (sınav, görev, ders); durum adın önündeki işaretle görünür: kabul etti, yanıt bekliyor, onay bekliyor, reddetti.',
      '“Benim” ile kendi takviminize geçebilirsiniz; Ar.Gör takvimi haftayı saat saat, gün görünümünde de “Bu hafta önümde” listesiyle gösterir.',
      'Sınav eklerken ders kodu ya da adı yazılınca GMİM ders planından seçilebilir; listede olmayan ders elle yazılır.',
      'Haftalık programdaki bir ders gün panelinden “Dersi sil” ile kaldırılabilir.',
      'Yöneticinin telefonunda alt sekmelere Takvim eklendi.',
    ],
    fixed: [
      { before: 'Takvim ay görünümüyle açılıyor, bir günde kimin boş olduğunu görmek için güne basıp listeyi açmak ve kafadan saymak gerekiyordu.', after: 'Yönetici takvimi bu haftayla açılır; boş kişi hem satırda hem gün panelinde doğrudan görünür.' },
      { before: 'Sınav ile ders kutularının rengi neredeyse aynıydı.', after: 'Sınav, görev ve ders ayrı renklerle gösterilir; anlam yalnız renge bırakılmaz.' },
      { before: 'Kendi bildirdiğiniz ve temsilci onayı bekleyen görev takvimde “yanıt bekliyor” yazıyordu.', after: 'Bu görevler “onay bekliyor” yazar; “yanıt bekliyor” yalnız size atanmış ve sizin cevabınızı bekleyen işlerde görünür.' },
      { before: 'DUİM’de sınav eklerken GMİM ders listesi çıkıyordu.', after: 'DUİM’de ders kodu ve adı elle yazılır.' },
    ],
    howTo: [
      'Takvim’i açın; üstte “Bölüm” seçiliyken kişileri sırayla görürsünüz. Bir günün başlığına basınca sağda o günün işleri ve boş kişiler açılır.',
      'Bir kişiye iş vermek için onun satırında ilgili güne basın ve menüden “Görev oluştur” ya da “Gözetmen ata”yı seçin.',
      'Kendi işlerinizi görmek için üstteki “Benim”e geçin.',
    ],
  },
  {
    id: '2026-12-08-giris-ekrani-iyilestirme',
    date: '2026-12-08',
    type: 'minor',
    title: 'Giriş ekranı telefonda ve koyu temada düzeltildi, şifreyi göster eklendi',
    summary: 'Portal giriş ekranı küçük telefonlarda metin kesilmeyecek biçimde yenilendi, bölüm seçimi tıklanabilir okla netleştirildi ve şifre alanına görünürlük düğmesi eklendi.',
    added: [
      'Şifre alanının sağında yazılan şifreyi kontrol etmek için “Şifreyi göster / gizle” düğmesi.',
      'İlk girişteki GMİM ve DUİM satırlarının sağında tıklanabilirliği gösteren yön oku.',
    ],
    fixed: [
      { before: 'Küçük telefonlarda ve büyük yazı ayarında giriş kapağının alt cümlesi kesiliyordu; derinlik çizgileri dönem bilgisinin üstüne biniyordu.', after: 'Kapak içeriğe göre esner, tek harf kesilmez ve çizgiler dönem bilgisinin altında kalır.' },
      { before: 'Geniş ekranda giriş formu sayfanın en altında kalıyor, üstte boşluk ve bölüm seçiminde bile “Şifrenizi mi unuttunuz?” notu görünüyordu.', after: 'Form sağ alanda dikey ortalanır; “Şifrenizi mi unuttunuz?” yalnızca giriş formunda görünür.' },
      { before: 'Koyu temada kapağın yatay çizgisi sağ panelin çizgisinden çok daha parlaktı; hatalı alanda kırmızı kenarlıkla odak halkası çatışıyordu.', after: 'İki tarafın çizgisi aynı ağırlıkta birleşir; hatalı alanda odak halkası da kırmızıdır.' },
      { before: 'Kapaktaki derinlik halkaları sayfa açık kaldıkça sürekli hareket ediyordu.', after: 'Halkalar açılışta bir kez çizilir ve sakin biçimde durur.' },
    ],
    howTo: [
      'Giriş ekranında şifrenizi yazarken sağdaki göz simgesine dokunarak yazdığınızı kontrol edebilirsiniz.',
      'Bölüm seçimi ekranında GMİM veya DUİM satırına dokunarak ilgili bölümün giriş formuna geçin.',
    ],
  },
  {
    id: '2026-12-07-temsilci-kabul-kaydi',
    date: '2026-12-07',
    type: 'minor',
    title: 'Telefonda anlaşılan görev tek adımda kabul edildi olarak kaydediliyor',
    summary: 'Temsilci başkasına görev eklerken kişiyle telefonda anlaşıldıysa doğrudan puanı işleyebilir; daha önce atanmış ve yanıt bekleyen görevlerde de kişi adına kabul veya ret kaydedebilir.',
    added: [
      'Yeni görev penceresinde başkası seçiliyken iki açık seçenek: “Kişinin yanıtını bekle” ve “Kişi kabul etti, puanı ekle”.',
      'Yanıt bekleyen görev kaydında yöneticiler kişi adına “Kabul et” veya gerekçesiyle “Reddet” diyebilir.',
      'Kimin kaydettiği tarihle birlikte görev notuna yazılır ve ilgili kişiye uygulama içi bildirim gider; fazladan e-posta gönderilmez.',
    ],
    fixed: [
      { before: 'Temsilci başkası adına “Kayıt bildir” yaptığında görev Onaylar ekranına düşüyor, kendi girdiği işi tekrar onaylaması gerekiyordu.', after: 'Üstteki “Görev ata / Kayıt bildir” seçimi kaldırıldı; başkası için tek adımda puanlanır, kendi adını seçtiğinde onaya gider.' },
      { before: 'Atanan görev kişi portala girip onaylayana kadar “Yanıt bekliyor” kalıyor, telefonda kabul edilen iş kapatılamıyordu.', after: 'Temsilci yanıt bekleyen görev kaydında kişi adına “Kabul et” ya da gerekçeyle “Reddet” diyerek işlemi tamamlayabilir.' },
    ],
    howTo: [
      'Kenar çubuğundaki kalemden veya Görevler’deki “Görev oluştur”dan pencereyi açın, kişi ve baremi seçin; telefonda anlaşıldıysa “Kişi kabul etti, puanı ekle” seçili bırakıp “Görev oluştur”a basın.',
      'Önceden atanmış bir görevde kişi telefonda dönüş yaptıysa görevin kaydını açıp alttaki “Kabul et” ya da “Reddet” düğmesini kullanın.',
    ],
  },
  {
    id: '2026-12-07-takvim-gorev-silme',
    date: '2026-12-07',
    type: 'minor',
    title: 'Takvim ve diğer ekranlardan açılan görev panelinde “Görevi sil”',
    summary: 'Yöneticiler Takvim, Personel veya Görevlendirme sırasından açtıkları görev kaydını başka ekrana geçmeden doğrudan panelin başındaki “⋯” menüsünden silebilir.',
    added: [],
    fixed: [
      { before: 'Takvim’den veya başka bir ekrandan “Aç” ile açılan görev panelinde sağ üstte yalnızca kapatma düğmesi vardı; görevi silmek için görev sayfasına geçmek gerekiyordu.', after: 'Yöneticiler için panelin sağ üstünde “⋯” menüsünde “Görevi sil” görünür; silinince panel kapanır, puan ve takvim güncellenir.' },
    ],
    howTo: ['Takvim’de bir göreve tıklayıp “Aç” deyin; sağ üstteki “⋯” menüsünden “Görevi sil”i seçin.'],
  },
  {
    id: '2026-12-07-onaylar-tarih',
    date: '2026-12-07',
    type: 'minor',
    title: 'Onaylar listesinde tarih yılıyla görünüyor',
    summary: 'Bekleyen bildirimlerde tarih artık yılıyla birlikte, açıklamanın başında görünüyor.',
    added: [],
    fixed: [
      { before: 'Bildirim satırında “27 Kas” yazıyordu.', after: 'Bildirim satırında “27 Kas 2026” yazıyor.' },
    ],
    howTo: ['Onaylar’ı açıp bekleyen bildirimin altındaki tarihe bakın.'],
  },
  {
    id: '2026-12-07-sira-satiri',
    date: '2026-12-07',
    type: 'minor',
    title: 'Görevlendirme sırasındaki satırlar kısaldı',
    summary: 'Soldaki listede ve telefonda Temsilci bilgisi kişinin adının yanında görünüyor.',
    added: [],
    fixed: [
      { before: 'Temsilci bilgisi ayrı satıra iniyordu.', after: 'Ad ve Temsilci bilgisi ilk satırda, görev bilgileri ikinci satırda görünüyor.' },
    ],
    howTo: ['Görevlendirme sırasını telefonda veya geniş ekranda soldaki listede açın. Kişinin tam adını görmek için adına tıklayın.'],
  },
  {
    id: '2026-12-07-sira-acilisi',
    date: '2026-12-07',
    type: 'minor',
    title: 'Görevlendirme sırası ilk kişinin kaydıyla açılıyor',
    summary: 'Geniş ekranda liste solda, sıradaki kişinin kaydı sağda açılıyor.',
    added: [
      'Görevlendirme sırası geniş ekranda açılır açılmaz sıradaki kişinin kaydını sağda gösterir.',
      'İndir menüsünden alınan Excel dosyasında bütün sıra sütunları yer alır.',
    ],
    fixed: [
      { before: 'Bir kişiye tıklayınca liste daralıyor ve sağda kayıt açılıyordu.', after: 'Liste açılıştan itibaren aynı genişlikte duruyor. Başka bir kişiyi seçince sağdaki kayıt değişiyor.' },
    ],
    howTo: ['Bir kişinin kaydını görmek için adına tıklayın ya da listede ok tuşlarıyla ilerleyin.', 'Sıranın bütün sütunları için İndir menüsünden Görevlendirme sırasını indir’i seçin.'],
  },
  {
    id: '2026-12-07-tasarim-duzeni',
    date: '2026-12-07',
    type: 'minor',
    title: 'Aynı iş her ekranda aynı görünür: satır vurgusu, Takvim’in başı, tarihler',
    summary: 'Listelerde üzerine gelinen ve açık olan satır her ekranda aynı biçimde vurgulanıyor. Takvim’in başında tek ana düğme var. Bildirim ve e-postalarda tarih her yerdeki gibi yazılıyor. Ekrandan ekrana farklı duran düğme, seçici ve boşluklar birbirine benzetildi.',
    added: [],
    fixed: [
      { before: 'Onaylar ve Personel’de üzerine gelinen satırın zemini satırın bir kısmını kaplıyordu; onay kutusu, puan ve “⋯” düğmesi dışarıda kalıyordu.', after: 'Zemin seçili satırdaki gibi satırın tamamını kaplar.' },
      { before: 'Görevler ve Duyurular’da yanda açık olan kaydın satırı listede ayırt edilmiyordu.', after: 'Açık kaydın satırı listede seçili görünür.' },
      { before: 'Görevlendirme sırasında geniş ekranda satırlar diğer listelerden biraz alçaktı ve başka biçimde vurgulanıyordu.', after: 'Satırlar diğer listelerle aynı yükseklikte; üzerine gelme ve seçili zemin de aynı.' },
      { before: 'Orta genişlikte bir pencerede liste satırları, Görevlendirme sırası dahil, tek satıra sıkışıyordu.', after: 'Liste yeterince geniş değilse her satır iki satırda; Görevlendirme sırasında üstte sıra, ad ve puan, altında sapma, görev sayısı ve son görev.' },
      { before: 'Takvim’in başında “Sınav ekle” ve “Program ekle” iki ayrı düğmeydi.', after: '“Sınav ekle” tek ana düğme; “Program ekle” yanındaki “⋯” menüsünde.' },
      { before: 'Takvim’de görünüm seçici “Ay / Hafta / Liste” diyordu.', after: '“Ay / Hafta / Gün gün” der; üçüncü görünüm olayları gün gün sıralar.' },
      { before: 'Takvim’deki “Kimin takvimi” seçicisi diğer alanlardan farklı kenar ve yükseklikteydi; Takvim ve Personel’deki “⋯” düğmeleri kayıttakinden farklıydı.', after: 'Seçici diğer form alanlarıyla, “⋯” düğmeleri kaydın başındaki düğmelerle aynı.' },
      { before: 'Bir kişinin adının üzerine gelince açılan önizleme kartı dardı.', after: 'Kart daha geniş; bilgiler daha az satıra bölünür.' },
      { before: 'Kişi kaydındaki görev bölümünde başlıkla ilk satır arasındaki boşluk diğer bölümlerden fazlaydı.', after: 'Boşluk diğer bölümlerle aynı.' },
      { before: 'Bir kayıttan geri dönüş bağlantısı (önceki kişinin ya da görevin adı) bölüm renginde yazılıyordu.', after: 'Adlar her yerde olduğu gibi koyu yazı renginde.' },
      { before: 'Telefon yan çevrilince liste sayfalarının başlığı kayıt başlığı kadar büyüyordu.', after: 'Başlık dik telefondaki boyutunda kalır; büyük başlık yalnız bir kaydın sayfasında.' },
      { before: 'Görev penceresinde seçilen baremin puanı orta noktayla ayrılıyordu.', after: 'Barem adı ve puanı virgülle ayrılır (“Tutanak, 2 puan”).' },
      { before: 'Gözetmenlik bildiriminde ve e-postasında tarih “07.12.2026” gibi yazılıyordu; e-postanın konusu yalnız “Gözetmenlik Ataması”ydı.', after: 'Tarih “11 Ara 2026 Cum” biçiminde; e-posta konusu dersi ve zamanı söyler, sondaki bağlantı “Görevi aç”. Yurtdışı telafisi ve puan düzeltmesi notlarında da tarih aynı biçimde.' },
      { before: 'Cihazda “hareketi azalt” açıkken bazı geçişler aniden atlıyordu.', after: 'Hareket kalkar, yerine kısa bir solma kalır; renk geçişleri ve yükleme işareti yavaşça sürer.' },
      { before: 'Koyu temada üzerine gelinen satır, açık olan satırdan daha belirgin görünüyordu; açık temada ikisi birbirine çok yakındı.', after: 'Açık olan satır iki temada da üzerine gelinen satırdan belirgin.' },
      { before: 'Görevlendirme sırasında sizin satırınızda “(siz)” ve “Temsilci” iki satıra iniyor, sayılar yukarıda kalıyordu.', after: 'Geniş ekranda ad, “(siz)” ve “Temsilci” tek satırda; sayılar adla aynı hizada.' },
      { before: 'Telefonda uzun görev başlıkları iki satıra bölünüyordu.', after: 'Başlık tek satır, sonu “…”; alt satırda kişi ve tarih.' },
      { before: 'Bir kişinin adının üzerine gelince açılan kart, bilgiler gelene kadar yalnız adı gösteriyordu.', after: 'Bilgiler gelirken kartta yerleri gri bir çizgiyle tutulur.' },
    ],
    howTo: ['Takvim’de haftalık program eklemek için başlığın yanındaki “⋯” düğmesine basıp “Program ekle”yi seçin.'],
  },
  {
    id: '2026-12-06-kayit-kaynak-ekranda',
    date: '2026-12-06',
    type: 'major',
    title: 'Kayıt, açtığınız ekranın içinde açılır',
    summary: 'Bir kişiye, göreve ya da sınava tıkladığınızda kayıt artık bulunduğunuz ekranın içinde açılıyor; soldaki menü yerinde kalıyor. Geri bağlantısı, kapat düğmesi, Esc ve tarayıcının geri tuşu sizi hep geldiğiniz yere, bıraktığınız seçim ve kaydırmayla döndürüyor.',
    added: [
      'Görevlendirme sırası Personel gibi çalışır: geniş ekranda bir kişiye tıklayınca kişiler solda kalır, kaydı sağda açılır; ok tuşlarıyla kişiden kişiye geçersiniz. Kapatınca liste yeniden tam genişlikte olur.',
      'Onaylar’da, Personel’de ve Görevlendirme sırasında kayıttaki kişiye, göreve ya da sınava tıklayınca o kayıt aynı sağ tarafta açılır. Başında bir önceki kaydın adı durur; ona ya da Esc’e basınca bir adım geri dönersiniz.',
      'Açık kaydın altında “Kendi ekranında aç”: kaydı ait olduğu ekranda açar; geri bağlantısı geldiğiniz ekranın adını taşır (ör. “‹ Gelen kutusu”).',
      'Takvim’de ve Gelen kutusunda açılan kayıttan kişiye ya da göreve geçince yine aynı yerde açılır.',
      '“Takvimini gör”, “Puan ver”, Hesap gibi başka ekrana götüren komutlarda, vardığınız ekranın başında geldiğiniz yerin adıyla geri bağlantısı var.',
    ],
    fixed: [
      { before: 'Görevlendirme sırasından bir kişiye tıklayınca Personel ekranına geçiliyordu.', after: 'Kişinin kaydı Görevlendirme sırasının içinde açılır; menü değişmez.' },
      { before: 'Personel’de “Takvimini gör” Takvim’e geçiyor, kişiye dönüş bırakmıyordu.', after: 'Takvim’in başında kişinin adıyla geri bağlantısı var; dönünce Personel’de aynı kişi seçili.' },
      { before: 'Bir kaydı kapatınca geldiğiniz yere değil kaydın kendi listesine dönülüyordu.', after: 'Kapat, geri bağlantısı ve tarayıcının geri tuşu geldiğiniz ekrana döner; arama, süzgeç, seçim, kaydırma ve imleç yerinde kalır.' },
      { before: 'Onaylar’da bildirimdeki kişiye tıklayınca bildirim ekrandan kayboluyordu.', after: 'Kişi aynı sağ tarafta açılır; bir adım geri gidince aynı bildirim ve girdiğiniz puan yerinde.' },
      { before: 'Personel’de bir kişinin onay bekleyen görevini açınca Onayla ve Reddet görünmüyordu.', after: 'Personel’de ve Görevlendirme sırasında onay bekleyen görevin Onayla ve Reddet düğmeleri kaydın altında durur.' },
      { before: 'Bir görevi ya da duyuruyu silince başka bir ekrana düşülüyordu.', after: 'Silmeden sonra kaydı açtığınız ekrana dönersiniz.' },
      { before: 'Dekan Hesap sayfasında bölüm değiştirip geri dönünce eski bölüme geri geçiyordu.', after: 'Geri bağlantısı aynı ekranı şimdi seçili olan bölümde açar.' },
    ],
    howTo: [
      'Bir ada ya da kayda tıklayın: kayıt bulunduğunuz ekranda açılır. Geri dönmek için başındaki geri bağlantısını, kapat düğmesini ya da Esc’i kullanın.',
      'Kaydı ait olduğu ekranda görmek isterseniz “Kendi ekranında aç”a tıklayın.',
      'Görevler ve Duyurular’da kayıt şimdilik eskisi gibi listenin yanındaki panelde açılır.',
      'Duyurular bunun dışındadır: bir duyuruya, bildirim zilinden de olsa, tıkladığınızda Duyurular ekranında açılır.',
    ],
  },
  {
    id: '2026-12-05-kisi-kaydi-ve-rehber',
    date: '2026-12-05',
    type: 'major',
    title: 'Kişinin tek kaydı ve Personel rehberi',
    summary: 'Bir kişinin kaydı artık nereden açılırsa açılsın aynı yerde ve aynı içerikle açılıyor. Personel’de solda kişiler, sağda seçtiğiniz kişinin kaydı duruyor. Kayıtta kişinin bu dönemki bütün görevleri var.',
    added: [
      'Personel geniş ekranda iki bölmeli: solda kişiler (adla arama, ok tuşlarıyla gezinme), sağda seçili kişinin kaydı. Başka kişiye geçince liste yerinde kalır.',
      'Kayıtta bu dönemin bütün görevleri: ilk beşi görünür, “Tümü” aynı kaydın içinde arama ve sayfalarla açılır.',
      'Kayıtta Görevlendirme sırasındaki bilgiler: paydan sapma, bu dönemki görev sayısı ve son görev. Araştırma görevlisi başka birinin kaydında da bunları görür.',
      'Kayıtta daimi görevler (yalnız yöneticilere).',
      'Kişinin işleri kaydın başındaki “Kişi işlemleri” menüsünde de var.',
    ],
    fixed: [
      { before: 'Kişinin kaydı nereden açıldığına göre dört ayrı yerde ve biçimde görünüyordu.', after: 'Tek kayıt, tek adres; Görevlendirme sırası, görev, bildirim, sınav ve gelen kutusundaki ad aynı kaydı açar ve geri bağlantısı geldiğiniz yerin adını söyler.' },
      { before: 'Kayıtta yalnız son 5 görev vardı; “Tüm görevleri gör” Görevler ekranına geçiyordu.', after: 'Bu dönemki görevlerin tamamı kaydın içinde, ekran değişmeden.' },
      { before: 'Personel’de başka bir kişiye geçmek için listeye dönüp yeniden aramak gerekiyordu.', after: 'Liste solda hep açık; kişiye basınca sağ taraf anında değişir.' },
      { before: 'Araştırma görevlisi bir arkadaşının kaydında yalnız puanı ve sırayı görüyordu.', after: 'Görevlendirme sırasındaki eşit pay bilgileri kayıtta da görünür; görevler, döküm ve iletişim yine yalnız yöneticilerde.' },
    ],
    howTo: [
      'Personel’i açın: solda kişiyi seçin ya da adını arayın; sağda kaydı açılır.',
      'Kayıttaki “Bu dönemin görevleri” bölümünde “Tümü”ye basarak bütün görevleri arayın; bir göreve basınca görev açılır, geri bağlantısı aynı kişiye döner.',
      'Parola, rol, pasife alma, daimi görevler ve kaldırma: satırdaki “⋯” ya da kaydın başındaki “Kişi işlemleri”.',
    ],
  },
  {
    id: '2026-12-05-gorevlendirme-sirasi',
    date: '2026-12-05',
    type: 'major',
    title: 'Puan Tablosu artık Görevlendirme sırası: eşit pay ve herkesin bu dönemi',
    summary: 'Ekranın adı Görevlendirme sırası oldu. Başta sıradaki kişi, kendi yeriniz ve eşit pay görünür. Listede herkesin eşit paydan farkı, bu dönem kaç görev aldığı ve son görevinin tarihi var. Böylece “neden yine ben?” sorusunun cevabı ekranda.',
    added: [
      'Eşit pay: bölümün toplam puanı ÷ sıradaki kişi sayısı (Bölüm Başkanı, Dekan ve pasif kişiler sayılmaz).',
      'Sizin yeriniz: sıradaysanız görev sıranız, puanınız ve eşit paydan farkınız ekranın başında.',
      'Listede her kişi için paydan sapma (artı ya da eksi sayı), bu dönem görev sayısı ve son görev tarihi.',
      'Sıradaki kişinin yanında son görevinin tarihi.',
      'Excel indirmesinde aynı üç sütun.',
    ],
    fixed: [
      { before: 'Ekranın adı “Puan Tablosu” idi, indirme düğmesi “Sıralamayı Excel olarak indir” diyordu; bir başarı listesi gibi okunuyordu.', after: 'Ad “Görevlendirme sırası”, telefon sekmesi “Sıra”, indirme “Görevlendirme sırasını indir”.' },
      { before: 'Kimse eşit paya göre nerede durduğunu göremiyordu.', after: 'Herkes kendi farkını ve bölümdeki herkesin farkını görür.' },
      { before: 'Telefonda liste tek satıra sıkışıyordu.', after: 'Telefonda her kişi iki satır: üstte sıra, ad, puan; altta fark, görev sayısı, son görev.' },
    ],
    howTo: [
      'Görevlendirme sırası’nı açın. Başta “Eşit pay” bölümün kişi başına düşen puanını gösterir; listedeki artı sayı payın üstünde, eksi altında demektir.',
      '“Bu dönem”, Dönem Yönetimi’nde puanların son sıfırlandığı ya da taşındığı günden beri demektir; yurtdışı telafisi görev sayılmaz.',
      'Excel için sağ üstte İndir → “Görevlendirme sırasını indir”.',
    ],
  },
  {
    id: '2026-12-04-onaylar-kuyrugu',
    date: '2026-12-04',
    type: 'major',
    title: 'Onaylar artık bir kuyruk: bildirim ve kişinin görevleri yan yana',
    summary: 'Onaylar’da bildirim listesi solda, seçtiğiniz bildirim sağda açılır. Bildirimin içinde kişinin bu dönemki görevleri görünür; bildirime benzeyenler en üstte işaretlidir. Böylece “bu iş zaten girilmiş mi?” sorusunu ekrandan çıkmadan cevaplarsınız.',
    added: [
      'Bildirimde kişinin bu dönem görevleri; bildirime benzeyen görevler en üstte “Benzer” diye işaretli.',
      '“Tümü” ile kişinin bütün dönem görevleri aynı yerde açılır; açıklamada arama ve sayfalar var.',
      'Kişi, görev ya da sınav adına basıp kayda gidebilir, “‹ … bildirimi” ile aynı bildirime dönebilirsiniz.',
      'Zil bildiriminden ve onay e-postasından gelince Onaylar o bildirim seçili açılır.',
    ],
    fixed: [
      { before: 'Kişinin adına basınca bildirim ve Onayla düğmesi gözden kayboluyordu.', after: 'Bildirim ve Onayla / Reddet hep görünür kalır.' },
      { before: 'Kişinin yalnız son 5 görevi görünüyordu.', after: 'Bu dönemki görevlerin tamamına aynı yerden ulaşılır.' },
      { before: 'Karar verince sonraki bildirimi listede yeniden aramak gerekiyordu.', after: 'Karardan sonra sıradaki bildirim kendiliğinden seçilir.' },
    ],
    howTo: [
      'Onaylar’ı açın, soldan bir bildirim seçin. Sağda kişinin görevlerine bakın; “Benzer” işaretli bir görev aynı işse bildirimi “Reddet” ile gerekçesine “mükerrer” yazarak reddedin.',
      'Telefonda bildirime dokunun; bildirim tam sayfa açılır. “‹ Onaylar” ile listeye dönün.',
    ],
  },
  {
    id: '2026-12-04-duzeltme-gozetmenlik-gorev-gecmisi',
    date: '2026-12-04',
    type: 'minor',
    title: 'Görev geçmişine ulaşın ve kaldığınız yerden devam edin',
    summary: 'Bir kişinin önceki görevlerini Görevler’de arayabilirsiniz. Takvim, eski gözetmen atamalarını da uygunluk hesabına katıyor. Raporlar, onay sırasında gördüğünüz düzeltmeleri esas alıyor.',
    added: [
      'Personel’de ve Onaylar’daki kişi önizlemesinde “Tüm görevleri gör” bağlantısı.',
      'Görev ve gözetmen seçimlerinde arama, seçili işareti ve klavyeyle seçim.',
    ],
    fixed: [
      { before: 'Düzeltme önerisi siz onaylarken değişebiliyordu.', after: 'Etkisi değişen satır atlanır ve nedeni görünür. Diğer seçili satırlar uygulanır.' },
      { before: 'Görevi oluşmamış eski bir atama aynı gün uyarısında eksik kalabiliyordu.', after: 'Eski atamalar da uygunlukta ve aynı gün uyarısında görünür.' },
      { before: 'Kayıt kapandığında filtreli liste veya girilen onay puanı kaybolabiliyordu.', after: 'Açtığınız yere dönünce sayfa, filtreler, seçili görev ve girdiğiniz puan korunur.' },
    ],
    howTo: [
      'Bir kişinin kaydında Son görevler’den “Tüm görevleri gör”e basın. Görevler’de açıklamayı arayın. Bir kaydı kapatınca aramaya dönebilirsiniz.',
      'Raporlar’da atlanan satırları inceleyin. Güncel öneriyi uygulamak için satırı yeniden seçip onaylayın.',
    ],
  },
  {
    id: '2026-12-04-personel-gorev-onizlemesi',
    date: '2026-12-04',
    type: 'minor',
    title: 'Personel’de görev ayrıntısına kişinin kaydından bakın',
    summary: 'Bir kişinin adına tıklayınca kaydı ana alanda açılır. Son görevlerinden birini seçtiğinizde ayrıntı, kişinin kaydı üzerinde görünür.',
    added: ['Masaüstünde görev sağda, telefonda alttan açılır.'],
    fixed: [{ before: 'Kişinin görevine tıklayınca bölümün tüm görevleri açılıyordu.', after: 'Görev ayrıntısını kapatınca aynı kişinin seçtiğiniz görev satırına dönersiniz.' }],
    howTo: ['Personel’de bir kişiyi açın. Son görevler’den bir satır seçin. Kapat düğmesi sizi aynı satıra döndürür.'],
  },
  {
    id: '2026-12-04-gorev-penceresi',
    date: '2026-12-04',
    type: 'minor',
    title: 'Görev atarken sıradaki kişiyi görün, puanı tek yerden seçin',
    summary: 'Yeni görev penceresinde kişi listesi görevlendirme sırasına göre dizili; her kişinin yanında sırası ve puanı var. Puan artık tek “Barem” düğmesinden seçiliyor.',
    added: [
      'Kişi listesinde arama kutusu, sıra numarası ve toplam puan.',
      '“Barem” listesinin başında “Barem dışı, puanı yaz” ve kayıt bildirirken “Puanı temsilci belirlesin” seçenekleri.',
      'İşin türü (Görev ata / Kayıt bildir) pencerenin en üstünde seçiliyor.',
    ],
    fixed: [
      { before: 'Barem seçilmeyip puan yazılmadığında görev fark edilmeden 0 puanla gidiyordu.', after: 'Barem ya da puan seçilmeden görev gönderilmiyor; ne eksikse söyleniyor. 0 puan isteyen “Barem dışı”nı seçip 0 yazar.' },
      { before: 'Kişi listesi ne ada ne sıraya göre diziliydi; sıradakini görmek için Puan Tablosu’na bakmak gerekiyordu.', after: 'Liste sıraya göre; en üstteki kişi sıradaki kişi.' },
      { before: 'Uyarı çıkınca pencere yukarı kayıyor, düğmeler yer değiştiriyordu.', after: 'Pencere yerinde kalıyor; uyarılar düğmelerin altında toplanıyor.' },
      { before: 'Telefonda süre kutusu kesiliyor, “Bir tane daha” iki satıra bölünüyordu.', after: 'Kutular sığıyor; listeler telefonda alttan tam genişlikte açılıyor.' },
    ],
    howTo: ['Kalem düğmesine ya da Görevler’deki “Görev oluştur”a basın. “Kişi”yi açın, sıradaki kişiyi seçin; “Barem”den işin baremini seçin. Barem yoksa “Barem dışı, puanı yaz”ı seçip puanı yazın.'],
  },
  {
    id: '2026-12-04-bildirimler',
    date: '2026-12-04',
    type: 'minor',
    title: 'Bildirimleri rahat okuyun ve ilgili görevi açın',
    summary: 'Tarih artık başlığın yanında, mesaj onun altında. Okunmamış bildirimler kalın başlıkla daha kolay seçiliyor.',
    added: ['Onay bekleyen görevin bildirimi, görev bulunabiliyorsa Onaylar’da doğrudan o görevi açar.'],
    fixed: [
      { before: 'Bildirim listesinde yana kaydırma çubuğu çıkıyor ve görev adı kesiliyordu.', after: 'Liste dikey kayar. Mesaj daha geniş alana yayılır.' },
    ],
    howTo: ['Zile basın. Gerekirse uzun mesajı “Devamını oku” ile genişletin. Tüm liste için alttaki “Tümünü okundu olarak işaretle” düğmesini kullanın.'],
  },
  {
    id: '2026-12-04-puan-onizlemesi-ve-hesap',
    date: '2026-12-04',
    type: 'minor',
    title: 'Daha açık puan dökümü ve kolay erişilen hesap ayarları',
    summary: 'Toplam puan, görev sırası ve onaylı görevlerin dökümü ayrı okunuyor. Görünüm ve şifre ayarları puan özetinin hemen altında.',
    added: ['Hesap’taki yardım satırlarında açma işareti var. Puan bilgileriniz yüklenemezse “Yeniden dene”yi kullanabilirsiniz.'],
    fixed: [
      { before: 'Kişi önizlemesinde tüm onaylı görevler “Bu dönem” başlığıyla gösteriliyordu.', after: '“Onaylı görevler” başlığı kapsamı söylüyor. Döküm toplamı, toplam puandan ayrı gösteriliyor.' },
    ],
    howTo: ['Puan Tablosu’nda bir kişinin satırını açın veya hesap menüsünden “Hesap”a gidin. Kendi barem dökümünüzü ayarların altında bulabilirsiniz.'],
  },
  {
    id: '2026-12-04-renkler-ve-koyu-tema',
    date: '2026-12-04',
    type: 'minor',
    title: 'Toparlanan renkler, düzelen koyu tema, telefonu izleyen tema',
    summary: 'Gri tonlar bölüm rengiyle aynı aileye çekildi. Koyu temada durum renkleri, bölüm rengi ve açılan pencereler artık görünüyor. Tema ilk açılışta telefonunuzun ya da bilgisayarınızın ayarını izliyor.',
    added: [
      'Hesap menüsünde ve Hesap ekranında "Tema" seçimi: Sistem, Açık, Koyu. "Sistem" telefonunuz ya da bilgisayarınız koyuya geçince siteyi de koyuya alır.',
    ],
    fixed: [
      { before: 'Koyu temada "Onaylandı", "Reddedildi" ve "Onay bekliyor" aynı beyaz yazıydı.', after: 'Her durum koyu temada da kendi renginde: yeşil, kırmızı, sarı, mavi.' },
      { before: 'Koyu temada Gelen kutusundaki görev kartı ve takvimde kendi sınavınız sıradan gri görünüyordu.', after: 'İkisi de koyu temada bölüm renginde.' },
      { before: 'Koyu temada sol menü ana sayfadan daha açık renkteydi.', after: 'Sol menü en koyu, sayfa bir ton açık, açılan pencereler bir ton daha açık.' },
      { before: 'Koyu temada fareyle üzerine gelinen satır ayırıcı çizgiyle aynı renkteydi; ana düğme üzerine gelince değişmiyordu.', after: 'Üzerine gelinen satır ve düğme belirgin biçimde değişir.' },
      { before: 'Koyu temada bildirim ve takvim kartı gibi açılan pencerelerin kenarı seçilmiyordu.', after: 'İnce açık bir kenar ve gölgeyle sayfadan ayrılırlar.' },
      { before: 'Site her zaman açık temayla açılıyordu.', after: 'İlk açılışta cihazınızın ayarı geçerli; isterseniz sabit açık ya da koyu seçebilirsiniz.' },
    ],
    howTo: [
      'Sol üstteki adınıza ya da hesap simgenize basın, "Tema" altından Sistem, Açık ya da Koyu\'yu seçin. Seçiminiz bu cihazda hatırlanır.',
    ],
  },
  {
    id: '2026-12-04-liste-genisligi-ve-kayit-paneli',
    date: '2026-12-04',
    type: 'major',
    title: 'Geniş listeler, sabit düğmeler ve sade kayıt paneli',
    summary: 'Listeler masaüstünde ekranın tamamını kullanıyor; her satır tek satır. Sayfa değişince düğmeler yerinden oynamıyor. Sağdaki kayıt paneli açılınca sayfa artık daralmıyor.',
    added: [
      'Görevler\'de üstte durum sekmeleri (Tümü, Onay bekliyor, Yanıt bekliyor, Onaylandı, Reddedildi), arama ve "Filtrele" düğmesi. Kişi, kategori ve tarih "Filtrele" penceresinde.',
      'Kayıt panelinin başında kalem (düzenle) ve "•••" menüsü. Silme bu menüde.',
      'Takvimde açtığınız sınav renkli işaretlenir.',
    ],
    fixed: [
      { before: 'Her sayfada liste başka genişlikteydi; "Görev oluştur", "Sınav ekle" gibi düğmeler sayfadan sayfaya kayıyordu.', after: 'Düğme her sayfada sağ üstte aynı yerde.' },
      { before: 'Sağdaki panel açılınca takvim daralıyor, sınav adları kesiliyordu.', after: 'Panel takvimin ve listenin üstünde açılır; sayfa yerinden oynamaz.' },
      { before: 'Sayfanın sağında iki kaydırma çubuğu görünüyordu.', after: 'Tek kaydırma çubuğu var.' },
      { before: 'Kayıt panelinde "Ne zaman" ve "Nerede" büyük ve koyu, diğer bilgiler küçük ve griydi.', after: 'Bütün bilgiler aynı yazıyla; saat tarihle aynı satırda.' },
      { before: 'Gözetmen sayısı "3 / 2" yazıyordu.', after: '"3 atandı · 2 gerekli" yazar.' },
      { before: 'Takvimde sınav kartının kalemi "Düzenle" diyordu ama paneli açıyordu.', after: 'Kartta "Aç" düğmesi var; kart beklemeden açılır.' },
      { before: 'Silinmiş ya da görme yetkiniz olmayan kayıtta her ekran başka bir cümle yazıyordu.', after: 'Hepsi "… bulunamadı" der ve geri dönme bağlantısı verir.' },
      { before: 'Gözetmen adlarının yanındaki üç noktaya basınca bazen komşu kişinin menüsü açılıyordu.', after: 'Her üç nokta yalnız kendi satırını açar.' },
    ],
    howTo: [
      'Görevler\'de durum için üstteki sekmelere, kişi ya da kategori için "Filtrele"ye basın; seçtiğiniz filtre sayısı düğmede yazar.',
      'Bir sınavı, görevi ya da duyuruyu silmek için kaydı açın, başındaki "•••"ye basıp silmeyi seçin.',
    ],
  },
  {
    id: '2026-12-03-telefon-ust-cubugu',
    date: '2026-12-03',
    type: 'minor',
    title: 'Telefonda masaüstüyle aynı üst çubuk',
    summary: 'Telefonda üst çubuğun solunda hesabınız, ortasında sayfanın adı, sağında zil ve yeni görev kalemi var.',
    added: [
      'Telefonda da kalem simgesi her ekrandan yeni görev penceresini açar.',
    ],
    fixed: [
      { before: 'Telefonda üst çubukta yalnız bölüm adı yazıyor, sayfa adı içerikte büyük başlıkla tekrarlanıyordu.', after: 'Sayfa adı üst çubukta; içerik doğrudan listeyle başlar.' },
    ],
    howTo: [
      'Dekan, bölüm değiştirmek için sol üstteki hesap simgesine basıp diğer bölümü seçer.',
    ],
  },
  {
    id: '2026-12-03-linear-duzeni-ve-yeni-gorev',
    date: '2026-12-03',
    type: 'major',
    title: 'Yeni sayfa düzeni ve tek tıkla yeni görev',
    summary: 'Masaüstünde içerik yuvarlak bir panelde duruyor, üstteki şerit kalktı. Sol üstte adınız, zil ve kalem var; kalem her ekrandan yeni görev penceresini açar.',
    added: [
      'Sol üstteki kalem: her ekrandan "Yeni görev" (temsilci) ya da "Görev bildir" (araştırma görevlisi) penceresini açar. "Bir tane daha" açıksa pencere kapanmadan sıradaki görevi yazabilirsiniz.',
      'Bildirimler "Bugün", "Bu hafta" ve "Daha önce" diye gruplanır.',
    ],
    fixed: [
      { before: 'Zile basınca bildirimler ekranın öbür ucunda açılıyordu.', after: 'Bildirimler zilin hemen altında açılır.' },
      { before: 'Takvimden ya da listeden açılan kayıt paneli sağ kenara yapışık ve köşesizdi; bildirim paneliyle farklı görünüyordu.', after: 'Kayıt paneli, bildirimler, menüler ve pencereler aynı köşe, çizgi ve gölgeyle açılır.' },
      { before: 'Bazı yerlerde köşeler sivri, bazı yerlerde farklı ölçüde yuvarlaktı.', after: 'Köşeler tek ölçüde: düğme ve satırlarda küçük, açılan pencerelerde biraz daha büyük.' },
      { before: 'Bildirimlerde aylar öncesinin okunmuş kayıtları da görünüyordu.', after: 'Okunmamışlar ve son 30 gün görünür; eski kayıtlar silinmez, yalnız gösterilmez.' },
      { before: 'Hesap menüsünde yalnız baş harfleriniz görünüyordu.', after: 'Sol üstte adınız görünür; menü ona basınca açılır.' },
    ],
    howTo: [
      'Yeni görev için sol üstteki kalem simgesine basın.',
      'Dekan, bölüm değiştirmek için sol üstte adına basıp menüden diğer bölümü seçer.',
    ],
  },
  {
    id: '2026-12-03-sakin-yazi-ve-tek-form-dili',
    date: '2026-12-03',
    type: 'minor',
    title: 'Daha sakin yazı ve her formda aynı alan',
    summary: 'Yazılar Linear benzeri üç tonla gösterilir: başlık koyu, metin bir ton açık, tarih ve etiket gri. Formlarda etiket, kutu ve hata mesajı her ekranda aynıdır.',
    added: [
      'Formdaki hata mesajı ilgili kutunun hemen altında çıkar ve ekran okuyucu tarafından okunur.',
    ],
    fixed: [
      { before: 'Metinlerin hepsi neredeyse siyah ve aynı ağırlıktaydı; sayfalar sert görünüyordu.', after: 'Başlık, metin ve tarih/etiket üç ayrı tonla yazılır; göz önce başlığa gider.' },
      { before: 'Masaüstünde önizleme paneli sağdan kayarak açılıyordu.', after: 'Önizleme paneli anında açılır ve kapanır. Telefonda kayıt sayfası eskisi gibi kayar.' },
      { before: 'Form hataları bazı ekranlarda "reddedildi" rengiyle, bazılarında farklı renkle yazılıyordu.', after: 'Bütün form hataları aynı hata renginde yazılır; "reddedildi" rengi yalnız görev durumunda kullanılır.' },
      { before: 'Gelen kutusundaki kartta tarih, kartın başlığından büyük yazılıyordu.', after: 'Kart başlığı önde, tarih onun altında daha küçük yazılır.' },
      { before: 'Satırların üzerine gelince vurgu yavaş beliriyordu.', after: 'Vurgu anında belirir, ayrılınca yumuşakça kaybolur.' },
    ],
    howTo: [
      'Bir formu boş gönderin: hata mesajı ilgili kutunun altında görünür.',
      'Masaüstünde bir göreve tıklayın: önizleme beklemeden açılır.',
    ],
  },
  {
    id: '2026-12-03-barem-onayi-ve-bildirimler',
    date: '2026-12-03',
    type: 'minor',
    title: 'Barem onayı, görev puanı ve bildirimler',
    summary: 'Barem teklifi değişince yeniden onay istenir. Puanı temsilciye bırakılan görevlerde onaydan önce bir puan girilir.',
    added: [],
    fixed: [
      { before: 'Barem teklifi açıkken gözetmen durumu değişse de teklif uygulanabiliyordu.', after: 'Uygulanacak görevler veya puan etkisi değişirse güncel teklif yeniden gösterilir.' },
      { before: 'Puanı temsilciye bırakılan kayıt puan girilmeden onaylanabiliyordu.', after: 'Onay için bir değer girin. Açıkça verilen 0 kabul edilir.' },
      { before: 'Görev yanıtı zilde görünse de yöneticinin ekranında eski durum kalabiliyordu.', after: 'Kabul ya da ret bildirimi geldiğinde ilgili bölümün ekranları yenilenir.' },
      { before: 'Bağlı görevi olmayan eski bir gözetmen, sınavı taşındığında haber alamıyordu.', after: 'Tarih, saat veya sınıf değişince eski gözetmene de portal bildirimi ve e-posta gönderilir.' },
    ],
    howTo: [
      'Takvim’de barem teklifi güncellenirse yeni teklifteki görev sayılarına bakıp tekrar karar verin.',
      'Onaylar’da puanı size bırakılan göreve puan yazıp onaylayın. Görev puan getirmiyorsa 0 yazabilirsiniz.',
      'Sınav değişikliği bildirimine tıklayarak güncel sınav kaydını açabilirsiniz.',
    ],
  },
  {
    id: '2026-12-03-gorev-acilisi-ve-gozetmen-uygunlugu',
    date: '2026-12-03',
    type: 'minor',
    title: 'Görevler açılışı ve gözetmen seçimi',
    summary: 'Görevler’in ilgili listeleri geçişten önce hazırlanır. Gözetmen seçimi kayıtlı çakışmaları ve görev kararları eklenen gerçek puanı gösterir.',
    added: [],
    fixed: [
      { before: 'Görevler’i açarken bekleyen görevler ve geçmiş ayrı ayrı yeniden yüklenebiliyordu.', after: 'Geçişten önce hazırlanan listeler açılışta kullanılır.' },
      { before: 'Takvim’de görünmeyen bir gözetmenlik görevi olan kişi seçicide boş görünebiliyordu.', after: 'Saatler çakışıyorsa seçicide meşgul görünür ve otomatik atamada atlanır.' },
      { before: 'Bir görevin puanı kayıt açıldıktan sonra değişirse başarı mesajı eski puanı gösterebiliyordu.', after: 'Başarı mesajı işlemle eklenen puanı gösterir.' },
      { before: 'Bir sınavın reddi bazı eski kayıt biçimlerinde başka sınavın aday listesini etkileyebiliyordu.', after: 'Ret, ilgili sınavın aday listesinde değerlendirilir.' },
    ],
    howTo: [
      'Takvim’de sınavı açıp gözetmen seçerken kişinin yanındaki uygunluk açıklamasına bakın.',
      'Görevi kabul veya onayladıktan sonra başarı mesajından kaç puan eklendiğini görebilirsiniz.',
    ],
  },
  {
    id: '2026-12-03-sinav-kaydi-ve-takvim-gorevleri',
    date: '2026-12-03',
    type: 'minor',
    title: 'Açık sınav kaydı ve Takvim görevleri güncelleniyor',
    summary: 'Gözetmen işlemlerinin sonucu açık sınav kaydında hemen görülür. Görevler Takvim’de doğru yerde kalır.',
    added: [],
    fixed: [
      { before: 'Dekan diğer bölümün sınavına gözetmen atadığında açık kayıtta eski sayı kalabiliyordu.', after: 'Sayı ve gözetmen listesi açık kayıtta güncellenir.' },
      { before: 'Bazı sıradan görevler notlarındaki sınav işareti yüzünden Takvim’de görünmüyordu.', after: 'Sıradan görevler Takvim’de görev olarak görünür.' },
      { before: 'Bir görevin baremi bu arada değişirse Raporlar eski kayda göre düzeltme yapabiliyordu.', after: 'Değişen satır atlanır ve düzeltme planı yenilenir.' },
      { before: 'Masaüstünde Duyuru kaydı kapanınca odak açan satırdan kopabiliyordu.', after: 'Kapanışta odak duyuru satırına döner.' },
    ],
    howTo: [
      'Takvim’de sınavı açın ve gözetmen işlemi yapın. Yeni sayı ve liste aynı kayıtta görünür.',
      'Raporlar’da bir düzeltme satırı atlanırsa yenilenen plana bakın ve gerekiyorsa yeniden seçin.',
    ],
  },
  {
    id: '2026-12-03-kisi-takvimi-ve-sifir-puanli-gorevler',
    date: '2026-12-03',
    type: 'minor',
    title: 'Kişi takvimi özeti ve 0 puanlı görevler',
    summary: 'Kişi takviminin üstündeki sayılar ekranda açık olan ayı gösteriyor. Baremli 0 puanlı görevler görev kaydından da karara bağlanabiliyor.',
    added: [],
    fixed: [
      { before: 'Bir kişinin takvimi bağlantıyla açıldığında üstteki özet bazen başka bir ayı sayıyordu.', after: 'Özet, açık aydaki gözetmenlikleri ve görevleri sayıyor.' },
      { before: 'Baremli 0 puanlı görevde Onayla ve Reddet düğmeleri görev kaydında görünmüyordu.', after: 'Görev kaydından ve sağ önizlemeden karar verebilirsiniz. Onaylandığında kişinin toplam puanı aynı kalır.' },
    ],
    howTo: [
      'Takvim’de “Kimin takvimi” kutusundan bir kişi seçip üstteki aylık özete bakın.',
      'Onay bekleyen 0 puanlı baremli görevin kaydını açın ve “Onayla” ya da “Reddet”i seçin.',
    ],
  },
  {
    id: '2026-12-03-takvim-kart-ve-gozetmen-secici-yenilendi',
    date: '2026-12-03',
    type: 'minor',
    title: 'Takvim kartı, telefon kartı ve gözetmen seçimi daha rahat',
    summary: 'Takvimdeki kart daha çabuk açılıp kapanıyor, telefonda alttan çıkan kart parmakla aşağı itilerek kapanıyor, gözetmen listesinde arama var ve her kişinin durumu adının altında yazıyor.',
    added: [
      'Gözetmen eklerken ve değiştirirken listenin en üstünde arama kutusu var: adın bir kısmını yazınca liste daralır.',
      'Telefonda alttan çıkan kart, üstündeki çubuktan parmakla aşağı itilerek kapatılabilir.',
    ],
    fixed: [
      { before: 'Gözetmen listesinde kişinin adı ve durumu aynı satırda, virgülle yazıyordu.', after: 'Ad üstte, durumu ("bu ay 1 gözetmenlik", "o saatte dersi var") altında daha soluk yazıyor; seçince kutuda yalnız ad kalıyor.' },
      { before: 'Gözetmen değiştirme penceresinde liste açıkken Esc\'ye basınca bütün pencere kapanabiliyordu.', after: 'Esc önce yalnız listeyi kapatır; ikinci Esc pencereyi kapatır.' },
      { before: 'Kartta kaleme basınca kart kapanırken sağ panel de aynı anda kayıyordu.', after: 'Kart hemen kalkar, göz doğrudan sağ panele gider.' },
      { before: 'Telefonunda "hareketi azalt" ayarı açık olanlarda alttan çıkan kart yine kayarak geliyordu.', after: 'Bu ayar açıkken kart kaymadan, yavaşça belirerek açılır ve kapanır.' },
    ],
    howTo: [
      'Gözetmen eklerken "Kişi seçin" kutusuna tıklayın, açılan listede adı yazarak arayın ya da listeden seçin.',
      'Telefonda kartı kapatmak için "Kapat"a basın ya da kartı aşağı itin.',
    ],
  },
  {
    id: '2026-12-03-takvim-kart-ve-kisi-takvimi',
    date: '2026-12-03',
    type: 'major',
    title: 'Takvim: tıklayınca açılan kart, görevler ve kişi takvimi',
    summary: 'Takvimde bir sınava ya da göreve tıklayınca Google Takvim gibi yerinde küçük bir kart açılıyor. Görevler de takvimde. Temsilci, gözetmen seçerken kimin boş olduğunu ve bir kişinin takvimini görebiliyor.',
    added: [
      'Takvimde bir sınava ya da göreve tıklayınca yanında küçük bir kart açılır: gün, saat, yer, gözetmenler ya da görevin durumu ve puanı. Telefonda kart alttan çıkar.',
      'Karttaki kalem simgesi sınavı ya da görevi sağ panelde düzenlemek için açar.',
      'Verilen ve bildirilen görevler kendi günlerinde, o günün en üstünde "tüm gün" olarak görünür. Reddedilen görevler görünmez.',
      'Araştırma görevlisi, kendi görevli olduğu sınavda kaç gözetmen olduğunu ve diğer gözetmenlerin adlarını görür.',
      'Yöneticiler Takvim\'de "Kimin takvimi" seçimiyle bir kişinin sınavlarını, görevlerini ve haftalık derslerini görür. Üstte o ayki gözetmenlik ve görev sayısı ile toplam puanı yazar.',
      'Personel ekranında her kişinin menüsünde "Takvimini gör" var.',
      'Gözetmen eklerken ve değiştirirken liste ikiye ayrılır: o saatte boş olanlar üstte, dersi ya da başka sınavı olanlar altta, nedeniyle birlikte. Her kişinin yanında o ayki gözetmenlik sayısı yazar.',
    ],
    fixed: [
      { before: 'Bir temsilci, başka bir temsilcinin temsilciliğini kaldıramıyordu; bunun için Bölüm Başkanı ya da Dekan gerekiyordu.', after: 'Personel ekranında kişinin menüsünden "Temsilciliği kaldır" ile yapılır. Başka bir temsilcinin şifresini sıfırlamak ve onu pasife almak yine yalnız Bölüm Başkanı ve Dekan\'dadır.' },
      { before: 'Gözetmen seçerken kişinin o saatte dersi ya da başka sınavı olduğu ancak seçtikten sonra anlaşılıyordu.', after: 'Liste her kişinin o saatteki durumunu baştan gösterir.' },
      { before: 'Görevler takvimde görünmüyordu.', after: 'Görevler kendi günlerinde takvimde.' },
    ],
    howTo: [
      'Takvim\'de bir sınava ya da göreve tıklayın; kart açılır. Kapatmak için çarpıya, kartın dışına ya da Esc\'ye basın.',
      'Bir kişinin takvimi için Takvim\'de "Kimin takvimi" kutusundan kişiyi seçin ya da Personel\'de kişinin menüsünden "Takvimini gör" deyin.',
      'Temsilciliği kaldırmak için Personel\'de kişinin satırındaki menüden "Temsilciliği kaldır" deyin.',
    ],
  },
  {
    id: '2026-12-01-telefon-ve-masaustu',
    date: '2026-12-01',
    type: 'major',
    title: 'Telefonda ve tablette kullanım kolaylaştı',
    summary: 'Telefon ve masaüstü artık her biri kendi alışılmış yoluyla çalışıyor: telefonda her şey başparmakla ve alttan, masaüstünde yoğun ve yan panelli.',
    added: [
      'Telefonda sağ üstteki baş harflerinize dokununca alttan kısa bir menü açılır: Hesap, Şifre değiştir, tema, Bu sayfada yardım ve Çıkış yap.',
      'Telefonda alttan açılan formlarda kaydet düğmesi hep altta görünür; form uzun olsa da aramanız gerekmez.',
      'Klavye açılınca alt sekme çubuğu gizlenir; yazdığınız alan ve düğme klavyenin üstünde kalır.',
      'Bildirimler sayfasında görünür bir "Kapat" düğmesi var.',
      'Görevler\'deki tarih süzgecinde telefonda "Başlangıç" ve "Bitiş" yazar.',
    ],
    fixed: [
      { before: 'Telefonda çıkış yapmak için Hesap sayfasını en alta kadar kaydırmak gerekiyordu.', after: 'Baş harflerinize dokunup "Çıkış yap" deyin: iki dokunuş.' },
      { before: 'iPhone\'da Onaylar\'daki puan kutusuna dokununca sayfa kendiliğinden büyüyordu.', after: 'Dokunmatik ekranlarda yazı alanları büyümeye yol açmayacak boyutta.' },
      { before: 'iPad\'de ve dokunmatik dizüstünde bazı düğme ve satırlar parmakla basmak için küçüktü.', after: 'Dokunmatik ekranlarda bütün düğme ve satırlar rahat basılacak büyüklükte; fareyle kullanırken görünüm değişmedi.' },
      { before: 'Telefonu yan çevirince üst ve alt çubuklar ekranın yarısını kaplıyordu.', after: 'Yan çevrilmiş telefonda üst çubuk sayfayla kayar; içerik için yer açılır.' },
      { before: 'Küçük dizüstü ekranında bir kayda tıklayınca liste daralıyor, satırlar kesiliyordu.', after: 'Bu ekranlarda kayıt listenin üstünde açılır; liste daralmaz.' },
      { before: 'Telefonda bir pencere açıkken çıkan "kaydedildi" bildirimi pencerenin yazısını örtüyordu.', after: 'Pencere açıkken bildirim ekranın üstünde çıkar.' },
    ],
    howTo: [
      'Telefonda sağ üstteki baş harflerinize dokunun; çıkış, şifre ve yardım oradadır.',
      'Masaüstünde değişen bir şey yok; sağ üstteki adınıza tıklayınca aynı menü açılır.',
    ],
  },
  {
    id: '2026-12-01-sinav-ve-gozetmen-duzenleme',
    date: '2026-12-01',
    type: 'major',
    title: 'Sınav ve gözetmen artık yerinde düzenlenir',
    summary: 'Tarihi değişen sınavı silip yeniden açmanız gerekmez; gözetmeni de sınavın içinden değiştirir ya da çıkarırsınız.',
    added: [
      'Sınavın kaydında "Düzenle": ders, tarih, saat, sınıf, gerekli gözetmen sayısı ve not değiştirilebilir. Gözetmenler sınavda kalır; görevleri yeni tarih ve saate geçer.',
      'Tarih, saat ya da sınıf değişince gözetmenlere portalda bildirim ve e-posta gider. Yalnız ders adı ya da not düzeltilirse kimseye haber gitmez.',
      'Yeni gün ya da saat başka bir barem gerektiriyorsa (örneğin hafta sonuna taşınan sınav), yeni baremin gözetmenlere uygulanıp uygulanmayacağı sorulur. Kabul etmiş gözetmenin puanı fark kadar değişir.',
      'Gözetmen adının yanındaki menüde "Değiştir" (yerine başkasını atar) ve "Çıkar" (kişiyi sınavdan çıkarır). Kabul etmiş kişi çıkarılırsa gözetmenlik puanı düşer.',
      'İki temsilci aynı sınavı aynı anda düzenlerse ikincisine "Sınav bu arada değişmiş" denir; kimsenin değişikliği sessizce kaybolmaz.',
    ],
    fixed: [
      { before: 'Tarihi değişen sınav silinip yeniden açılınca, kabul etmiş gözetmenlerin görevi eski tarihte kalıyor ve sınavla bağı kopuyordu; aynı kişi yeniden atanırsa ikinci kez puan alabiliyordu.', after: 'Sınav düzenlenir; görevler ve puanlar sınava bağlı kalır.' },
      { before: 'Gözetmeni çıkarmanın tek yolu Görevler ekranında o kişinin görevini bulup silmekti; değiştirme yolu yoktu.', after: 'Sınavın içinden tek adımda çıkarılır ya da değiştirilir.' },
      { before: 'Puanı sıfır olan bir baremle gözetmen atanınca görev 4 puan yazılıyordu.', after: 'Baremin puanı neyse o yazılır.' },
    ],
    howTo: [
      'Takvim\'de sınava tıklayın, "Düzenle"ye basın, değiştirip kaydedin.',
      'Gözetmeni değiştirmek için sınavın kaydında kişinin adının yanındaki menüyü açın, "Değiştir" ya da "Çıkar"ı seçin.',
    ],
  },
  {
    id: '2026-12-01-yeni-giris-ekrani',
    date: '2026-12-01',
    type: 'minor',
    title: 'Yeni giriş ekranı',
    summary: 'Giriş ekranı yenilendi: solda koyu bir kapak ve bölüm renginde derinlik çizgileri, sağda sade giriş formu.',
    added: [
      'Kapakta portalın adı, seçili bölüm, fakülte ve içinde bulunulan dönem görünür. Açılışta çizgiler bir kez kendini çizer; form beklemeden kullanılabilir.',
      'Bölümler arasında tek dokunuşla geçilir ("DUİM’e geç" / "GMİM’e geç"); renk yumuşakça değişir.',
      'Cihazınızda "hareketi azalt" açıksa çizgiler hareketsiz görünür.',
    ],
    fixed: [
      { before: 'E-posta ya da şifre boşken "Giriş yap" düğmesi soluk ve basılamaz duruyordu; neyin eksik olduğu söylenmiyordu.', after: 'Düğme her zaman basılabilir; eksik alanın altında "E-posta adresinizi yazın." ya da "Şifrenizi yazın." yazar ve imleç o alana gider.' },
      { before: 'Bölüm değiştirmek için önce bölüm seçme ekranına dönülüyordu.', after: 'Formun altındaki düğme doğrudan öbür bölümün girişini açar.' },
    ],
    howTo: [
      'Siteyi açın, e-posta ve şifrenizi yazıp "Giriş yap"a basın. Yanlış bölümdeyseniz formun altındaki "… ’e geç" düğmesine basın.',
    ],
  },
  {
    id: '2026-12-01-temsilci-rol-kurali',
    date: '2026-12-01',
    type: 'minor',
    title: 'Temsilci başka bir Temsilcinin rolünü değiştiremez',
    summary: 'Temsilcilik kaldırma artık parola sıfırlama ve pasife alma ile aynı kurala bağlı.',
    added: [],
    fixed: [
      { before: 'Bir Temsilci, başka bir Temsilcinin temsilciliğini kaldırabiliyordu.', after: 'Bunu yalnız Bölüm Başkanı ve Dekan yapabilir; Temsilci hâlâ bir araştırma görevlisini Temsilci yapabilir.' },
    ],
    howTo: [
      'Personel ekranında kişinin "⋯" menüsünden "Temsilciliği kaldır" seçilir. Temsilci olarak giriş yaptıysanız bu seçenek başka Temsilcilerde görünmez.',
    ],
  },
  {
    id: '2026-12-01-yumusak-gecisler',
    date: '2026-12-01',
    type: 'minor',
    title: 'Geçişler daha yumuşak',
    summary: 'Onaylar ekranında karar verilen kayıtlar artık bir anda kaybolmuyor; durum etiketlerinin rengi yumuşakça değişiyor.',
    added: [
      'Onaylanan ya da reddedilen kayıt, sunucu işlemi kaydettikten sonra solarak kapanır; alttaki satırlar boşluğu yumuşakça doldurur.',
      'Yazı alanlarındaki imleç bölüm renginde.',
      'Cihazınızda "hareketi azalt" açıksa yalnız kısa bir solma görürsünüz.',
    ],
    fixed: [
      { before: 'Onaylanan satır bir anda yok oluyor, alttakiler zıplıyordu.', after: 'Satır solarak kapanıyor, alttakiler yerine kayıyor.' },
      { before: 'Onaydan sonra klavyeyle çalışanın yeri kayboluyordu.', after: 'İşlem bitince klavye odağı sayfa başlığına döner.' },
    ],
    howTo: ['Ayrıca bir şey yapmanız gerekmez.'],
  },
  {
    id: '2026-12-01-takvim-duzeltmeleri',
    date: '2026-12-01',
    type: 'minor',
    title: 'Takvim: yanlış tarihli bağlantı ve Dekan için gözetmen listesi',
    summary: 'İki küçük takvim düzeltmesi.',
    added: [],
    fixed: [
      { before: 'Dekan diğer bölümün bir sınavını açınca gözetmen listesinde o an seçili bölümün kişileri çıkıyordu.', after: 'Gözetmen listesinde sınavın kendi bölümündeki kişiler görünür.' },
      { before: 'Takvim bağlantısında olmayan bir tarih (ör. 13. ay) yazılıysa takvim bozuk açılıyordu.', after: 'Takvim her zamanki gününde açılır.' },
    ],
    howTo: ['Ayrıca bir şey yapmanız gerekmez.'],
  },
  {
    id: '2026-12-01-yeni-gorunum-butun-ekranlar',
    date: '2026-12-01',
    type: 'major',
    title: 'Yeni görünüm bütün ekranlarda: her kaydın kendi sayfası, toplu onay, sade listeler',
    summary: 'Görevler, Onaylar, Takvim, Puan Tablosu, Duyurular, Personel, yönetim ekranları, Raporlar ve giriş yeni düzene geçti. Her görev, sınav, kişi ve duyurunun kendi sayfası var; e-posta ve bildirimler doğrudan o sayfayı açar. Silme ve onay gibi geri dönüşü olmayan işlemler artık bir pencerede onay ister.',
    added: [
      'Görev sayfasında, kabul etmeden önce kaç puan ekleneceği ve sıranızın nasıl değişeceği yazar ("Kabul ederseniz 5 puan eklenir, sıranız 3\'ten 9\'a çıkar.").',
      'Görevler bölümlere ayrıldı: yanıt bekleyenler en üstte; yöneticide onay bekleyen, yanıt bekleyen ve son sonuçlananlar ayrı.',
      'Onaylar\'da birden çok kaydı seçip tek seferde onaylayabilir ya da reddedebilirsiniz (bir seferde en fazla 25). Bekleyen kayıtta "Onaylanırsa … puana çıkar" yazar.',
      'Takvimde ay, hafta ve liste görünümü var; takvim en yakın sınav gününde açılır. Her sınavın kendi sayfası var (bilgisayarda yan panelde).',
      'Puan Tablosu tek liste: en üstte sıradaki kişi, kendi satırınızda "(siz)". Bir kişiye dokununca kendi sayfası açılır. Excel indirme "İndir" menüsünde.',
      'Her duyurunun kendi sayfası var; en yeni okunmamış duyuru listenin üstünde durur. Yorumlar duyuru sayfasındadır.',
      'Bildirime dokununca ilgili görev, sınav ya da duyuru doğrudan açılır ve bildirim okunmuş sayılır; okunmamışlar nokta ile ayrılır.',
      'Personel artık liste. Ada tıklayınca kişinin kaydı yanda açılır; işlemler satırdaki "⋯" menüsündedir, Kaldır en sonda ve onay ister.',
      'Raporlar\'da her değişiklik kaydı açılıp kapanır (en yenisi açık); düzeltme planını kimin göreceği sunucu ayarından gelir, ekranda kişi adı yazmaz.',
      'Girişte tek ad var: "İTÜ DF Ar.Gör Portalı". Bölüm iki satırdan seçilir ve hatırlanır.',
    ],
    fixed: [
      { before: 'Onaylar\'da Reddet tek tıkla gerekçesiz reddediyordu.', after: 'Ret gerekçe soruyor ve gerekçe kişiye bildirimle gidiyor.' },
      { before: 'Telefonda ret gerekçesi alttan açılan küçük bir pencerede yazılıyordu.', after: 'Gerekçe ayrı bir sayfada yazılıyor.' },
      { before: 'Görevler\'de filtreler telefonda ekranın yarısını kaplıyordu; kabul, ret ve silme listedeydi.', after: 'Filtreler "Filtrele" düğmesinde; kabul, ret ve silme göreve dokununca açılan sayfada.' },
      { before: 'Sınav küçük bir pencerede açılıyordu; araştırma görevlisine "sınav ekleyin" deniyordu.', after: 'Sınav kendi sayfasında açılıyor; araştırma görevlisine sınav ekleme önerilmiyor.' },
      { before: 'Program kaydı tek tıkla siliniyordu.', after: 'Silmeden önce onay soruluyor. Sınav ve program formlarında tarih ve saat seçilerek girilir, eksik alan altında yazılır.' },
      { before: 'Puan Tablosu\'nda kişinin dökümü satırın içinde açılıyordu; üstte özet kutuları vardı.', after: 'Döküm kişinin kendi sayfasında; liste tek ve sade.' },
      { before: 'Bildirime dokununca sayfanın başına gidiliyordu.', after: 'Bildirim ilgili kaydı açıyor.' },
      { before: 'Bir kişiyi kaldırma yarıda kalabiliyordu; duyuruya yorum yazmış kişi kaldırılamıyordu.', after: 'Ya hepsi silinir ya hiçbiri; duyuru yazmış kişi için pasife alma öneriliyor. Uzun e-postalar artık kesilmiyor.' },
      { before: 'Dönem geçişi tek ekranda alanlarla doluydu; barem eklerken puan boş bırakılınca 0 puanla ekleniyordu.', after: 'Dönem geçişi önce bir seçim, sonra pencerede bölüm adını yazma ve parola ile onaylanıyor; puan boşsa hata gösteriliyor.' },
      { before: 'Veri Aktarımı\'nda senkron tek tıkla çalışıyordu.', after: 'Önizlemeden sonra ayrıca bir onay penceresi açılıyor. Yurtdışı Telafisi\'nde kişi satırına dokunarak işaretlenir, en düşük puanlı kişi satırda yazar.' },
      { before: 'Açılışta bölüm ekranı bir an yanlış görünebiliyordu.', after: 'Doğru ekran ilk anda geliyor; tarayıcı e-posta ve şifreyi doğru dolduruyor.' },
    ],
    howTo: [
      'Onaylar\'da satırların başındaki kutularla kayıtları seçin; alttaki çubuktan "Onayla" ya da "Reddet". Puanı satırda değiştirebilirsiniz.',
      'Bir görevi, sınavı, kişiyi ya da duyuruyu açmak için adına dokunun. Bilgisayarda kayıt sağdaki panelde açılır, liste yerinde kalır.',
      'Personel\'de bir kişiyle ilgili işlem için satırın sonundaki "⋯" menüsünü açın.',
    ],
  },
  {
    id: '2026-12-01-gorev-kaydi',
    date: '2026-12-01',
    type: 'minor',
    title: 'Görev sayfası: bilgiler tek hizada, yanıt düğmeleri hep altta',
    summary: 'Bir görevin kendi sayfası sadeleşti. Başlık, durum, tarih, yer, atayan ve puan aynı sol kenardan başlar; değerler tek bir dikey çizgide durur. Kabul ve ret düğmeleri ekranın altında sabit kalır.',
    added: [
      'Telefonda yanıt bekleyen görevin "Reddet" ve "Kabul et" düğmeleri ekranın altında, sekmelerin hemen üstünde durur; sayfayı kaydırmadan yanıt verilir.',
      'Bilgisayarda görev sayfası açılınca solda görev listesi, sağdaki panelde görevin ayrıntısı görünür; düğmeler panelin altındadır.',
      'Gelen kutusunda ya da başka bir ekranda yanda açılan görev ayrıntısından da kabul ve ret yapılabilir.',
      'Kabul ettiğiniz görevde durum "Kabul ettiniz", reddettiğinizde "Reddettiniz" diye yazılır.',
    ],
    fixed: [
      { before: 'Tarih ve yer gri bir kutunun içindeydi, altındaki bilgilerle aynı hizada değildi; etiketle değer arasında büyük boşluk vardı.', after: 'Kutu kalktı; bütün bilgiler tek bir düzende, aynı hizada.' },
      { before: '"B-204" gibi sınıf kodları tirelerinden ikiye bölünebiliyordu.', after: 'Sınıf kodu hiçbir zaman bölünmez.' },
      { before: 'Telefonda atayan kişinin adı bazen ekranın altında kalıyor, görmek için kaydırmak gerekiyordu.', after: 'Başlık, tarih, yer, atayan, puan ve iki düğme kaydırmadan görünür.' },
    ],
    howTo: [
      'E-postadaki ya da bildirimdeki bağlantıya dokunun; görev sayfası açılır. Alttaki "Kabul et" ile kabul edersiniz, "Reddet" bir gerekçe ister.',
      'Sol üstteki geri bağlantısı sizi geldiğiniz listeye (Gelen kutusu ya da Görevler) döndürür.',
    ],
  },
  {
    id: '2026-12-01-gelen-kutusu',
    date: '2026-12-01',
    type: 'major',
    title: 'Gelen kutusu: yanıt bekleyen iş en üstte, tek dokunuşla kabul',
    summary: 'Ana sayfanın adı artık Gelen kutusu. Her şey aynı anda gelmiyor: en üstte sizden beklenen tek iş durur, altında sonuçlanan son görevler sade bir liste olarak görünür.',
    added: [
      'Araştırma görevlisi en yakın tarihli bekleyen işini tarih, saat, yer ve puanıyla en üstte görür; "Kabul et" ile tek dokunuşta kabul eder, "Reddet" bir gerekçe ister.',
      'Kabul ya da ret sunucuya yazıldıktan sonra kısa bir bildirim çıkar ("Kabul edildi, 5 puan eklendi."); sıradaki iş kartın yerine gelir.',
      'Başka bekleyen iş varsa kartın altında "1 iş daha yanıt bekliyor" bağlantısı onları açar.',
      'Temsilci, Bölüm Başkanı ve Dekan en üstte bölümün en acil işini görür: önce gözetmeni eksik en yakın sınav, o yoksa en eski onay bekleyen kayıt. Kaydı kartın üzerinden onaylayabilir ya da reddedebilir.',
      'Yöneticiler altta sıradaki beş görevliyi görür: 1 en düşük puandır, yeni görev ilk ona verilir.',
    ],
    fixed: [
      { before: 'Ana sayfada uyarı kartı, sayı kutuları, son görevler ve yaklaşan sınavlar aynı anda görünüyor, nereye bakılacağı belli olmuyordu.', after: 'Ekranda tek odak var: sizden beklenen iş. Gerisi altında sade bir liste.' },
      { before: 'Atanan görevi kabul etmek için önce Görevler ekranına gitmek gerekiyordu.', after: 'Görev doğrudan Gelen kutusundaki karttan kabul ediliyor.' },
    ],
    howTo: [
      'Portala girince Gelen kutusu açılır. Kartta işin başlığına dokunursanız ayrıntısı açılır; "Kabul et" ya da "Reddet" ile yanıtlarsınız.',
      'Bilgisayarda son güncellemelerdeki bir göreve tıklayınca ayrıntısı sağdaki panelde açılır.',
    ],
  },
  {
    id: '2026-12-01-adlar-yerinde-aciliyor',
    date: '2026-12-01',
    type: 'minor',
    title: 'Adlara tıklayınca kişi ve kayıt yerinde açılıyor',
    summary: 'Görev sayfasındaki kişi ve atayan adları artık tıklanabilir. Bilgisayarda kişi sağda bir panelde açılır, sayfadan ayrılmazsınız; telefonda tam sayfa açılır.',
    added: [
      'Bilgisayarda bir adın üzerinde biraz durunca küçük bir kart çıkar: puanı ve sırası.',
      'Yöneticiler panelde kişinin bu dönemki puan dökümünü, son görevlerini, yaklaşan gözetmenliklerini ve iletişim bilgisini görür.',
      'Araştırma görevlileri başkasının yalnız adını, puanını ve sırasını görür; iletişim bilgisi ve görevleri görünmez.',
      'Panelin adresi kopyalanıp paylaşılabilir; açan kişi aynı kaydı görür (görme yetkisi varsa).',
    ],
    fixed: [],
    howTo: [
      'Bir görevi açın, "Kişi" ya da "Atayan" satırındaki ada tıklayın. Paneli kapatmak için sağ üstteki çarpıya basın ya da Esc tuşuna basın.',
    ],
  },
  {
    id: '2026-12-01-hesap-ve-ust-cubuk',
    date: '2026-12-01',
    type: 'minor',
    title: 'Hesap sayfası ve sade üst çubuk',
    summary: 'Üst çubukta artık yalnız bölüm adı, bildirimler ve hesabınız var. Şifre, görünüm, yardım ve çıkış tek yerde toplandı.',
    added: [
      'Hesap sayfası: adınız, rolünüz, bölümünüz; puanınız ve sıranız ile onaylı görevlerinizin kategori dökümü; şifre değiştirme; açık ya da koyu görünüm; her ekran için yardım; çıkış.',
      'Bilgisayarda sağ üstteki adınıza tıklayınca hesap menüsü açılır: Hesap, Şifre değiştir, tema, Bu sayfada yardım, Çıkış yap.',
      'Araştırma görevlileri de artık her ekranın yardımını görebiliyor; kendi yapabilecekleri anlatılıyor.',
      'Dekan hesabında üst çubukta GMİM ve DUİM yan yana; diğerine geçince aynı sayfada kalınır.',
    ],
    fixed: [
      {
        before: 'Üst çubukta tema, şifre, yardım ve çıkış için ayrı ayrı simgeler vardı; telefonda yer kaplıyordu.',
        after: 'Telefonda sağ üstteki baş harflerinize dokununca hesap sayfası açılır; hepsi orada.',
      },
      {
        before: 'Olmayan bir adrese gidince ya da bir sayfa açılamayınca İngilizce ya da boş bir ekran çıkabiliyordu.',
        after: 'Türkçe ve sade bir açıklama ile tek düğme çıkıyor: "Ana sayfaya dön" ya da "Yeniden dene". Menü yerinde kalıyor.',
      },
    ],
    howTo: [
      'Şifrenizi değiştirmek için telefonda sağ üstteki baş harflerinize, bilgisayarda adınıza dokunun.',
      'Bir ekranın nasıl kullanıldığını görmek için hesap menüsünde "Bu sayfada yardım"ı ya da Hesap sayfasındaki Yardım bölümünü açın.',
    ],
  },
  {
    id: '2026-12-01-yeni-gezinme',
    date: '2026-12-01',
    type: 'minor',
    title: 'Yeni menü düzeni',
    summary: 'Sol menü ve telefondaki alt sekmeler yeni tasarıma geçti. Bütün sayfalar eski adreslerinde açılıyor; yalnız sıraları ve bazı adları değişti.',
    added: [
      'Sol menü sırası: Gelen kutusu, Görevler, Onaylar, Takvim, Puan Tablosu, Duyurular, Personel; altında "Yönetim" başlığıyla Veri Aktarımı, Puan Baremleri, Dönem Yönetimi, Yurtdışı Telafisi ve Raporlar.',
      'Onaylar menüde onayınızı bekleyen kayıt sayısını gösteriyor.',
      'Telefonda yöneticiler için beş sekme: Gelen, Görevler, Onaylar, Puanlar, Diğer. Diğer sayfası kalan bütün bölümleri tek listede topluyor.',
      'Telefonda araştırma görevlileri için beş sekme: Gelen, Görevler, Takvim, Puanlar, Duyurular.',
    ],
    fixed: [
      {
        before: 'Telefondaki alt menünün yazıları çok küçüktü ve Puan Tablosu ile Duyurular "Daha" menüsünün içinde kalıyordu.',
        after: 'Yazılar daha büyük; araştırma görevlileri bütün bölümlerini tek dokunuşla açıyor.',
      },
    ],
    howTo: [
      'Telefonda Takvim, Duyurular, Personel ve yönetim sayfaları için alt çubukta Diğer sekmesine dokunun.',
      '"Gelen kutusu" şimdilik bildiğiniz Ana Sayfa\'yı açıyor; gelen işlerinizi gösteren yeni ekran sonraki güncellemede gelecek.',
    ],
  },
  {
    id: '2026-12-01-yeni-renkler-ve-yazi-tipi',
    date: '2026-12-01',
    type: 'minor',
    title: 'Yeni renkler ve yazı tipi',
    summary: 'Portal yeni tasarımın renklerine ve yazı tipine geçti; bölüm rengi her yerde aynı. Sayfaların yerleşimi değişmedi; ekranlar önümüzdeki güncellemelerde tek tek yenilenecek.',
    added: [
      'Yazılar Türkçe harfleri tam destekleyen yeni bir yazı tipiyle gösteriliyor.',
      'Sol menü koyu lacivert yerine açık renkte.',
      'Düğmeler basıldığında hafifçe küçülerek tıklamanın alındığını gösteriyor.',
    ],
    fixed: [
      {
        before: 'Bölüm rengi bazı düğmelere, açılan pencerelere ve bildirimlere ulaşmıyordu; DUİM ekranında bile camgöbeği görünebiliyordu.',
        after: 'Seçili bölümün rengi bütün düğmelerde, pencerelerde ve bildirimlerde aynı.',
      },
      {
        before: 'Koyu temayı seçenler sayfa her açıldığında bir an beyaz ekran görüyordu.',
        after: 'Seçtiğiniz tema sayfa açılırken hemen uygulanıyor; kaydırma çubukları, form alanları ve bildirim kutuları da temaya uyuyor.',
      },
    ],
    howTo: [
      'Temayı üst çubuktaki ay ya da güneş düğmesiyle değiştirebilirsiniz; seçiminiz bu cihazda hatırlanır.',
    ],
  },
  {
    id: '2026-12-01-sayfalar-arasi-gecis-hizlandi',
    date: '2026-12-01',
    type: 'minor',
    title: 'Sayfalar arası geçiş hızlandı',
    summary: 'Menüdeki bir bağlantının üzerine geldiğinizde ya da dokunduğunuzda sayfanın bilgileri önceden yükleniyor; tıkladığınızda liste çoğu zaman hazır oluyor. Bir kez açtığınız sayfa kısa süre yeniden yüklenmeden açılıyor.',
    added: [
      'Menü bağlantısının üzerine gelince, klavyeyle seçince ya da telefonda dokununca o sayfanın bilgileri arka planda hazırlanıyor.',
      'Bildirim zili bir dakikada bir kendiliğinden yenileniyor; sekmeye geri döndüğünüzde de hemen kontrol ediliyor.',
    ],
    fixed: [
      {
        before: 'Puan Tablosu her açılışta bütün onaylı görevleri tek tek okuyordu; büyük listelerde geç açılıyordu.',
        after: 'Kişi ve barem toplamları veritabanında hesaplanıyor; tablo aynı rakamlarla daha hızlı açılıyor.',
      },
      {
        before: 'Görevler sayfasındaki kişi listesi, herkesin son görevlerini ve daimi görevlerini de çekiyordu.',
        after: 'Yalnızca isim listesi isteniyor; sayfa daha az veri taşıyor.',
      },
      {
        before: 'Gözetmen atamasında yanıt, e-postalar gönderilene kadar bekliyordu; yeni personel eklerken ve daimi görev talebinde her yöneticiye ayrı ayrı bildirim yazılıyordu.',
        after: 'Atama sonucu hemen görünüyor, e-postalar arkadan gidiyor; bildirimler tek seferde yazılıyor.',
      },
    ],
    howTo: [
      'Başka biri sizin için bir kayıt eklediğinde ya da bir duyuru yaptığında, yeni kayıt yaklaşık bir dakika içinde kendiliğinden görünür; kendi yaptığınız işlemler hemen yansır.',
    ],
  },
  {
    id: '2026-12-01-sira-her-yerde-ayni',
    date: '2026-12-01',
    type: 'minor',
    title: 'Ana Sayfa\'daki sıra artık Puan Tablosu ile aynı: 1 en düşük puan',
    summary: 'Görevlendirme sırası her yerde aynı kuralla hesaplanıyor: en düşük puanlı kişi 1. sırada ve yeni görev ilk ona gidiyor; puanlar eşitse listedeki sıra korunuyor.',
    added: [],
    fixed: [
      {
        before: 'Yönetici Ana Sayfası\'ndaki sıra listesi en yüksek puanlı 5 kişiyi gösteriyordu; Puan Tablosu ise en düşük puandan başlıyordu.',
        after: 'Yönetici Ana Sayfası, yeni görev için sıradaki 5 kişiyi (en düşük puanlılar) gerçek sıra numaralarıyla gösteriyor; Ana Sayfa, Puan Tablosu ve Excel indirmesi aynı sırayı kullanıyor, 1 en düşük puan.',
      },
      {
        before: 'Yanıt bekleyen birden fazla göreviniz olsa da Ana Sayfa "1 görev" diyordu.',
        after: 'Yanıt bekleyen görevlerin gerçek sayısı görünüyor.',
      },
      {
        before: 'Gözetmen açığı sayısı yalnızca en yakın altı sınava bakıyordu.',
        after: 'Bütün yaklaşan sınavlardaki gözetmen açığı sayılıyor.',
      },
      {
        before: 'Dönem Yönetimi\'nde "Puanları taşı", sayfa açıldığında görünen puanları yazıyordu; sayfa açıkken onaylanan bir görevin puanı kaybolabiliyordu.',
        after: 'Puanlar taşınırken her zaman o anki güncel puanlar kullanılıyor; hiçbir puan değişmiyor.',
      },
      {
        before: 'Excel indirmesindeki "Sıra" sütunu pasif kişileri de numaralıyordu.',
        after: 'Pasif kişiler listenin sonunda, sıra numarası olmadan yer alıyor.',
      },
    ],
    howTo: [
      'Ek bir şey yapmanız gerekmez. Sıra her yerde aynı okunur: 1 en düşük puan, yeni görev ilk ona.',
    ],
  },
  {
    id: '2026-12-01-listeler-hemen-guncelleniyor',
    date: '2026-12-01',
    type: 'minor',
    title: 'Kabul, onay ve silme sonrası listeler hemen güncelleniyor',
    summary: 'Bir görevi kabul ettikten, onayladıktan ya da sildikten sonra görev listesi, puan tablosu ve ana sayfa sayıları sayfayı yenilemeden güncel görünüyor.',
    added: [],
    fixed: [
      {
        before: 'Sınav takviminden gözetmen ekledikten ya da sınav sildikten sonra görev listesi eski haliyle kalıyordu; Onaylar sayfasındaki karar sonrası da bazı sayfalar eski sayıyı gösteriyordu.',
        after: 'Her işlemden sonra yalnızca etkilenen listeler hemen yenileniyor.',
      },
      {
        before: 'Yeni bir puan baremi ekleyince görev formundaki ve takvimdeki barem listesi sayfa yenilenene kadar eski kalıyordu.',
        after: 'Barem listesi her yerde aynı anda güncelleniyor.',
      },
    ],
    howTo: [
      'Ek bir şey yapmanız gerekmez; bir listede hâlâ eski bilgi görürseniz sayfayı yenileyip bize bildirin.',
    ],
  },
  {
    id: '2026-12-01-turkce-hata-mesajlari',
    date: '2026-12-01',
    type: 'minor',
    title: 'Hata mesajları Türkçe ve anlaşılır',
    summary: 'Bir işlem tamamlanamadığında artık ne olduğunu anlatan Türkçe bir mesaj görüyorsunuz; oturumunuz kapanırsa giriş sayfası açılıyor ve girişten sonra kaldığınız yere dönüyorsunuz.',
    added: [
      'Oturum kapanınca "Oturumunuz kapandı" yerine doğrudan giriş sayfası açılır; giriş yapınca aynı sayfaya dönersiniz.',
    ],
    fixed: [
      {
        before: 'Şifre değiştirirken mevcut şifreyi yanlış yazınca, İngilizce ve anlaşılmaz bir hata görünüyordu; şifre değiştirme düğmesi çalışmıyordu.',
        after: 'Şifre değiştirme çalışıyor; yanlış mevcut şifrede "Mevcut şifre hatalı" yazıyor.',
      },
      {
        before: 'Bağlantı koptuğunda ya da sunucu yanıt vermediğinde İngilizce teknik mesajlar çıkabiliyordu.',
        after: 'Bu durumlarda "Bağlantı kurulamadı" ya da "Sunucuya ulaşılamadı" gibi Türkçe mesajlar çıkar.',
      },
    ],
    howTo: [
      'Bir işlem hata verirse mesajı okuyup tekrar deneyebilirsiniz; mesaj anlaşılmıyorsa sayfayı yenileyin.',
    ],
  },
  {
    id: '2026-12-01-hesap-yetkisi',
    date: '2026-12-01',
    type: 'minor',
    title: 'Parola sıfırlama ve pasif yapma artık yalnız bir üst yetkiliden',
    summary: 'Temsilciler artık başka bir temsilcinin, bölüm başkanının ya da dekanın parolasını sıfırlayamaz ve onları pasif yapamaz; bunu bir üst yetkili yapar.',
    added: [
      'Temsilci, araştırma görevlilerinin parolasını sıfırlayabilir ve onları pasif yapabilir. Bölüm başkanı bunu temsilciler ve araştırma görevlileri için, dekan herkes için yapabilir.',
    ],
    fixed: [
      {
        before: 'Bir temsilci, başka bir temsilcinin ya da kendinden üst bir yöneticinin parolasını sıfırlayıp o hesapla giriş yapabiliyordu.',
        after: 'Bu işlemleri yalnız hesabın sahibinden üst yetkili yapabiliyor; kendi parolanızı Hesap sayfasından değiştirirsiniz.',
      },
    ],
    howTo: [
      'Personel sayfasında "Parola sıfırla" ve "Pasif yap" düğmeleri yalnız yetkiniz olan kişilerin kartında görünür.',
    ],
  },
  {
    id: '2026-12-01-bildirim-eposta-baglantisi',
    date: '2026-12-01',
    type: 'minor',
    title: 'E-postadaki ve bildirimdeki bağlantı artık görevin kendisini açıyor',
    summary: 'Görev ve gözetmenlik e-postalarındaki "Portal" bağlantısı ile bildirim listesindeki bağlantı, ilgili görevin sayfasını doğrudan açıyor. Oturumunuz kapalıysa giriş yaptıktan sonra aynı görev açılıyor.',
    added: [
      'Yeni görev, onay bekleyen görev, onaylanan görev ve gözetmenlik e-postalarında o görevin bağlantısı var; bağlantıda yalnızca görev ve bölüm bilgisi bulunuyor, ad ya da puan yok.',
      'Eski gözetmenlik bildirimleri de artık sınav listesi yerine sizin gözetmenlik göreviniz açıyor.',
    ],
    fixed: [
      {
        before: 'E-postadaki bağlantı portalın ana sayfasına, bildirim bağlantısı Görevler listesine ya da sınav takvimine gidiyordu.',
        after: 'Bağlantı doğrudan ilgili görevin sayfasını açıyor.',
      },
    ],
    howTo: [
      'Gelen e-postadaki ya da bildirim listesindeki bağlantıya tıklayın; görev sayfasında "Kabul et" ya da "Reddet" düğmelerini kullanın.',
    ],
  },
  {
    id: '2026-12-01-gorev-sayfasi',
    date: '2026-12-01',
    type: 'minor',
    title: 'Görevin kendi sayfası var; oturumunuz kapalıysa girişten sonra aynı görev açılıyor',
    summary: 'Her görevin artık kendi sayfası var: ne, ne zaman, nerede, kim atadı ve kaç puan olduğu tek bakışta görünüyor; görevi oradan kabul edebilir ya da reddedebilirsiniz. Oturumunuz kapalıyken bir görev bağlantısını açarsanız giriş yaptıktan sonra aynı görev açılıyor.',
    added: [
      'Görev sayfası: başlık, tarih ve saat, sınav yeri, atayan kişi ve puan. Yanıtınızı bekleyen görevde "Kabul et" ve "Reddet" düğmeleri; reddederken sebep yazmanız istenir.',
      'Kabul ettiğinizde bildirim, işlem kaydedildikten sonra görünür ("Kabul edildi, 5 puan eklendi.").',
    ],
    fixed: [
      {
        before: 'Oturumunuz kapalıyken bir portal bağlantısını açınca giriş ekranına düşüyordunuz ve girişten sonra açmak istediğiniz sayfa kayboluyordu.',
        after: 'Girişten sonra açmak istediğiniz sayfaya dönüyorsunuz; bağlantıdaki bölüm de giriş ekranında seçili geliyor.',
      },
      {
        before: 'Giriş yapınca araştırma görevlileri Görevler sayfasına, yöneticiler Ana Sayfa\'ya gidiyordu.',
        after: 'Herkes girişten sonra Ana Sayfa\'ya gidiyor (bir bağlantıdan gelmediyse).',
      },
    ],
    howTo: [
      'Görev sayfasında "Kabul et"e basmanız yeterli. E-postadaki ve bildirimdeki bağlantılar bir sonraki güncellemede doğrudan bu sayfayı açacak.',
    ],
  },
  {
    id: '2026-12-01-islem-sonuclari-ve-giris-uyarisi',
    date: '2026-12-01',
    type: 'minor',
    title: 'İşlem sonuçları ve yanlış şifre uyarısı artık ekranda görünüyor',
    summary: 'Bir işlemin sonucu ekranın altında kısa bir bildirimle görünüyor. Giriş ekranında yanlış şifre girildiğinde uyarı şifre alanının hemen altında çıkıyor.',
    added: [
      'Yaptığınız işlemin sonucu ekranın altında bir bildirim olarak görünüyor; telefonda alt gezinme çubuğunun hemen üstünde, bilgisayarda sayfanın altında ortada.',
    ],
    fixed: [
      {
        before: 'Yanlış şifre girildiğinde ekranda hiçbir şey görünmüyordu; giriş yapılıp yapılmadığı anlaşılmıyordu.',
        after: 'Şifre alanının altında "E-posta veya şifre hatalı" yazıyor. Sunucuya ulaşılamazsa bunu da Türkçe bir uyarıyla söylüyor.',
      },
    ],
    howTo: [
      'Giriş ekranında e-posta ve şifrenizi girip "Giriş yap"a basın; bilgiler yanlışsa uyarıyı şifre alanının altında görürsünüz.',
    ],
  },
  {
    id: '2026-11-30-rol-gorunurlugu',
    date: '2026-11-30',
    type: 'minor',
    title: 'Araştırma görevlileri artık yalnız kendileriyle ilgili bilgiyi görüyor',
    summary: 'Araştırma görevlileri başkalarının gözetmenlik görevlerini, iletişim bilgilerini ve görev ayrıntılarını artık göremiyor. Yöneticilerin gördükleri değişmedi.',
    added: [
      'Puan Tablosu\'nda araştırma görevlisi kendi satırına tıklayıp kendi puan dağılımını görebiliyor.',
      'Takvim\'de araştırma görevlisi görevli olduğu sınavda kendi durumunu ("Kabul ettiniz" ya da "Yanıtınız bekleniyor") görüyor.',
    ],
    fixed: [
      {
        before: 'Araştırma görevlisi Takvim\'de tüm sınavları, kimlerin gözetmen olduğunu, kimin kabul edip kimin reddettiğini görebiliyordu.',
        after: 'Yalnız kendisinin görevli olduğu sınavları ve kendi durumunu görüyor. Diğer kişilerin adları ve gözetmen sayıları yalnız yöneticilerde; Ana Sayfa\'da da kaç gözetmen eksik olduğu artık araştırma görevlisine gösterilmiyor.',
      },
      {
        before: 'Araştırma görevlisi Puan Tablosu\'nda pasif kişileri de görüyordu.',
        after: 'Yalnız aktif kişilerin adını, puanını ve sırasını görüyor. Pasif kişiler ve başkalarının puan dağılımı yalnız yöneticilerde.',
      },
      {
        before: 'Bazı ekranlar başka kişilerin iletişim bilgilerini ve son görevlerini arka planda araştırma görevlilerine de gönderiyordu.',
        after: 'Bu bilgiler yalnız yöneticilere gidiyor.',
      },
    ],
    howTo: [
      'Yöneticilerin yapması gereken bir şey yok; ekranlarınız aynı.',
      'Bir araştırma görevlisi "başkasının sınavını göremiyorum" derse bu yeni kuraldır: herkes yalnız kendi görevli olduğu sınavları görür.',
    ],
  },
  {
    id: '2026-11-24-exam-barem',
    date: '2026-11-24',
    type: 'major',
    title: 'Gözetmenlik puanları artık doğru baremden veriliyor',
    summary: 'Takvim\'den gözetmen atarken hangi puan baremiyle atama yapılacağını görüp seçebiliyorsunuz. Aynı kişiye aynı gün sınav verirken sistem uyarıyor, takvimdeki sınavlar silinebiliyor. Eski kayıtları kontrol etmek için bu sayfaya bir kontrol listesi eklendi.',
    added: [
      'Takvim\'de bir sınava tıklayınca "Puan baremi" seçimi çıkıyor. Sınavlarla ilgili tüm barem kalemleri puanlarıyla listeleniyor ve sınava en uygun olan "(önerilen)" yazısıyla seçili geliyor. İsterseniz başka bir kalem seçebilirsiniz.',
      'Sistemin önerisi şöyle belirleniyor: Cumartesi ve Pazar günleri haftasonu baremi; hafta içi sabah 08:30\'dan önce veya akşam 17:00\'den sonra başlayan sınavlar "mesai dışı" baremi; matematik, fizik, kimya, Türkçe ve Atatürk İlkeleri sınavları "havuz dersleri" baremi; yeterlik sınavları "Yeterlik sınavı" baremi. Sınavın yeri olarak Maslak yazılmışsa Maslak baremleri, yazılmamışsa Tuzla baremleri öneriliyor.',
      'Bir kişiye aynı gün ikinci bir sınav verirken "Bu, kişinin bugünkü 2. sınavı olacak, yine de atansın mı?" diye soruluyor. Aynı sınav aynı kişiye ikinci kez veriliyorsa ayrıca "iki kez puan alabilir" uyarısı çıkıyor.',
      '"Uygun gözetmenleri ata" düğmesi, o gün aynı sınavda ya da aynı saatte başka bir sınavda görevi olan kişiyi seçmiyor.',
      'Takvim\'deki sınavlar "Sınavı sil" düğmesiyle silinebiliyor.',
      'Yöneticiler için bu Raporlar sayfası eklendi: yapılan değişiklikler ve gözetmenlik kontrol listesi.',
    ],
    fixed: [
      {
        before: 'Takvim\'den atanan her gözetmenliğe, sınav ne olursa olsun 4 puan yazılıyordu. Örneğin 1 puanlık "Tuzla haftaiçi 1 sınav" görevine de 4 puan yazılıyordu.',
        after: 'Puan, atama sırasında seçilen baremden geliyor.',
      },
      {
        before: 'Aynı sınav hem Görevler ekranından hem Takvim\'den girilince kişi iki kez puan alabiliyordu ve sistem bunu fark etmiyordu.',
        after: 'Aynı gün sınav atanırken sistem uyarıyor; aynı sınav tekrar girilirse ayrıca "iki kez puan" uyarısı çıkıyor.',
      },
      {
        before: 'Takvim\'e eklenen bir sınav silinemiyordu.',
        after: '"Sınavı sil" ile silinebiliyor. Henüz kabul edilmemiş gözetmenlik görevleri de siliniyor (bunlara zaten puan verilmemişti). Kabul edilmiş görevler ve puanları olduğu gibi kalıyor.',
      },
    ],
    howTo: [
      'Takvim\'de sınava tıklayın, "Puan baremi"nin doğru olduğunu kontrol edin, sonra kişiyi seçip "Gözetmen ekle" deyin ya da "Uygun gözetmenleri ata" düğmesini kullanın.',
      '"Bugünkü 2. sınavı" uyarısı çıkarsa yazan görevi okuyun. Başka bir sınavsa "Yine de ata" deyin; aynı sınavsa vazgeçin.',
      'Bir sınavı silmek için sınava tıklayıp "Sınavı sil" deyin. Kabul edilmiş bir görevin puanı da geri alınmalıysa o görevi Görevler ekranından ayrıca silin.',
      'Eski kayıtları kontrol etmek için Raporlar sayfasında "Gözetmenlik kontrol listesi"ni açın. Bu liste hiçbir kaydı değiştirmez. Fazla olan görevleri Görevler ekranından silebilir, eksik ya da fazla puanları elle düzeltebilirsiniz.',
    ],
  },
]
