# BRAVIC

**Söz sende. Meydan açık.**

Bu paket BRAVIC'in mobil öncelikli arayüz prototipidir. GitHub Pages üzerinde yayınlanabilir.

## Paket içeriği
- `index.html` — ana arayüz ve giriş/kayıt modalı
- `styles.css` — responsive koyu tema ve bileşen stilleri
- `app.js` — Supabase Auth bağlantısı, arama, sıralama ve arayüz davranışları
- `favicon.svg` — site simgesi
- `.nojekyll` — GitHub Pages yapılandırması

## Supabase bağlantısı
Bu sürüm, BRAVIC Supabase projesine tarayıcıdan Supabase JS v2 ile bağlanır. E-posta/şifre ile kayıt ve giriş akışı gerçek Supabase Auth kullanır. Kayıtta rumuz `user_metadata` içine yazılır; veritabanındaki profil oluşturma tetikleyicisi bu bilgiyi kullanır.

Tarayıcıya yalnızca Supabase **publishable key** eklenmiştir. `service_role` veya secret key kesinlikle frontend'e konulmamalıdır.

Supabase Dashboard'da Authentication → Providers → Email ayarının etkin olması gerekir. E-posta doğrulaması açıksa kayıt sonrası gelen bağlantı açılmalıdır.

## GitHub Pages'e yükleme
1. GitHub deposunda `main` dalının kök dizinine bu paketteki altı dosyanın tamamını yükle.
2. `index.html` mutlaka depo kökünde olmalı.
3. Commit changes yap.
4. Settings → Pages → Build and deployment bölümünde `Deploy from a branch`, branch `main`, folder `/(root)` seçip kaydet.
5. GitHub Pages dağıtımı tamamlandığında adres: `https://benyusufbelek.github.io/Bravic/`

## Bu sürümde çalışanlar
- Gerçek Supabase e-posta/şifre kayıt ve giriş akışı
- Kayıt sırasında rumuzun profile metadata olarak aktarılması
- Oturumun geri yüklenmesi ve çıkış
- Başlık arama ve popüler/yeni sıralaması
- Mobil uyumlu arayüz ve erişilebilir modal davranışları

## Henüz tamamlanmayanlar
- Akıştaki başlıklar şu an örnek arayüz verileridir; gerçek veritabanı kayıtları değildir.
- Gerçek başlık/entry listeleme ve entry detay ekranı henüz bağlanmadı.
- Misafirlerin 5 farklı entry okuma sınırı veritabanında ve `guest-entry-read` Edge Function tarafında hazırlandı; bu statik örnek akışta gerçek entry UUID'leri olmadığı için frontend uçtan uca bağlantısı henüz yapılmadı. Demo sayacıyla gerçek kota varmış gibi davranılmaz.
- Topluluk oluşturma, entry yazma/yanıtlama, oy, raporlama, engelleme ve moderasyon ekranları sonraki geliştirme aşamasındadır.

## Güvenlik notu
Gerçek 5 entry sınırı tarayıcı depolamasına değil, Supabase tarafındaki `read_guest_entry` RPC ve `guest-entry-read` Edge Function'a dayanmalıdır. RLS politikaları korunmalı; secret/service-role anahtarı hiçbir zaman istemciye aktarılmamalıdır.
