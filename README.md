# VarYok

<img src="assets/varyok-logo.png" alt="VarYok logosu" width="360">

VarYok 1.4, Pardus ETAP 23 sınıf tahtaları ile Windows veya Pardus idare bilgisayarlarını okulun yerel ağı üzerinden bağlayan açık kaynaklı masaüstü pilotudur. [Güncel kurulum, hesaplar ve gün sonu raporu](docs/OKUL_KULLANIM.md).

Paketler için [GitHub sürümlerinde](https://github.com/sendagburak/varyok/releases) **1.4.0 okul ağı pilotunu** seçin. Önceki 1.3.3 paketleri otomatik keşif içermez.

Projenin önceki adı Dersteyim'di. Önceki masaüstü sürümünün veri klasörü bulunursa, yeni klasör henüz yokken mevcut kayıtlar olduğu yerde açılır; eski dosyalar silinmez. Giriş bilgileri de önceki klasörde kalmış olabilir. Her iki veri klasörü de varsa otomatik birleştirme yapılmaz; işlemden önce her iki klasörün güvenli yedeğini alın.

## Kullanım biçimi

- İlk açılışta kullanıcı kendi kullanıcı adını ve şifresini oluşturur. Okul talep formu, yetki dosyası ve ayrı yönetim aracı kullanılmaz.
- Tek bilgisayardaki ilk hesap bütün sınıfların yoklamasını alabilir; ek kullanıcılar ve öğretmenlere ait haftalık ders programı isteğe bağlıdır.
- Uygulama kendi penceresinde açılacak şekilde hazırlanmıştır; Chrome sekmesi açılması amaçlanmaz. Arayüz servisi bu bilgisayara özeldir. Ayrı okul ağı hizmeti onaylı cihazlarla haberleşir.
- Eğitim öğretim yılı otomatik önerilir; gelecek yıllar seçilebilir veya yazılabilir. Önceki yılların yoklamaları korunur. Öğrenci aktarımı otomatik değildir.
- Her bilgisayar kendi veritabanını tutar. Onaylı tahtalar dersleri ana idarenin arşivine aktarır. En fazla iki ek idare buradan rapor alır.
- E-posta ve push kodları korunur, okul modunda kapalıdır. İnternet, ücretli API, host ve domain günlük çalışma için gerekli değildir.
- e-Okul ile otomatik entegrasyon yoktur. Sınıf listesi ve ders programı XLSX veya CSV dosyasından aktarılır.
- Kullanım kılavuzu ilk kurulum, giriş ve uygulama içinden çevrimdışı açılır. Acil durum onayında seçilen türün sesli uyarısı bilgisayarın hoparlöründe çalar; sesler uygulamada üretilir, haricî servis veya ses kaydı kullanılmaz. Bu özellik kurumun acil durum sistemlerinin yerine geçmez.

## Giriş bilgileri ve gizlilik

Yeni ağ profilleri parola özeti ve tek kullanımlık kurtarma kodu kullanır. Önceki sürümlerdeki okunabilir TXT dosyaları silinmez. Kurulumdan sonra eski parolaları değiştirip bu dosyaları güvenli şekilde koruyun. Yedek, parola, kurtarma kodu ve öğrenci verilerini depoya göndermeyin.

Bu uygulamanın kullanılması tek başına KVKK'ya uygunluk garantisi veya resmî uygunluk belgesi sağlamaz. Kullanıcı ve kurum gerekli idari ve teknik tedbirleri ayrıca değerlendirmelidir.

Veri envanteri, kuruma uyarlanacak aydınlatma taslağı ve bilinen riskler için [KVKK ve hukuk çalışma belgelerine](docs/kvkk/HUKUKI_DEGERLENDIRME.md) bakın. Gerçek verilerle kullanımdan önce özellikle düz metin şifre riski, kurumsal yetki ve veri sorumlusu değerlendirilmelidir.

## Yoklama dosyaları

Her kayıttan sonra Masaüstü/Yoklamalar altında ay ve gün klasörü oluşturulur. Örnek: `Yoklamalar/03-Kasım/04.11.2026/6-A_04.11.2026_09-15.xlsx`. Sınıfın günlük Excel dosyasında her öğrenci bir satırda, 1-8. derslerin durumları ayrı sütunlardadır; kayıt alınmayan saatler **Kayıt yok** olarak gösterilir. Açıklama sütunu durumları özetler, genel ders notları ayrıca bulunur ve öğrenci adı maskelidir. Yeni kayıtlar aynı günlük dosyayı günceller; dosya adındaki saat ilk oluşturulma saatidir. Önceki sürümden kalan eski dosyalar silinmez. Rapor oluşturulamazsa yoklama veritabanında kalır ve ekranda hata belirtilir.

## Geliştiriciler için

Derleme için Windows 10/11 x64, Node.js 24.x ve internet üzerinden ücretsiz bağımlılıkların edinilmesi gerekir. Windows 7/8 ve 32 bit için destek sağlanmamıştır. Yalnız uygulamanın günlük kullanımı çevrimdışıdır.

```powershell
npm ci
npm --prefix client ci
npm run build
npm test
New-Item -ItemType Directory -Force bin | Out-Null
Copy-Item (Get-Command node.exe).Source bin/node.exe
npm install --prefix desktop --no-audit --no-fund
npm --prefix desktop run dist
```

GitHub Actions iş akışı Windows üzerinde kurulum ve taşınabilir EXE üretir ve örnek verilerle temel çalışmayı sınar. Her değişiklikte ilgili işin sonucunu kontrol edin. Üretilmiş dosyalar, okul cihazlarında ve gerekli güvenlik ve kurum incelemelerinden sonra dağıtıma hazırlanmalıdır.

Bağımlılıkların bilinen açıklıkları için ayrı bir `npm audit` iş akışı vardır; son bulgular ve sınırları [güvenlik durumunda](docs/GUVENLIK_DURUMU.md) açıklanır. Bu denetim uygulama kodu ve işletim sisteminin tamamına yönelik bağımsız güvenlik taramasının yerine geçmez; her işin sonucu ve ilgili commit kontrol edilmelidir.

Ayrıntılar: [Okul kullanım kılavuzu](docs/OKUL_KULLANIM.md) ve [geliştirme ve dağıtım notları](docs/GELISTIRICI_KILAVUZU.md).

## Lisans

Kaynak kodu için MIT lisansı öngörülmektedir; [LICENSE](LICENSE) ve [NOTICE](NOTICE) dosyalarına bakın. Kurum adı ve logosuyla yapılacak resmî yayım öncesinde hak sahipliği ve kurum içi izinler ilgili kurum tarafından doğrulanmalıdır. Üçüncü taraf bileşenler kendi lisanslarına tabidir.
