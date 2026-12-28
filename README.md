# BRAVIC
**Söz sende. Meydan açık.**

BRAVIC, rumuzlu kullanıcı profilleri, topluluklar ve başlık/entry tartışmaları etrafında tasarlanan mobil öncelikli bir topluluk platformudur.

## Bu pakette
- `index.html` — ana sayfa yapısı
- `styles.css` — responsive koyu tema ve mobil tasarım
- `app.js` — arama, sıralama, demo modal'ları ve misafir ön izleme sayacı
- `favicon.svg` — BRAVIC simgesi
- `.nojekyll` — GitHub Pages için

## Önemli: Bu bir frontend prototipidir
Bu sürüm gerçek üyelik, kalıcı kullanıcı verisi, gerçek oy/yorum, özel mesaj veya sunucu tarafı kota içermez. Ekrandaki başlıklar örnek içeriktir. Demo misafir sayacı yalnızca tarayıcı oturumu içindir ve güvenlik kontrolü olarak kullanılamaz.

## Misafir erişimi — ürün kuralı
- Misafirler toplam en fazla 5 entry okuyabilir.
- 6. entry isteğinde üyelik/giriş ekranı gösterilir.
- Misafirler yazamaz, yorum yapamaz, oy kullanamaz, başlık/topluluk oluşturamaz.
- Gerçek üründe bu sınır backend üzerinde uygulanmalıdır; localStorage/sessionStorage/IP tek başına güvenilir kota değildir.

## Üretim mimarisi
- Frontend: React + TypeScript (prototipten sonraki aşama)
- Backend: Supabase Auth + PostgreSQL
- Yetkilendirme: Row Level Security (RLS)
- Misafir kotası: sunucu tarafı sayaç ve abuse/rate-limit kontrolleri
- Moderasyon: şikâyet, engelleme, denetim kaydı ve yönetim paneli
- Anonim paylaşım: diğer üyelere karşı anonim görünüm; mutlak anonimlik garantisi değildir.

## GitHub Pages'e yükleme
1. ZIP'i iPhone'da Dosyalar uygulamasında açarak çıkar.
2. `https://github.com/benyusufbelek/Bravic` adresini aç.
3. `Add file` → `Upload files` seç.
4. Paketteki dosyaları (README dahil) depo ana dizinine sürükleyip bırak/seç.
5. `Commit changes` ile `main` dalına kaydet.
6. Depoda `Settings` → `Pages` → `Build and deployment` alanında `Deploy from a branch` seç.
7. Branch `main`, folder `/(root)` seçip `Save` de.
8. GitHub Pages adresi ve dağıtım durumu `Settings` → `Pages` ekranında görünür. Yayın tamamlanmadan site çalışıyor varsayılmamalıdır.

## Sonraki geliştirme sırası
1. Supabase projesi ve güvenli yapılandırma
2. Üyelik, rumuz ve profil
3. Topluluk/başlık/entry veri modeli
4. Oy, yanıt, kaydetme ve arama
5. Sunucu tarafı 5 entry misafir kotası
6. Raporlama, engelleme ve moderasyon
7. Gizlilik, kullanım koşulları, yedekleme ve güvenlik testleri
