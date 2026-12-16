> Bu belge yalnızca eski 1.3.3 pilotuna aittir. Otomatik ağ için [1.4 kılavuzunu](OKUL_KULLANIM.md) kullanın.

# VarYok · ETAP 23 / okul ağı deneme kılavuzu

Bu bir geliştirme dalı pilotudur. Debian amd64 üzerinde paket ve sentetik test, ETAP tahtasında veya okulun FATİH/TTVPN ağında kabul testi yerine geçmez. Bu rapor resmî sınıf/ders defterinin yerine geçen bir belge değildir. Gerçek veriyle kullanmadan önce kurumun yetkilendirme, saklama, yedekleme ve veri güvenliği değerlendirmesi gerekir.

## Kurulum

- Aynı VarYok uygulaması hem tahta hem idare için kullanılır. Yapılandırma yoksa mevcut çevrimdışı çalışma değişmez. ETAP 23 amd64 deneme .deb dosyasını yetkili kullanıcı kurar. Windows idare tarafı aynı dalın Windows paketiyle sınanmalıdır; eski EXE okul ağı özelliği içermez.
- İlk açılışta her bilgisayarda yerel okul kurulumunu yapın; sonra uygulamayı kapatın. Her tahtaya yalnız o tahtanın sınıflarının listesi ve ders programı yüklenir. Öğretmenler Yönetim → Kullanıcılar bölümünde ayrı yerel öğretmen hesaplarıyla oluşturulur; ortak öğretmen hesabı kullanılmaz. Bu denemede hesaplar cihazlar arasında eşitlenmez. Ayrı öğretmen hesabı, ETAP işletim sistemi hesabından bağımsızdır.
- `okul-agi.json` dosyası, diğer yerel veriler gibi VarYok profilindeki `okul-verileri` klasörüne konur (aynı yerde `eyoklama.db` bulunur). Windows eski kurulumunda Dersteyim profilinin mevcut dizini kullanılabilir. Dizin, işletim sistemi izinleriyle yetkisiz kullanıcılara kapalı olmalıdır. Kurum yönetilen bir tahta hesabı kullanıyorsa yerel uygulama hesabı tek başına işletim sistemi dosya izinlerinin yerini almaz.
- Sadece yetkili okul içi **özel IPv4** adresi kullanılır. İdare tarafında HTTPS portunun yalnız yetkili tahta adreslerinden erişimini bilişim sorumlusu düzenler. Alıcı adresi yönlendirilir veya herkese açılmaz. Aynı TTVPN’de olmak cihaz erişimini kanıtlamaz; bir tahta ve idare arasında kontrollü pilot gerekir. İdare arayüzü ağda paylaşılmaz; yalnız yerelde açılır.

## Güvenli eşleştirme

