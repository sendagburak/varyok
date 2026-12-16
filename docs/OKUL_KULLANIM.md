# VarYok 1.4 · Okul ağı kullanım kılavuzu

Önce bir tahta ve bir idare bilgisayarında örnek öğrencilerle deneyin. Gerçek kayıtlar için kurumun yetki, veri güvenliği, saklama ve KVKK değerlendirmelerini tamamlayın. Bu pilotun okulun resmî kayıt yükümlülüklerini karşıladığını varsaymayın.

## İlk bağlantı

1. Tüm cihazlara aynı 1.4 pilotunu kurun. Pardus ETAP 23 için amd64 DEB, Windows için x64 kurulum EXE dosyasını kullanın. İnternet, harici sunucu, sabit IP adresi veya sertifika dosyası gerekmez.
2. Bir bilgisayarda **İdareci · Ana bilgisayar** seçin. Bu cihaz okulun ortak arşivini tutar. VarYok'u açık bırakın. **İdareci · Ek bilgisayar** seçeneğiyle en fazla iki bilgisayarı bu arşive bağlayabilirsiniz. Başka bir ana idare kurarsanız ayrı bir arşiv oluşur.
3. Her tahtada **Öğretmen · Sınıf tahtası** seçin. Her kullanıcı kendi hesabıyla giriş yapar. Tahtadaki kullanıcı adı ile idaredeki kullanıcı adı farklı olabilir.
4. **Yoklama Al → Okul ağı → Bulunan cihazlar** bölümünde iki ekrandaki sekiz karakteri karşılaştırın. Aynıysa iki tarafta da **Bu cihazı onayla** düğmesine basın. Yazmanız gereken bir kod yoktur. Her tahtayı ve ek idareyi yalnız ilk seferde onaylayın. Tanımadığınız istekleri reddedin veya yanıtlamayın.
5. Tahtada **Ana idareye bağlı**, idarede **Aktif istemciler** altında öğretmenin kullanıcı adı ve tahta görünmelidir. Girişten sonra birkaç saniye bekleyin. Uygulama kapatılırsa veya kullanıcı çıkarsa çevrimiçi durumu kısa süre sonra değişir. Listede görünmek bütün derslerin ulaştığını göstermez.
6. Tahtada **Okul / sınıf kurulumu** ile şubeyi oluşturun. Her tahtaya kendi sınıf listesini yükleyin. Okul numaraları sayısal olmalı, eğitim yılı seçilen günle uyuşmalıdır. Aynı eğitim yılında bir şubeyi tek tahtadan gönderin. Birden fazla öğretmen aynı tahtadan kayıt yapabilir.

## Ara rapor ve gün sonu

1. Tahtada birinci derste bir öğrenciyi **Gelmedi** işaretleyip kaydedin. İdarede tarihi seçip **Toplu yoklamayı görüntüle** düğmesine basın. Rapor, o ana dek ana idareye ulaşan kayıtların görüntüsüdür.
2. Aynı öğrenciyi dördüncü saatte **Geldi** olarak kaydedin. Rapora tekrar bakın. İlk saat **Gelmedi**, dördüncü saat **Geldi** kalmalıdır. Boş derslerdeki **Kayıt yok** ifadesi devamsızlık sayılmaz. Düzeltme sadece ilgili dersin son halini günceller.
3. Gün içinde veya gün sonunda **Tüm sınıfları Excel indir** ile güncel tabloyu tek dosyada alın. Rapor almak kuyruğu veya arşivi silmez. Daha önce indirilen dosya kendiliğinden güncellenmez. Sınıf, okul numarası ve sekiz ders durumu yer alır. Öğrenci adı, veli bilgisi ve ders notları tahtada kalır.
4. Eksik kayıt varsa tahtada bekleyen ders sayısına ve idarede aktif istemcilere bakın. İdare kapalıysa dersler tahtada saklanır. İki uygulamayı da açıp bağlantı kurulduğunda aktarımın bitmesini bekleyin. Sonra yeniden rapor alın. O gün hiç gönderim yapmamış bir sınıf raporda görünmeyebilir. Gün sonunda şube ve dersleri programla karşılaştırın.

## Mevcut kurulum ve hesaplar

