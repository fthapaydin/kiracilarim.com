# Apache / cPanel (htdocs) kurulumu

Web paneli Dokploy (Docker + nginx) dışında, paylaşımlı bir Apache hostinge de yüklenebilir.

## 1. Derleme

```powershell
npm ci
npm run build:htdocs
```

Çıktı `htdocs/` klasörüne yazılır (git'e girmez). Derleme ayarları `.env.production.local` dosyasından ya da ortam değişkenlerinden okunur (örnek: `.env.example`):

| Değişken | Açıklama |
|---|---|
| `VITE_API_BASE_URL` | API adresi, ör. `https://api.kira.fatalsoft.com.tr/api` |
| `VITE_GOOGLE_CLIENT_ID` | Google ile giriş için Web OAuth istemci kimliği; boşsa Google düğmesi görünmez |
| `VITE_APP_ENCRYPTION_KEY` | Tarayıcıdaki oturum verisini karartma anahtarı (gizli değildir, bundle'a girer) |

Betik, `index.html`, `.htaccess` ve `assets/` dosyalarının olduğunu ve kaynak haritası (`.map`) yayınlanmadığını kontrol eder.

## 2. Yükleme

`htdocs/` klasörünün **içeriğini** sitenin kök dizinine (`public_html` veya `htdocs`) yükleyin. Gizli `.htaccess` dosyası da yüklenmeli; FTP istemcisinde "gizli dosyaları göster" açık olmalı.

## 3. Sunucu gereksinimleri

- Apache 2.4. `mod_rewrite` gerekli: sayfa yenilemede 404 olmaması için tüm yollar `index.html`'e yönlenir.
- `mod_headers` önerilir: güvenlik başlıkları (CSP Report-Only, HSTS, X-Frame-Options vb.) ve önbellek ayarları.
- `mod_deflate` isteğe bağlı: sıkıştırma.
- HTTPS zorunlu. Let's Encrypt / AutoSSL açık olmalı. HSTS `includeSubDomains` içerdiği için alan adının tüm alt alan adları HTTPS sunmalı; sunmuyorsa `.htaccess`'teki bu ifade kaldırılmalı.
- `.htaccess` http isteklerini https'e yönlendirir (301). Sitede SSL yoksa ya da düz http ile denenecekse `.htaccess`'in başındaki HTTP -> HTTPS bloğu yorum satırı yapılmalı; yoksa tarayıcı https adresine gider ve sayfa açılmaz.
- Uygulama alan adının **kökünde** çalışacak şekilde derlenir. Alt klasöre (ör. `/panel/`) kurulacaksa `vite build --base=/panel/` ve `.htaccess`'teki `RewriteBase` buna göre değiştirilmeli.

## 4. Yeni alan adında yapılması gerekenler

- API tarafında `APP_CORS_ALLOWED_ORIGINS` listesine yeni alan adını ekleyin.
- Google Cloud Console → OAuth istemcisi → "Yetkili JavaScript kaynakları"na yeni alan adını ekleyin; yoksa Google ile giriş çalışmaz.
- `.htaccess`'teki CSP `connect-src` değeri farklı bir API adresi kullanılıyorsa güncellenmeli.

## 5. Kontrol

- Ana sayfa açılıyor mu? Bir alt sayfada (ör. `/tenants`) yenileme yapınca 404 almadan sayfa geliyor mu?
- `https://alanadi/.env` ve `https://alanadi/.htaccess` adresleri 403 veriyor mu?
- Tarayıcı geliştirici araçlarında yanıt başlıklarında `X-Frame-Options` ve `Content-Security-Policy-Report-Only` görünüyor mu?