İdare sunucusu için bilişim sorumlusu, sabit özel IPv4 adresi sertifikanın IP SAN alanında yer alan TLS sertifikasını ve özel anahtarı sağlar. İdareye `server-cert.pem` (gerekirse ara sertifikaları içeren zincir) ile `server-key.pem`, tahtalara yalnız güvenilen kurum CA dosyası `school-ca.pem` verilir; özel anahtar tahtalara verilmez. Her tahta için rastgele ayrı 32 bayt anahtar üretin. Tahta ayarındaki `token` değeri 64 küçük harfli hex, idaredeki `tokenSha256` bu **hex metninin** SHA-256 özetidir, baytların değil. Node ile güvenli anahtar üretimi: `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Gerçek anahtarı yazışmada, raporda veya depoda paylaşmayın. Örnek yer tutucular geçerli anahtar değildir.

**İdare:**
```json
{"mode":"receiver","bind":"192.168.10.20","port":8743,"cert":"server-cert.pem","key":"server-key.pem","devices":[{"id":"tahta-6a","tokenSha256":"<64 KARAKTER ÖZET>","classes":["2026-2027:6-A"]}]}
```

**6-A tahtası:**
```json
{"mode":"board","receiver":"https://192.168.10.20:8743","deviceId":"tahta-6a","token":"<64 KARAKTER ANAHTAR>","classes":["2026-2027:6-A"],"ca":"school-ca.pem"}
```

Yapılandırmanın geçerli olması için yerel okul kurulumu tamamlanmalıdır. Bir sınıf, eğitim yılı içinde yalnız bir kayıt kaynağına atanır. Sınıf anahtarı `eğitim yılı:sınıf kodu` biçimindedir, okul numaraları sayısal olmalıdır. Eşleştirilmeyen sınıfın kaydı yerel kalır. Tahta değişimi/eski yedek geri yükleme sırasında idare eşleştirmesini ve bekleyen kayıtları elle inceleyin; yeni kaynağı yetkilendirmek veya eski revizyonu silmek otomatik yapılmaz. Kimlik, adres veya sertifika değiştiğinde yeniden başlatın.

## Doğrulama ve kayıtlar

1. İdare kapalıyken örnek sınıfta örnek öğrenciye iki farklı ders saati için ayrı durumlar verin. “Aktarım bekliyor” görünür; tahta kapatılıp açılsa da kuyruk kalır.
2. İdareyi açın. Tahta, güvenli bağlantı sağlandığında bekleyen güncel ders kayıtlarını tekrar dener. Aynı aktarım tekrarlanırsa çoğaltılmaz; daha eski veya çakışan bir düzeltme idaredeki kaydı ezmez. “Liste, eşleştirme veya çakışma” uyarısı varsa ilgili sınıf/numara/tahta eşlemesini kontrol edin.
3. İdare hesabıyla Yoklama → Okul ağı → Gelen yoklamalar’da tarihi seçin. Excel tek dosyada ulaşan sınıfları ve 1–8. ders sütunlarını içerir. Kayıt gelmeyen ders “Kayıt yok” görünür; bu devamsızlık değildir. Henüz hiç ulaşmayan sınıf listelenmez. Gün sonunda beklenen sınıf ve saatlerle karşılaştırın.
4. Yalnız sınıf, tarih, ders saati, okul numarası ve durum aktarılır; ad, T.C. kimlik numarası, veli iletişimi, öğretmen parolası ve ders notu aktarılmaz. Yine de okul numarası ve yoklama durumu kişisel veridir. Bekleyen ve alınan kayıt içeriği mevcut yerel veritabanı anahtarıyla şifrelenir. Excel dosyası ve TLS ayarları ayrıca korunmalıdır. DB/anahtar yedeği ile yapılandırma/sertifika yedeklerini kurum politikasına göre ayrı koruyun.
5. Pilot geri alınacaksa önce cihazlarda aktarılmamış kayıtları kontrol edin ve yerel yedek alın; uygulama kapalıyken ağ ayarını kaldırıp yeniden başlatın. Yerel yoklama silinmez.

Derleme: ETAP için `Pardus ETAP 23 deneme paketi` GitHub Actions işi geliştirme dalını kullanır. Durum denetimi: `npm run verify`. Paket içi Node, SQLite, yerel açılış ve kapanış: `node scripts/linux-package-smoke.cjs <paket.deb>`. Sentetik ağ denemesi: `node --test tests/school-lan.test.js` (önce istemciyi derleyin; OpenSSL gerekir).

### GNOME ve Wayland

Linux penceresi yerel servis açıldıktan sonra görünür; Wayland’da pencereyi görünür yapmayı ilk çizim olayına bağlamaz. Ayrı GNOME paketi yoktur. Aynı amd64 DEB X11 ve Wayland oturumları için denenir. `1.3.3-2` Debian paket revizyonu önceki `1.3.3` paketinin üzerine kurulabilir; uygulama profili değişmez. Sorun yaşayan bir masaüstünde yetkili kullanıcı normal GNOME X11 oturumunu pilot için seçebilir. Parola, okul ağı yapılandırması ve okul verisi test çıktılarıyla paylaşılmaz.