- Güncellemeden önce yedek alın. Eski kullanıcıyla giriş yapın, **Yoklama Al** ekranında cihazın görevini seçip **Profili kaydet** düğmesine basın. Tahta olarak devam ederseniz bu cihazın yerel idarecileri öğretmen olur. Önceki kayıtlar yerelde korunur. Yeni kayıtlar ve yeni kaydedilen düzeltmeler gönderilir. Eski arşiv otomatik paylaşılmaz.
- İlk pilotun elle hazırlanmış okul-agi.json ayarları mevcutsa eski bağlantı yöntemi önceliklidir. Böyle bir kurulumda mevcut arşivi ve bekleyen aktarımları koruyarak ayrı geçiş planlayın.
- **Yeni kullanıcı oluştur** düğmesi önce bu bilgisayarın ilk hesabıyla veya bir idareciyle doğrulama ister. Tahtada yalnız öğretmen eklenebilir. Giriş bilgileri diğer bilgisayarlara kopyalanmaz. Tahta öğretmenleri o cihazdaki tüm yerel sınıfları yönetebilir. Tahta başından ayrılırken çıkış yapın.
- **Mevcut kullanıcıyla devam et** ile önceki hesabınızı açabilirsiniz. Aynı işletim sistemi hesabındaki kurulum güncellemeleri kullanıcı verilerini korur.

## Bağlantı sorunu

- Bulunan cihaz yoksa iki cihazdaki sürümü, seçilen görevi ve uygulamaların açık olduğunu kontrol edin. Aynı TTVPN bağlantısı tek başına yeterli olmayabilir. Okul ağı yerel IPv4 yayınlarına ve cihazlar arası bağlantılara izin vermelidir. VarYok, keşif için UDP 48743, şifreli aktarım için TCP 48743 kullanır. Güvenlik duvarını kapatmayın ve internete port açmayın. Kurum kısıtlamasını ağ sorumlusuyla değerlendirin.
- Her iki tarafta kod görülüyor ama aktarım yoksa iki tarafta da onay verildiğini kontrol edin. Çakışma varsa aynı sınıfın başka bir tahtada tanımlı olup olmadığına bakın. Kayıtları veya kullanıcı profilini silmeyin.
- Ek idare raporu ana bilgisayardan okur. Ana bilgisayar kapalıyken rapor almak için önce ana bilgisayarda VarYok'u açın. **Erişimi kaldır** cihazı yetkisiz hale getirir. Önceki kayıtlar ve şubenin kaynak kimliği korunur.
- Yedekler cihaz kimliğini de içerir. Aynı yedeği birden fazla tahtaya çoğaltmayın. Uygulama kullanıcı adı, tahta kimliği, sınıf bilgileri ve bekleyen ders sayısını yetkili idareye iletir. Kayıtlı şifreler ağdan gönderilmez.

## Tek bilgisayarda yerel yoklama

1. VarYok'u okulun belirlediği bilgisayarda açın. İlk açılışta ana idare profilini seçip bir kullanıcı adı ve şifre oluşturun, ardından giriş yapın.
2. **Okul / sınıf kurulumu → Okul / sınıf** bölümünde sınıfları ve şubelerini oluşturun. Her sınıf için eğitim yılını kontrol edin.
3. **Öğrenci ekle** bölümünden öğrencileri tek tek ekleyin veya **e-Okul İçe Aktar** bölümündeki şablonla sınıf listelerini yükleyin.
4. **Yoklama Al** bölümünde sınıfı ve tarihi seçin; yoklama alınacak ders saatlerini tikleyin. Her öğrencinin her ders için durumunu ayrı işaretleyin ve **Seçili derslerin yoklamasını kaydet** düğmesine basın.
5. Masaüstünde **Yoklamalar** klasörünü açıp ay, gün ve sınıfın dosyasını kontrol edin. Kayıt işleminden sonra ekranda hata olup olmadığını da okuyun.

İlk hesap tek başına yeterlidir; bütün sınıfların yoklamasını alabilir. Ek kullanıcı, öğretmen hesabı, veli hesabı ve haftalık ders programı günlük yoklama için zorunlu değildir. Bu kılavuz ilk kurulum, giriş ve uygulama içindeki **Kullanım kılavuzu** bağlantısından internet olmadan açılabilir.

## Başlamadan önce

