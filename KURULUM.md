# Green Light — Dijital Menü + Yönetim Paneli

QR kodla açılan, mobil ve masaüstü uyumlu menü sitesi ve işletmenin menüyü kendisinin yönettiği bir admin paneli.
Veritabanı gerekmez: tüm menü `data/menu.json` dosyasında tutulur.

## Dosyalar

| Dosya / klasör | Ne işe yarar |
|---|---|
| `index.html` | Müşterilerin gördüğü menü sayfası |
| `admin.html` | Yönetim paneli (ürün, kategori, fiyat, görsel, işletme bilgileri, yedek) |
| `assets/` | Ortak kodlar, örnek menü (`seed.js`), yemek fotoğrafları (`assets/photos/`) ve karşılama fotoğrafı (`assets/hero.jpg`) |
| `data/` | Menü verisi ve şifre özeti burada oluşur (tarayıcıdan erişime kapalı) |
| `uploads/` | Panelden yüklenen fotoğraflar |

## Kurulum A — GitHub Pages (ücretsiz)

1. GitHub'da `kullaniciadi.github.io` adlı **public** bir depo açın ve bu klasörün tüm içeriğini depoya yükleyin.
2. Depo → **Settings → Pages**: *Source* = **Deploy from a branch**, *Branch* = `main` / `(root)`. Site birkaç dakika içinde `https://kullaniciadi.github.io` adresinde açılır.
3. Yönetim paneline giriş için bir **erişim anahtarı** oluşturun: GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens → Generate new token**
   - *Repository access*: **Only select repositories** → bu depo
   - *Permissions → Contents*: **Read and write**
4. `https://kullaniciadi.github.io/admin.html` adresini açıp anahtarı yapıştırın, ardından **Hesap** bölümünden kendi panel şifrenizi belirleyin. Bundan sonra her cihazdan yalnızca bu şifreyle girersiniz (anahtar, şifrenizle şifrelenmiş olarak `data/auth.json` içinde saklanır). Şifreyi unutursanız giriş alanına anahtarı yapıştırıp yeni şifre belirleyebilirsiniz.
5. Paneldeki her değişiklik depoya kaydedilir; sitede genellikle 1–2 dakika içinde görünür.

> GitHub Pages PHP çalıştırmaz; bu kurulumda `api.php` kullanılmaz, zararı da yoktur.
> Kendi alan adınızı bağlarsanız (Settings → Pages → Custom domain), `assets/config.js` dosyasına depo bilgisini yazın.

## Kurulum B — PHP destekli hosting (cPanel / Plesk)

1. Hosting'in **PHP 7.4 veya üzeri** olduğundan emin olun (PHP 8.x önerilir; `mbstring` ve `fileinfo` eklentileri açık olmalı — çoğu hostingde varsayılan olarak açıktır).
2. Bu klasörün **tüm içeriğini** (gizli `.htaccess` dosyaları dahil) `public_html` içine veya bir alt klasöre yükleyin.
3. `data` ve `uploads` klasörlerine yazma izni verin (genellikle `755` yeterlidir; olmazsa `775`).
4. Tarayıcıda `alanadiniz.com/admin.html` adresini açın. İlk açılışta **kendi şifrenizi belirlersiniz** (en az 8 karakter).
   Bu adımı siteyi yükler yüklemez yapın: kurulumu ilk tamamlayan kişi şifreyi belirler.
5. Panelden ürünleri, fiyatları ve işletme bilgilerini düzenleyin. Her değişiklik anında menüye yansır.
6. `alanadiniz.com` adresi için bir QR kod oluşturup masalara yerleştirin.

> SSL (https) açık olmalı. Çoğu hosting ücretsiz Let's Encrypt sertifikası sunar.

### Nginx kullanıyorsanız
`.htaccess` dosyaları Nginx'te çalışmaz. Sunucu ayarlarına şunu ekleyin:

```nginx
location ^~ /data/ { deny all; }
location ~* ^/uploads/.*\.(php|phtml|phar)$ { deny all; }
```

## Panelde neler yapılabilir?

- **Ürünler:** ekle, düzenle, sil (silmeyi 7 saniye içinde geri alabilirsiniz), fiyatı listeden doğrudan değiştir, tükenen ürünü tek dokunuşla gizle, "Şefin önerisi" olarak işaretle, kategori içinde sırala, etiket ekle (Vegan, Acı, Yeni…).
- **Görseller:** kendi fotoğrafınızı yükleyin (tarayıcıda otomatik küçültülür) ya da 54 hazır gerçek yemek fotoğrafından birini seçin.
- **Kategoriler:** ekle, yeniden adlandır, sırala, gizle, kapak görseli seç.
- **İşletme bilgileri:** ad, logo, renkler, karşılama metni, duyuru şeridi, adres, telefon, çalışma saatleri, Instagram, Wi-Fi, para birimi.
- **Yedekleme:** menünün tamamını `.json` olarak indirip daha sonra geri yükleyin; istenirse örnek menüye dönün.
- **Hesap:** şifre değiştir. Şifreyi unutursanız sunucudan `data/auth.json` dosyasını silin; panel tekrar ilk kurulum ekranını açar (menü verisi silinmez).

## Güvenlik notları

- Şifre düz metin olarak saklanmaz (`password_hash`).
- 15 dakikada 5 hatalı denemeden sonra giriş geçici olarak engellenir.
- Tüm kayıt işlemleri oturum + CSRF anahtarı ister; yüklenen dosyaların gerçekten görsel olduğu kontrol edilir.

## Önizleme modu

Siteyi PHP olmadan açarsanız (ör. dosyayı doğrudan tarayıcıda açmak) panel "Önizleme modu"nda çalışır:
şifre `demo`'dur ve değişiklikler yalnızca o tarayıcıda saklanır. Gerçek kullanım için PHP destekli bir sunucuya yükleyin.

## Örnek içerik

Hazır yemek fotoğrafları Pexels'ten alınmıştır (Pexels lisansı: ücretsiz, ticari kullanım serbest, atıf zorunlu değil). Temsilidir; mümkünse kendi ürünlerinizin fotoğraflarıyla değiştirmeniz önerilir.

Menüdeki ürünler, açıklamalar, fiyatlar, adres/telefon ve görseller örnek amaçlıdır; yayına almadan önce panelden kendi bilgilerinizle değiştirin.
