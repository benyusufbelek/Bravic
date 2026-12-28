# BRAVIC

**Söz sende. Meydan açık.**

BRAVIC, Supabase destekli topluluk ve tartışma platformudur. Bu paket GitHub Pages üzerinde yayınlanan mobil öncelikli arayüzü içerir.

## Supabase bağlantısı
- Proje: `xtgnirltspccqyqylfco` (Frankfurt)
- Tarayıcı tarafında yalnızca publishable key kullanılır.
- E-posta/şifre kayıt ve giriş Supabase Auth üzerinden çalışır.
- Topluluk/başlık akışı `get_public_topic_feed()` RPC'sinden yüklenir.
- Üye entry'leri RLS korumasıyla doğrudan okur.
- Misafir entry okumaları `guest-entry-read` Edge Function üzerinden sunucu tarafında sayılır; aynı misafir en fazla 5 farklı entry okuyabilir.
- Misafir kotası `sessionStorage` veya `localStorage` sayacına dayanmaz.

## Supabase Dashboard'da gerekli ayarlar
1. Authentication → Providers → Email etkin olmalı.
2. Authentication → Providers → Anonymous Sign-Ins etkin olmalı (misafir okuma için).
3. Authentication → URL Configuration → Site URL ve Redirect URLs listesine `https://benyusufbelek.github.io/Bravic/` eklenmeli.
4. E-posta doğrulaması açıksa kayıt sonrası e-postadaki bağlantı açılmalıdır.

## GitHub Pages
`index.html`, `styles.css`, `app.js`, `README.md`, `favicon.svg` ve `.nojekyll` dosyalarını `main` dalının kök dizinine yükleyin. Pages kaynağı `main` / `/(root)` olmalıdır.

## Bu sürümde
- Gerçek e-posta/şifre üyelik ve giriş
- Rumuzun profil metadata'sına aktarılması ve profil trigger'ı
- Supabase'den canlı topluluk/başlık akışı
- Üyeler için başlıktaki entry'lerin listelenmesi
- Misafir için Edge Function üzerinden ilk entry'yi açma ve sunucu tarafı 5 farklı entry kotası
- Arama ve popüler/yeni sıralaması
- Mobil uyumlu arayüz

## Sınırlamalar / sonraki geliştirme
- İlk beş topluluk, başlık ve entry BRAVIC'in başlangıç örnek içerikleridir.
- Yeni başlık açma, entry yazma/yanıtlama, oy, şikâyet, engelleme ve moderasyon arayüzleri henüz eklenmedi.
- Misafir kotası için Anonymous Sign-Ins sağlayıcısı Supabase panelinde etkinleştirilmelidir.
- Bu sürüm temel canlı akış ve okuma entegrasyonudur; tam üretim sürümü değildir.

## Güvenlik
`service_role` veya secret key hiçbir zaman frontend'e konulmamalıdır. Public feed RPC yalnızca topluluk/başlık metaverisi ve entry kimliği/sayısını döndürür; entry gövdesi kota kontrolünden önce misafire verilmez. RLS politikalarını koruyun.
