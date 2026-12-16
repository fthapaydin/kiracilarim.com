# Google ile giriş ve kayıt: kurulum

Kod hazır: Java `POST /api/auth/google`, mobilde "Google ile devam et" (giriş ve kayıt), web panelinde giriş ve kayıt sayfalarında Google düğmesi. Aşağıdaki kimlikler girilene kadar düğmeler **görünmez**, API de Google isteğini reddeder. Bu kimliklerin hiçbiri gizli değildir.

Proje: Firebase / Google Cloud **`kiranet-4c8f4`** ("Kiranet", proje no `1083488430355`), 16 Aralık 2026'da açıldı. Android paket adı `com.fatalsoft.kiratakip`. Eski `google-services.json` dosyasındaki `kira-net` projesi bu hesapta görünmüyordu; ona dokunulmadı.

**WEB_CLIENT_ID** = `1083488430355-v6o7ntua6v4o9bso86hors0bectepfqg.apps.googleusercontent.com`
(Google Cloud istemci sayfasının adresiyle karşılaştırılıp doğrulandı.)

### Durum

- [x] Proje açıldı (Analytics ve Gemini kapalı)
- [x] Google sağlayıcısı etkin, herkese görünen ad "Kiranet"
- [x] Android uygulaması kaydedildi, upload ve debug SHA-1 eklendi
- [x] Play uygulama imzalama SHA-1'i: `7E:BB:02:AE:1B:DA:BD:65:DB:58:73:2B:32:4A:4E:67:24:04:31:69` (Play Console > Uygulama imzalama)
- [x] Web istemcisine JavaScript kaynakları: `kira.fatalsoft.com.tr`, `localhost:5173`, `localhost:5189` (3. adım)
- [x] OAuth izin ekranı "In production", tür "External" (yalnızca temel kapsamlar, doğrulama gerekmez)
- [x] Kimlik girildi: Dokploy API `GOOGLE_AUTH_CLIENT_IDS`, web `VITE_GOOGLE_CLIENT_ID` (16.12, web girişi canlıda denendi, çalışıyor), mobil `googleServerClientId` (rent_tracker `6e1d8f6`; yeni sürüm gerekiyor)

## 1. Firebase'de Google sağlayıcısını aç

Firebase Console > `kiranet-4c8f4` > Authentication > Sign-in method > **Google** > Etkinleştir > destek e-postasını seç > Kaydet.

Bu adım Google Cloud'da otomatik bir **"Web client (auto created by Google Service)"** OAuth istemcisi oluşturur. Onun istemci kimliği (`…apps.googleusercontent.com`) aşağıda **WEB_CLIENT_ID** diye geçiyor.

## 2. Android uygulamasına SHA-1 parmak izlerini ekle

Firebase Console > Proje ayarları > Uygulamalarınız > Android `com.fatalsoft.kiratakip` > **Parmak izi ekle**. Üç tane gerekir:

| Hangisi | Nereden |
|---|---|
| Debug (emülatör, `flutter run`) | Bu bilgisayardaki debug anahtarı: `45:FB:FD:CE:53:8E:D4:8D:70:15:B5:28:F3:83:AF:99:1E:A3:BF:2F` |
| Upload (yükleme anahtarı) | `E5:64:DF:6B:88:40:F3:D1:C5:9F:4F:10:F6:1D:4D:E4:DA:E6:24:37` (imzalı `kiranet-v1.2.0+56-release.aab` içinden `keytool -printcert -jarfile` ile okundu) |
| Play uygulama imzalama | Aynı sayfada "Uygulama imzalama anahtarı sertifikası" SHA-1 (Play'den indirilen sürüm bununla imzalanır; bu olmazsa mağazadan inen uygulamada Google girişi çalışmaz) |

`google-services.json` indirmeye gerek yok: Android derlemesi Google Services eklentisini kullanmıyor, dosya okunmuyor. Google girişi için Android tarafında yalnızca paket adı + SHA-1 eşleşmesi ve koddaki `googleServerClientId` gerekir.

## 3. Web istemcisinde izinli adresleri ayarla

Google Cloud Console > `kiranet-4c8f4` > API'ler ve Hizmetler > Kimlik bilgileri > **Web client (auto created…)** > düzenle:

- **Yetkili JavaScript kaynakları:**
  - `https://kira.fatalsoft.com.tr`
  - `http://localhost:5173` (yerel geliştirme; isterseniz `http://localhost:5188` ve `http://localhost:5189` de)
- Yönlendirme URI'si gerekmez (web düğmesi açılır pencere kullanıyor).

Aynı projede **OAuth izin ekranı** "Üretimde" olmalı; "Test" durumundaysa yalnızca test kullanıcıları giriş yapabilir. Uygulama adı "Kiranet", destek e-postası, gizlilik politikası `https://kiracilarim.com/gizlilik-politikasi`.

## 4. Kimliği üç yere gir

| Yer | Ne | Değer |
|---|---|---|
| Java API (Dokploy ortam değişkeni) | `GOOGLE_AUTH_CLIENT_IDS` | `WEB_CLIENT_ID` (birden fazla olursa virgülle) |
| Web paneli (Dokploy derleme argümanı) | `VITE_GOOGLE_CLIENT_ID` | `WEB_CLIENT_ID` |
| Mobil | `rent_tracker/lib/core/constants/api_constants.dart` → `googleServerClientId` | `WEB_CLIENT_ID` |

Notlar:
- Mobil de **web** istemci kimliğini kullanır (`serverClientId`); Android istemcisi yalnızca SHA-1 eşleşmesi içindir. API, belirtecin hedefini (audience) bu kimlikle karşılaştırır.
- Web paneli kimliği derleme sırasında alır: Dokploy'da değişkeni ekledikten sonra yeniden derleyip yayınlayın.
- API değişkeni eklendikten sonra API yeniden başlatılmalı.

## 5. Dene

1. **Web:** `https://kira.fatalsoft.com.tr/login` > "Google ile oturum açın" > hesap seç > panel açılmalı. Daha önce e-postayla açılmış bir hesapla da dene (aynı hesaba girmeli).
2. **Mobil (emülatör, debug):** Giriş > "Google ile devam et". İlk kez giren hesapta "Ev sahibi / Kiracı / Aidat" seçimi gelmeli.
3. **Mobil (Play'den inen sürüm):** Dahili test kanalından kurup aynı adımları dene; burada uygulama imzalama SHA-1'i kullanılır.

## Sık görülen hatalar

| Belirti | Sebep |
|---|---|
| Web düğmesi hiç görünmüyor | `VITE_GOOGLE_CLIENT_ID` derlemeye girmemiş; yeniden derleyin. |
| Web'de "The given origin is not allowed" | 3. adımdaki JavaScript kaynaklarına alan adı eklenmemiş (değişiklik birkaç dakikada yayılır). |
| Mobilde hesap seçildikten sonra hata (kod 10 / DEVELOPER_ERROR) | SHA-1 eksik ya da `google-services.json` eski. |
| "Google ile giriş şu anda kullanılamıyor." (503) | API'de `GOOGLE_AUTH_CLIENT_IDS` boş. |
| "Google oturumu doğrulanamadı." (401) | `GOOGLE_AUTH_CLIENT_IDS` web istemci kimliğiyle aynı değil. |
| Mağazadan inen uygulamada çalışmıyor, debug'da çalışıyor | Play uygulama imzalama SHA-1'i eklenmemiş. |
