import type { SessionUser } from '@/lib/auth/session-repository'

// Short how-to text per page path: managers get the management actions, an Ar.Gör only what they can do.
// A control named in Ar.Gör help is in double quotes, exactly as the screen labels it (page-help-labels.test.tsx checks).
export type PageHelp = { title: string; items: string[] }

const ACCOUNT_HELP: PageHelp = {
  title: 'Hesap',
  items: [
    'Şifrenizi buradan değiştirirsiniz: mevcut şifrenizi ve en az 4 karakterlik yeni şifrenizi yazıp "Şifreyi değiştir" deyin.',
    'Görünüm açık ya da koyu olabilir; seçiminiz bu cihazda hatırlanır.',
    '"Çıkış yap" oturumunuzu bu cihazda kapatır.',
  ],
}

const USER_HELP: Record<string, PageHelp> = {
  '/dashboard': {
    title: 'Gelen kutusu',
    items: [
      'Üstteki kart, yanıtınızı bekleyen en yakın tarihli işi gösterir. "Kabul et" puanı hemen ekler; "Reddet" bir gerekçe ister.',
      'Başka bekleyen iş varsa kartın altındaki bağlantı onları Görevler ekranında açar.',
      'Son güncellemeler, sonuçlanan görevlerinizi gösterir; birine dokununca ayrıntısı açılır.',
    ],
  },
  '/tasks': {
    title: 'Görevler',
    items: [
      'Burada yalnız kendi görevleriniz görünür.',
      'Yanıt bekleyen görevler en üsttedir. Göreve dokununca kaydı açılır; orada kabul eder ya da gerekçesiyle reddedersiniz. Kabul edince puanınıza eklenir.',
      '"Görev bildir" düğmesiyle yaptığınız işi gönderirsiniz; temsilci onaylayınca puanınıza eklenir.',
    ],
  },
  '/calendar': {
    title: 'Takvim',
    items: [
      'Yalnız gözetmen olarak görevli olduğunuz sınavlar ve sizin yanıtınız görünür.',
      'Bir sınava dokununca tarih, saat ve yer açılır.',
      'Gözetmenliği Görevler ekranında kabul edersiniz; puan kabul edince eklenir.',
      'Sınavın tarihi, saati ya da sınıfı değişirse size bildirim gelir; göreviniz yeni bilgiye kendiliğinden geçer.',
    ],
  },
  '/points': {
    title: 'Görevlendirme sırası',
    items: [
      'Puanı en düşük olan başta durur; yeni görev ilk ona verilir. Eşit puanda listedeki sıra korunur.',
      'Bölümdeki herkesin adı, puanı ve sıradaki yeri görünür.',
      'Eşit pay, bölümün toplam puanının sıradaki kişi sayısına bölünmesidir. Yurtdışında geçen süre henüz hesaba katılmaz.',
      'Paydan sapma, puanın eşit paydan farkıdır: artı payın üstünde, eksi altında demektir.',
      'Görev, bu dönem onaylanan görevlerin sayısıdır; son görev, bunların en yenisinin tarihidir. Yurtdışı telafisi görev sayılmaz.',
      'Bu dönem, puanların son sıfırlandığı ya da taşındığı günden bu yana demektir.',
      'Bir kişiye dokununca onun kaydı bu ekranda açılır: puanı, sırası, paydan sapması, bu dönemki görev sayısı ve son görevi. Kendi kaydınızda ayrıca puanınızın kategorilere göre dökümü ve bu dönemin bütün görevleriniz var.',
      'Geniş ekranda kişiler solda kalır, kayıt sağda açılır; kapatınca liste yeniden tam genişlikte olur. Telefonda kayıt tam sayfa açılır; üstteki geri bağlantısı sizi listede aynı yere döndürür.',
    ],
  },
  '/announcements': {
    title: 'Duyurular',
    items: [
      'Bölüm duyuruları burada toplanır; yeni duyuru size bildirim ve e-posta olarak da gelir.',
      'Bir duyuruya dokunup açın; yorumunuzu duyurunun altındaki alana yazarak gönderebilirsiniz.',
    ],
  },
  '/account': ACCOUNT_HELP,
}