- Windows 10 veya 11'in 64 bit sürümünü ve kullanacağınız Windows hesabını kontrol edin.
- Uygulamanın internete bağlanması günlük çalışma için gerekli değildir. İlk indirme ve kaynak koddan derleme internet gerektirir.
- Kurulum dosyası uygulamayı bilgisayara kurar; taşınabilir EXE doğrudan açılabilir. Her iki biçim de bu Windows kullanıcısının yerel verilerini kullanır.
- Okulunuzun hangi bilgisayarda çalışacağını ve kayıtların kimler tarafından görülebileceğini önceden belirleyin. İki bilgisayara kurmak verileri otomatik birleştirmez.
- Bu sürüm resmî e-Okul kaydının yerine geçtiği varsayılarak kullanılmamalıdır; mevcut resmî iş akışına ilişkin kararı ilgili kurum verir.

## Şifremi unuttum

Yeni profil oluşturunca gösterilen kişisel kurtarma kodunu güvenli bir yerde saklayın. Giriş ekranında **Şifremi unuttum** seçeneğini açıp kullanıcı adınızı, kurtarma kodunuzu ve yeni şifrenizi yazın. Şifre sıfırlandığında önceki kod geçersiz olur. Yeni kodu kaydedin. Kodu ortak tahtada bırakmayın.

Eski sürümün **TXT klasörünü aç** seçeneği eski giriş dosyalarına erişim sağlar. Geçişten sonra bu dosyalar güncellenmez. Eski şifrenizi değiştirin ve eski dosyaları koruyun. Yeni ağ profillerinde parolalar okunabilir TXT dosyasına yazılmaz.

## Sınıfları ve öğrencileri hazırlama

1. **Okul / sınıf kurulumu → Okul / sınıf** bölümünde sınıf düzeyini ve şubeyi girin. Eğitim öğretim yılı otomatik önerilir; listeden başka bir yıl seçebilir veya gelecek yılları YYYY-YYYY biçiminde yazabilirsiniz. Sınıfı kaydedin.
2. **Öğrenci ekle** bölümünde sınıfı, okul numarasını ve adı soyadı yazın. Kimlik numarası ve veli alanları isteğe bağlıdır. Gerekli kayıtları tamamlayın.
3. Toplu aktarım için **e-Okul İçe Aktar** bölümünden öğrenci listesi veya haftalık ders programını seçin. Excel şablonunu indirip sütun başlıklarına göre doldurun; örnek satırı kaldırın ve doğru sınıfa XLSX veya UTF-8 CSV olarak yükleyin. Bu işlem e-Okul hesabınıza otomatik bağlanmaz.
4. Yeni yıl başladığında o yıla ait sınıfları oluşturup listeleri tekrar içe aktarın. Aynı okul numarasındaki öğrenci yeni sınıfa taşınır; önceki yoklamaları geçmişte kalır. Öğrenci bir üst sınıfa otomatik geçirilmez. Boş bırakılan isteğe bağlı veli ve kimlik alanları mevcut bilgilerle korunur.
5. **Ders saatleri** bölümünden okulun ders başlangıç ve bitiş saatlerini gerekirse düzeltin. İlk hesapla yoklama almak için haftalık ders programı tanımlamak gerekmez. Ayrı öğretmen hesapları kullanılacaksa **Ders programı (isteğe bağlı)** bölümünde öğretmen, sınıf, gün ve ders saatlerini tanımlayın; öğretmen hesabının yoklama erişimi güncel programıyla sınırlandırılır.

## Ek kullanıcılar ve personel: isteğe bağlı

İlk hesapla tüm sınıfların yoklaması alınabilir. Gerçekten ayrı hesap gerektiren durumlarda **Ek kullanıcılar (isteğe bağlı)** bölümünden uygun rolde kullanıcı oluşturabilirsiniz. Yönetici tarafından verilen geçici şifrenin ilk girişte değiştirilmesi istenir. Hesap açılması ve şifre değiştirme işlemleri aynı bilgisayarın yerel veritabanını etkiler; başka bir bilgisayarda otomatik hesap açmaz. Tahta profili dışındaki eski program kısıtlı öğretmen hesabıyla yoklama alınacaksa bu öğretmenin güncel dersi **Okul / sınıf kurulumu → Ders programı (isteğe bağlı)** bölümünde tanımlanmalıdır. Veli veya öğrenci hesabının ilgili kayıtları görmesi için **Okul / sınıf kurulumu → Hesap eşleştirme (isteğe bağlı)** bölümünde doğru öğrenciye bağlanması gerekir.

