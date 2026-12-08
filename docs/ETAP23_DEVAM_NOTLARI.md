# VarYok ETAP 23 ve okul içi ağ: çalışma notları

Durum: **Geliştirme henüz başlamadı; bu dal çalışır bir ETAP veya ağ sürümü değildir.** Bu dosya, çalışmaya daha sonra devam edilebilmesi için araştırma ve kullanıcı kararlarını kaydeder. `main` dalındaki mevcut Windows sürümünü değiştirmez.

## Kullanıcının istediği sonuç

- Öğretmenler Pardus ETAP 23 yüklü etkileşimli tahtaya VarYok'u kurup her ders saati için yoklama alır. Her öğretmenin ayrı hesabı vardır.
- Sınıf ve öğrenci listeleri her tahtaya ayrı yüklenir. Okul idaresinin bilgisayarı Windows veya Pardus olabilir.
- Okul içi FATİH ağı üzerinden sınıfların yoklamaları idare bilgisayarında birleştirilir; gün sonunda bütün sınıflar ve ders saatleri birlikte incelenir ve dışa aktarılır.
- Bağlantı kesildiğinde veya idare bilgisayarı kapalıyken kayıtların kaybolmaması ve bağlantı sağlandığında aktarılması gerekir. Mevcut yerel kayıtlar, saatlerin bağımsızlığı ve Windows kullanımı korunmalıdır.
- İhtiyaca göre tek uygulamada iki rol veya iki ayrı uygulama tercih edilebilir. Ücretli API kullanılmaz. Tamamlanan, doğrulanan paketler GitHub'da yayımlanacaktır.

## Araştırmada belirlenen sınırlar

- Kullanıcı, tahtaların idare bilgisayarına FATİH/TTVPN üzerinden doğrudan erişimini henüz doğrulamadı. Ortak VPN ağı, cihazlar arasında erişimin açık olduğunu göstermez. Her okulda gerçek ağ, güvenlik duvarı ve kurum izinleri ayrıca sınanmalıdır.
- ETAP 23 için .deb paketi ve amd64 mimarisi hedeflenmelidir; farklı donanım ve kurum yapılandırmaları gerçek cihazda ayrıca sınanmalıdır. Pardus resmî belgeleri: https://indir.pardus.org.tr/ETAP/ETAP23/ ve https://www.etap.org.tr/Bilgi-Bankasi/SIK%C3%87A-SORULANLAR/Pardus-a-bir-uygulama-nasil-kurulur/
- İdare bilgisayarındaki alıcı, açık olduğu süre içinde yerel ağ hizmeti sunar; TTVPN tek başına uygulama veritabanı veya yoklama sunucusu değildir.
- Yoklama raporunun tek başına resmî sınıf/ders defterinin yerine geçtiği varsayılmamalıdır. Ders, etkinlik ve imza gibi yükümlülükler ilgili okul türüne ve kurumun değerlendirmesine bağlıdır: https://aile.gov.tr/eyhgm/mevzuat/ulusal-mevzuat/yonetmelikler/milli-egitim-bakanligi-ortaogretim-kurumlari-yonetmeligi/
- Ağdan aktarılacak öğrenci verileri için cihaz eşleştirmesi, yetki sınırları, şifreli aktarım, kayıt bütünlüğü, kuyruk, yinelenen istekler, çakışma yönetimi ve güvenli yedekleme tasarlanmalı ve test edilmelidir. Gerçek öğrenci verisi test veya GitHub'a yüklenmemelidir.

## Kod durumu ve devam

- Temel alınan `main` commit'i: `473fd3d46094ea84e8e4619d568a685eacbd0890`.
- Mevcut uygulama Electron, Node 24, SQLite ve React kullanır; masaüstü kabuğu şu anda `bin/node.exe` varsayar ve sunucu yalnızca `127.0.0.1` dinler. Windows paketleme `desktop/package.json` ve `.github/workflows/windows.yml` içindedir.
- `tests/desktop-launch.test.js` içindeki yeni `Windows ve Pardus paketleri kendi çalışma ortamını kullanır` testi bilinçli olarak önce yazılmıştır ve `bundledNodePath` henüz uygulanmadığı için **başarısızdır**. Üretim kodu değiştirilmedi.
- Başlangıçtaki `npm test`, arayüz henüz derlenmediği için mevcut HTML ve masaüstü açılış testlerinde 503/başlatma hatası verdi. Temiz doğrulama için önce `npm run build`, ardından `npm test` veya `npm run verify` çalıştırılmalıdır; bu sonuç ETAP desteğinin tamamlandığı anlamına gelmez.
- Önce Linux/Pardus paketleme ve platforma uygun Node yolu, ardından kişisel öğretmen hesabı ve tahtada sınıf listesi, eşleştirilmiş güvenli ağ aktarımı, idarede toplu rapor ve çevrimdışı kuyruk uçtan uca uygulanmalıdır. Öğretmenin farklı tahtalarda kullanacağı ayrı hesapların oluşturulması ve güvenli yönetimi tasarımın parçası olmalıdır.
- Ayrı sentetik test veritabanları ve iki süreç üzerinden ağ bağlantısı, kopma/yeniden gönderme, yinelenen iletim, çakışmalar, kimlik doğrulama, geçmiş derslerin korunması ve çok sınıflı Excel testi yapılmalıdır. Gerçek ETAP/FATİH cihazında test edilmemiş sonuçlar açıkça belirtilmelidir.

## 8 Aralık 2026 · bulut geliştirme güncellemesi

Yukarıdaki “geliştirme henüz başlamadı” satırı ilk devri anlatır. Bu dal için ETAP 23 amd64 hedefli Electron .deb, okul içi alıcı, tahta kuyruğu ve idarede toplu rapor kodu eklendi. Windows yolunun korunması otomatik testte kontrol edildi; yeni Windows EXE ve gerçek tahta/FATİH kabulü, ayrıca doğrulanmadıkça hazır sayılmamalıdır. Kurulum ve sentetik pilot: [ETAP23_PILOT.md](ETAP23_PILOT.md).