const PAGE_HELP: Record<string, PageHelp> = {
  '/dashboard': {
    title: 'Gelen kutusu',
    items: [
      'Üstteki kart bölümdeki en acil işi gösterir: önce gözetmeni eksik en yakın sınav, o yoksa en eski onay bekleyen kayıt.',
      'Onay bekleyen kaydı kartın üzerinden onaylayabilir ya da reddedebilirsiniz. Puanını sizin belirleyeceğiniz kayıt Onaylar ekranında açılır.',
      'Altta son sonuçlanan görevler ve sıradaki görevliler görünür: 1 en düşük puandır, yeni görev ilk ona verilir.',
    ],
  },
  '/points': {
    title: 'Görevlendirme sırası',
    items: [
      'Puanı en düşük olan başta durur; yeni görev ilk ona verilir. Eşit puanda listedeki sıra korunur.',
      'Sırada bölümdeki araştırma görevlileri ve temsilciler yer alır.',
      'Eşit pay, bölümün toplam puanının sıradaki kişi sayısına bölünmesidir. Bölüm Başkanı, Dekan ve pasif kişiler sayılmaz; yurtdışında geçen süre henüz hesaba katılmaz.',
      'Paydan sapma, puanın eşit paydan farkıdır: artı payın üstünde, eksi altında demektir. Liste puana göre dizili olduğu için en büyük farklar listenin iki ucundadır.',
      'Görev, bu dönem onaylanan görevlerin sayısıdır; son görev, bunların en yenisinin tarihidir. Yurtdışı telafisi görev sayılmaz, puanı toplama girer.',
      'Bu dönem, puanların son sıfırlandığı ya da taşındığı günden (Dönem Yönetimi) bu yana demektir.',
      'Bir kişiye tıklayınca kaydı bu ekranda açılır (Personel’deki kayıtla aynı): geniş ekranda kişiler solda kalır, kayıt sağda durur, ok tuşlarıyla kişiden kişiye geçersiniz; kapatınca ya da Esc ile liste yeniden tam genişlikte olur. Telefonda kayıt tam sayfa açılır; "‹ Görevlendirme sırası" ile aynı yere dönersiniz.',
      'Kayıttaki bir göreve ya da sınava tıklayınca o kayıt aynı sağ tarafta açılır; "‹ kişinin adı" ya da Esc bir adım geri götürür, "Kendi ekranında aç" kaydı kendi ekranında açar. Onay bekleyen görevde Onayla ve Reddet altta durur.',
      'Pasif kişiler sırada değildir; listenin altında ayrı durur.',
      '"İndir" → "Görevlendirme sırasını indir" sırayı Excel dosyası olarak verir.',
    ],
  },
  '/tasks': {
    title: 'Görevler',
    items: [
      '"Görev oluştur" ile başkasına görev verirken "Kişi kabul etti, puanı ekle" seçiliyse görev tek adımda onaylanır ve puanı hemen eklenir; "Kişinin yanıtını bekle" seçilirse kişi kabul edince puan eklenir.',
      'Kendi adınızı seçtiğinizde kayıt onaya gider; "Puanı temsilci belirlesin" seçeneği bu durumda açılır.',
      'Liste üç bölümdür: onay bekleyen, yanıt bekleyen ve son sonuçlananlar. Filtrelerle açıklama, durum, kişi, kategori ve tarih aralığına göre arayın; telefonda "Filtrele" düğmesindedir.',
      'Göreve tıklayınca kaydı açılır. Yanıt bekleyen bir görevde kişi adına "Kabul et" veya gerekçesiyle "Reddet" diyebilirsiniz. Kayıttaki Görevi sil düğmesi kaydı siler; onaylı puan varsa geri alınır. Gözetmenlik görevi silinirse kişi sınavdan da çıkar.',
      'Size atanan görevi kaydında kabul eder ya da gerekçesiyle reddedersiniz.',
    ],
  },
  '/calendar': {
    title: 'Takvim',
    items: [
      '"Sınavlar" ve "Haftalık program" sekmeleri; Ay, Hafta ve Ajanda görünümleri arasında geçebilirsiniz.',
      '"Sınav ekle" ile ders, tarih, saat ve gerekli gözetmen sayısını girin.',
      'Sınava tıklayınca ayrıntısı Takvim’in içinde açılır: gözetmenler ve durumları (Kabul etti / Yanıt bekleniyor) ile reddedenler. Bir gözetmenin adına tıklayınca kişinin kaydı aynı yerde açılır; üstteki geri bağlantısı sınava, Esc bir adım geri götürür.',
      'Pencerede kişiyi seçip "Gözetmen ekle" deyin. "Uygun gözetmenleri ata" en düşük puanlı ve programı müsait kişileri otomatik seçer.',
      'Atamadan önce "Puan baremi"ni kontrol edin. Sistem sınavın gününe, saatine ve dersine göre bir barem önerir (hafta sonu, mesai dışı, havuz dersleri, yeterlik, Maslak/Tuzla); listeden değiştirebilirsiniz.',
      'Kişinin aynı gün başka sınav görevi varsa onay istenir; aynı ders aynı gün ikinci kez atanıyorsa çift puan uyarısı çıkar.',
      'Sınavın tarihi, saati ya da sınıfı değişirse silmeyin: "Düzenle" ile değiştirin. Gözetmenler sınavda kalır, görevleri yeni bilgiye geçer ve kendilerine haber gider. Gün ya da saat değişince barem de değişiyorsa, yeni baremin uygulanıp uygulanmayacağı sorulur.',
      'Gözetmen adının yanındaki menüden "Değiştir" ile yerine başkasını atarsınız; "Çıkar" kişiyi sınavdan çıkarır. Kabul etmiş kişi çıkarılırsa gözetmenlik puanı düşer.',
      '"Sınavı sil" bekleyen gözetmenlik görevlerini kaldırır; kabul edilmiş görevler ve puanları korunur.',
      'Gözetmenlik puanı kişi Görevler ekranında kabul edince eklenir; reddederse sınavdan çıkar ve açık yeniden oluşur.',
      '"Program ekle" ile ar.görlerin ders saatlerini girin; otomatik atama çakışan kişiyi seçmez.',
    ],
  },
  '/announcements': {
    title: 'Duyurular',
    items: [
      '"Yeni duyuru" bölümün tüm aktif araştırma görevlisi ve temsilcilerine bildirim ve e-posta olarak gider.',
      'Duyurulara yorum yapılabilir; yorum gelince duyuruyu yazana bildirim gider.',
    ],
  },
  '/people': {
    title: 'Personel',
    items: [
      'Geniş ekranda solda kişiler, sağda seçtiğiniz kişinin kaydı durur; listede adla arayabilir, ok tuşlarıyla gezebilirsiniz. Telefonda kişiye dokununca kaydı açılır.',
      'Kayıtta kişinin puanı, sırası, paydan sapması, barem dökümü, bu dönemin bütün görevleri ("Tümü" ile arama ve sayfalar), yaklaşan gözetmenlikleri, daimi görevleri ve iletişimi var. Kişi adına başka bir ekrandan tıkladığınızda da aynı kayıt, o ekranın içinde açılır; menü değişmez.',
      '"Yeni araştırma görevlisi" kişiyi bu bölüme ekler; başlangıç puanı bölümün ortalamasıdır.',
      'Kişinin işleri hem satırdaki "⋯" menüsünde hem kaydın başındaki "Kişi işlemleri" menüsünde: Takvimini gör, Parola sıfırla, Temsilci yap / Temsilciliği kaldır, Pasife al / Aktif et, Daimi görevler.',
      'Kayıttaki bir göreve ya da sınava tıklayınca o kayıt sağ tarafta açılır; "‹ kişinin adı" ya da Esc bir adım geri götürür, "Kendi ekranında aç" kaydı kendi ekranında açar. Onay bekleyen görevde Onayla ve Reddet altta durur.',
      '"Takvimini gör" Takvim’e geçer; oradaki "‹ kişinin adı" sizi Personel’de aynı kişiye döndürür.',
      '"Kaldır" kişiyi ve kayıtlarını kalıcı olarak siler; çoğu durumda "Pasife al" daha güvenlidir.',
    ],
  },
  '/management/approvals': {
    title: 'Onaylar',
    items: [
      'Ar.görlerin "Kayıt bildir" ile gönderdiği görevler burada onay bekler. Geniş ekranda solda liste, sağda seçtiğiniz bildirimin kaydı durur; listede ok tuşlarıyla gezebilirsiniz.',
      'Kayıtta kişinin bu dönemki görevleri de listelenir; bildirime benzer görevler en üstte, "Benzer" yazısıyla görünür. "Tümü" bütün görevleri aynı kayıtta açar, açıklamaya göre arayabilirsiniz.',
      'Kayıttaki kişiye, göreve ya da sınava tıklayınca o kayıt aynı sağ tarafta açılır; üstteki "‹ … bildirimi" ya da Esc ile bir adım geri, aynı bildirime dönersiniz. "Kendi ekranında aç" kaydı kendi ekranında açar. Girdiğiniz puan ve seçimleriniz kalır.',
      'Puan kutusunda kişinin girdiği puan gelir; gerekirse değiştirin. "Puanı siz belirleyin" yazıyorsa puanı girmeden onaylanamaz.',
      '"Onayla" puanı kişiye ekler ve e-posta gönderir; "Reddet" gerekçe ister, puan eklemeden kapatır. Birkaç bildirimi seçip alttaki çubuktan birlikte de karar verebilirsiniz.',
      'Telefonda bildirime dokununca kaydı tam sayfa açılır; "‹ Onaylar" ile listeye dönersiniz.',
      'Daimi görev değişiklik talepleri de bu ekranda onaylanır.',
    ],
  },
  '/management/import': {
    title: 'Veri Aktarımı',
    items: [
      'Ana takip Excel dosyasını seçip önizleyin; kişi bazında mevcut ve Excel puanlarını karşılaştırın.',
      '"Senkronize et" bölümün tüm görevlerini Excel ile değiştirir. Sayılar doğru değilse onaylamayın.',
    ],
  },
  '/management/categories': {
    title: 'Puan Baremleri',
    items: [
      'Görev türlerinin standart puanları. Görev oluştururken kategori seçilince puan otomatik gelir.',
      'Baremler GMİM ve DUİM için ortaktır; değişiklik iki bölümü de etkiler.',
    ],
  },
  '/management/periods': {
    title: 'Dönem Yönetimi',
    items: [
      'Yeni döneme geçişte puanları taşıyın veya sıfırlayın.',
      'Onay için bölüm adını yazıp şifrenizi girmeniz gerekir. İşlem geri alınamaz.',
    ],
  },
  '/management/absence': {
    title: 'Yurtdışı Telafisi',
    items: [
      'Dönen kişiyi ve gidiş/dönüş tarihlerini seçip "Hesapla" deyin; diğerlerinin o aralıktaki puanları listelenir ve en düşüğü bulunur.',
      'Kendisi de yurtdışında olan veya aralık içinde eklenen kişiler otomatik hariç tutulur; işaretleri elle değiştirebilirsiniz.',
      '"Telafi puanını ekle" puanı onaylı görev olarak ekler. Aynı aralık iki kez eklenemez.',
    ],
  },
  '/management/reports': {
    title: 'Raporlar',
    items: [
      '"Değişiklikler" sekmesi sistemde yapılan her değişikliği anlatır: ne eklendi, eskiden hangi sorun vardı, şimdi nasıl kullanılır.',
      '"Gözetmenlik kontrol listesi" geçmiş gözetmenlik kayıtlarını tarar: olası çift kayıtlar, barem önerisinden farklı puanlar ve aynı gün birden fazla sınav.',
      'Liste hiçbir kaydı değiştirmez. Düzeltmeyi Görevler ekranından elle yapın.',
    ],
  },
  '/account': ACCOUNT_HELP,
}

export function pageHelpFor(pathname: string, role: SessionUser['role']): PageHelp | null {
  const path = pathname.replace(/\/+$/, '') || '/'
  return (role === 'user' ? USER_HELP : PAGE_HELP)[path] ?? null
}