Eski sürümde oluşturulan TXT aynı Windows kullanıcısının Belgeler/VarYok dizinindedir. Bu klasörün ortak Windows oturumunda aynı oturumu kullanan diğer kişilerce okunabileceğini dikkate alın.

## Yoklama alma ve rapor

1. İlk hesapla giriş yapın. **Yoklama Al** ekranında sınıfı ve tarihi seçin. Sınıf adının yanındaki eğitim öğretim yılının doğru olduğuna bakın.
2. **Yoklaması alınacak ders saatleri** alanında bir veya birden fazla saati tikleyin. Her öğrencinin altında seçilen her ders için ayrı durum düğmeleri açılır. Örneğin ilk üç derse gelmeyen, dördüncü derse gelen öğrenci için ilk üç dersin her birinde **Gelmedi**, dördüncü derste **Geldi** seçin. Bir dersin düğmesi yalnızca o dersi değiştirir.
3. İhtiyaç varsa dersin kendi satırında **Geç** veya **İzinli** durumunu seçin. Yeni bir saat ilk kez kaydedilirken durumu değiştirilmemiş öğrenciler **Geldi** olarak kaydedilir. Seçilmeyen saatler değişmez; öğrencinin bütün gününün durumları satır altında görülebilir. **Seçili saatlerde tümünü geldi işaretle** düğmesi ise seçili bütün saatlerde bütün öğrencileri açıkça **Geldi** yapar.
4. Varsa seçili derslere ait ortak genel ders notunu yazın ve **Seçili derslerin yoklamasını kaydet** düğmesine basın. Öğrenci adı, sağlık bilgisi veya devamsızlık gerekçesi yazmayın. Kaydedilmemiş değişiklikler varken Excel indirmeden veya başka sınıfa geçmeden önce kaydedin.
5. Her başarılı kayıttan sonra seçili saatler temizlenir. Öğrenci daha sonraki derslere geldiyse bu saatleri seçip **Geldi** durumuyla kaydedin. Örneğin 1-3. saatler **Gelmedi**, 4. saat **Geldi** olarak ayrı ayrı korunur. Yoklaması hiç kaydedilmeyen saatler **Kayıt yok** görünür; otomatik olarak geldi sayılmaz.
6. Kaydetmeden sonra ekrandaki sonucu okuyun. Excel güncellenemezse veritabanı kaydı tamamlanmış olabilir; açık Excel dosyasını kapatın ve masaüstü klasörünün izinlerini kontrol edin.
7. Masaüstündeki **Yoklamalar** klasöründen ilgili ayı ve tarih klasörünü açın. Her sınıfın yeni günlük raporu sonraki kayıtlarda güncellenir. Her öğrencinin 1-8. dersleri ayrı sütunlardadır; **Açıklama** sütunu durumları özetler, **Ders Notları** sütununda genel ders notları bulunur. İsimler maskelidir.
8. **Günlük Excel’i indir** düğmesi seçilen sınıf ve tarihin o anki raporunu indirir. Dosya adındaki saat indirme saatidir. Masaüstündeki otomatik raporun adındaki saat ise ilk oluşturulma saatidir. Otomatik rapor yeniden oluşturulabileceğinden Excel'de elle düzenleme yapacaksanız önce ayrı bir kopyasını alın.
9. **Ders & Yoklama Matrisi** bölümünden de sınıfın geçmiş tarihli kayıtlarını görebilir ve aynı günlük Excel raporunu indirebilirsiniz. Ayrı öğretmen hesabı kullanılıyorsa önceki tek derslik ekran ve güncel ders programı kısıtlaması geçerlidir.

Eylül-Temmuz klasörleri oluşturulur. Ağustos ayı için kayıt yapılırsa ayrıca Ağustos klasörü oluşturulur. Önceki sürümden kalan raporlar silinmez; yeni günlük dosya adıyla çakışma varsa sıra numarası eklenir. Yeni sürümdeki aynı sınıf ve gün raporu sonraki kayıtlarda güncellenir.

Örnek dosya yolu: `Masaüstü/Yoklamalar/03-Kasım/04.11.2026/6-A_04.11.2026_09-15.xlsx`. Dosyadaki adlar maskeli olsa da öğrenci numarasıyla kişi belirlenebileceğinden dosya kişisel veri içerir. Raporları yalnızca görevi gereği erişmesi gereken kişilerle paylaşın.

## Acil durum ve sesli alarm

1. Bilgisayar açıkken hoparlörün bağlı, Windows ses çıkışının doğru ve ses düzeyinin duyulabilir olduğundan emin olun.
2. İlk hesapla sağ üstteki **Acil Durum** düğmesine basın. Yangın, deprem, tahliye, güvenlik veya sağlık türlerinden uygun olanı seçin.
3. İsterseniz **Seçili sesi dene** düğmesine basın. Kısa bir örnek çalar; bu işlem alarm kaydı başlatmaz. Sesler uygulama tarafından üretilir, internet ve dışarıdan ses dosyası indirmek gerekmez.
4. Mesajı kurumun ilgili acil durum planına göre kontrol edin. **Alarmı onayla ve başlat** düğmesine bastığınızda kayıt oluşturulur; açık uygulamada uyarı görünür ve bilgisayarın ses çıkışından seçilen alarm tekrarlanır.
5. Yetkili kişi tehlikenin sona erdiğini değerlendirdiğinde **Alarmı Kapat / Normale Dön** düğmesine basar. Uyarı kapanır ve ses durur.

Ses başlamazsa alarm şeridindeki **Sesi etkinleştir** düğmesine basın; Windows ses düzeyini, seçili ses aygıtını ve hoparlör bağlantısını kontrol edin. Bu özellik yalnızca bu bilgisayarın mevcut ses çıkışını kullanır; tüm okula duyulması bağlı ses sistemine ve ses düzeyine bağlıdır. Bilgisayar veya uygulama kapalıyken ses çalmaz. Yeniden girişte etkin bir alarm görünürse sesi ayrıca etkinleştirmek gerekebilir.

VarYok SMS, telefon araması, push veya haricî sirene otomatik komut göndermez; resmî yangın, tahliye, deprem uyarı ve acil çağrı sistemlerinin yerine geçmez. Hangi durumda nasıl hareket edileceğini kurumun yürürlükteki planı ve yetkilileri belirler.

## Diğer ekranlar

- **Ödev Paneli** ve **Duyurular** uygulamanın yerel kayıtlarıdır. Diğer bilgisayarlara kendiliğinden gönderilmezler.
- **Bildirimler** uygulama içi kayıtları gösterir. Bu sürümde e-posta ve push gönderimi kapalıdır.
- **Acil Durum** uyarısı ve sesi uygulamanın açık olduğu bilgisayardadır; SMS, telefon araması, haricî siren veya dış bildirim göndermez.
- **KVKK Öğrenci & Veli Paneli** maskeli bilgileri gösterir. Yetkili tam bilgiyi görüntülemeye çalıştığında şifre ve gerekçe istenen işlemler günlüğe kaydedilir. Windows dosya sistemi üzerinden yapılan her erişimin uygulama tarafından kaydedildiği varsayılmamalıdır.
- **Hesabım** üzerinden şifre değiştirilir. Yeni ağ profillerinde eski TXT dosyaları güncellenmez.

## Yedek ve geri yükleme

İdareci olarak **Okul / sınıf kurulumu → Sistem / yedek → Yedek oluştur** seçeneğini kullanın. Yedek, Belgeler/VarYok Yedekleri altında tarihli bir klasöre yazılır. Veritabanı ve şifreleme anahtarı birlikte bulunmalıdır. Yedek kişisel veri içerir; güvenli ve erişimi kısıtlı bir yerde saklayın. TXT şifre dosyaları ve masaüstü Excel raporları bu yedeğe dahil edilmez; gerekiyorsa bunları ayrıca koruyun.

Geri yükleme öncesi uygulamayı kapatın. Mevcut `%APPDATA%/VarYok/okul-verileri` klasörünü silmeden başka bir güvenli yere kopyalayın. Sonra aynı yedeğe ait `eyoklama.db`, `encryption-key.json` ve varsa diğer dosyaları bu klasöre taşıyın. Şifreleme anahtarı başka bir yedekten olmamalıdır. Bu işlem Windows üzerinde ayrıca pilot test gerektirir.

Önceki adı Dersteyim olan bir kurulumdan geçişte kayıtlar `%APPDATA%/Dersteyim/okul-verileri` içinde kalabilir. Yeni VarYok veri klasörü henüz yoksa uygulama önceki klasörü kullanır; şifre dosyaları da eski Belgeler/Dersteyim klasöründe kalabilir. İki klasör de varsa uygulama kayıtları kendiliğinden birleştirmez. Dosyaları silmeden önce ikisini ayrı ayrı yedekleyip yetkili teknik destekle durumu değerlendirin.

## Kişisel verilerle çalışma

Öğrenci listesi, sınıf numarası, yoklama, rapor ve yedekler korunması gereken kişisel veriler içerebilir. İhtiyacınız olmayan T.C. kimlik numarası, veli iletişimi ve benzeri isteğe bağlı alanları doldurmayın. Ders notuna veya diğer serbest alanlara sağlık bilgisi ve devamsızlık gerekçesi yazmayın. Maskeleme veya çevrimdışı çalışma tek başına anonimlik sağlamaz.

Okul, öğrencileri ve velileri kendi işlemine uygun aydınlatma metniyle bilgilendirmekten ve bu yükümlülüğü yerine getirdiğini gösterebilmekten sorumlu veri sorumlusunu belirlemelidir. Program deposundaki taslak metinler her okul için doğrulanmadan aynen kullanılmamalıdır. Masaüstü veya Belgeler klasörü bir bulut hizmetiyle eşitleniyorsa bu hizmetin ayrıca değerlendirilmesi gerekir.

## Sorun giderme

- **Uygulama açılmıyor:** Windows 10/11 x64 kullandığınızı ve indirdiğiniz paketin tamamlandığını kontrol edin. Hata sürerse `%APPDATA%/VarYok/okul-verileri/dersteyim.log` dosyasını inceleyin. Günlükleri paylaşmadan önce içinde kişisel veri olup olmadığını kontrol edin.
- **Yanlış kullanıcı adı veya şifre:** Kişisel kurtarma kodunuzu kullanın. Çok sayıda hatalı denemeden sonra 15 dakika beklemeniz gerekebilir.
- **Sınıf görünmüyor:** İdareci olarak sınıf ve öğrenci kayıtlarını; öğretmen olarak ders programını, dersi ve okulun ders saatlerini kontrol edin.
- **Excel oluşmadı:** Masaüstü konumunun erişilebilir ve yazılabilir olduğundan emin olun; dosya açıksa kapatıp yoklamayı kontrol ederek tekrar deneyin. Hata mesajında veritabanı kaydının durumu ayrıca belirtilir.
- **Pencereyi kapatırken uyarı çıkıyor:** Kaydedilmemiş yoklamayı korumak için **Düzenlemeye dön** seçeneğiyle geri dönüp kaydedin. Değişiklikleri gözden çıkarıyorsanız **Kaydetmeden çık** seçeneğiyle pencereyi kapatın.
- **Başka bilgisayarda hesap veya kayıt yok:** Bu sürümde her kurulum bağımsızdır. Ağ üzerinden otomatik paylaşım veya eşitleme yapılmaz.
- **Acil durum sesi duyulmuyor:** Önce ekrandaki **Sesi etkinleştir** düğmesini, ardından Windows'un doğru hoparlöre ses gönderdiğini ve uygulama/cihaz sesinin kısık olmadığını kontrol edin. Alarm ekranındaki **Seçili sesi dene** düğmesi kayıt oluşturmadan deneme yapar; etkin alarm sırasında deneme düğmesi kullanılamaz.
- **E-posta/push gitmiyor:** Bu sürümde bilerek kapalıdır. İnternet açmak veya süre beklemek bunları etkinleştirmez.
- **Kaldırma:** Kurulum sürümünün kaldırılması programı kaldıracak, kullanıcı verilerini koruyacak biçimde yapılandırılmıştır. Bu davranış henüz gerçek Windows cihazında doğrulanmamıştır; kaldırmadan önce bağımsız bir yedek alın.
