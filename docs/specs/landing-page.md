# Spec: Tanıtım sayfası (`/landing`)

Durum: uygulandı · Kod: `src/pages/landing/` (metinler `content.ts`) · Görünüm: [landing-design.md](landing-design.md) · Rota: `PATHS.LANDING`

Bu belge sayfanın ne içermesi ve nasıl davranması gerektiğini tanımlar. Sayfada bir değişiklik yapılacaksa önce bu belge güncellenir, sonra kod; iş, "Kabul kriterleri" bölümündeki maddelerin hepsi sağlandığında bitmiş sayılır.

## 1. Amaç

Uygulamayı bilmeyen bir ev sahibine Kiranet'in ne işe yaradığını anlatmak ve onu iki eyleme yönlendirmek:

1. Android uygulamasını Google Play'den indirmek (ana eylem).
2. Hesabı olan kullanıcının web paneline giriş yapması (ikincil eylem).

## 2. Kısıtlar

| # | Kural |
|---|---|
| K1 | İkon kullanılmaz: sayfada ikon kütüphanesi bileşeni (lucide vb.) ve `<svg>` yoktur. Vurgu; yazı, renk, numara ve ekran örnekleriyle yapılır. Logo (`app_icon.png`) ikon sayılmaz. |
| K2 | Uydurma rakam, kullanıcı sayısı, puan ya da kullanıcı yorumu yoktur. |
| K3 | Gerçek kullanıcı verisi yoktur. Ekran örneklerindeki isim, tutar ve kodlar örnektir ve sayfada bunun örnek olduğu yazar. |
| K4 | Yalnızca uygulamada bulunan özellikler anlatılır (kaynak: `rent_tracker/lib/features`, `rent_tracker/ROADMAP.md`, Java API zamanlayıcıları). Yayında olmayan Google ile giriş anlatılmaz. |
| K5 | Yazı kalınlığı en fazla `font-medium` (projenin genel kuralı). |
| K6 | Dil Türkçe; reklam klişesi yerine somut cümleler ("ödeme planı oluşur", "bildirim gelir"). |

## 3. Bölümler

Sıra bu şekildedir. Her bölümün kimliği (`id`) menü bağlantıları için sabittir.

| Sıra | Bölüm | `id` | İçerik |
|---|---|---|---|
| 1 | Üst menü | – | Logo + "Kiranet", bölüm bağlantıları (masaüstü), tema düğmesi (yazılı; 640 px altında alt bilgiye iner), "Giriş yap", "Uygulamayı indir". |
| 2 | Giriş | `top` | Başlık, kısa açıklama, Google Play ve web paneli düğmeleri, ücret notu, telefon ekranı örneği. |
| 3 | Nasıl başlanır | `baslarken` | Solda başlık, bir cümle açıklama ve Google Play butonu; sağda dört numaralı satır: indir, mülk ve kiracı ekle, ödemeleri işaretle, istersen paylaş. |
| 4 | Öne çıkanlar | `ozellikler` | Dört satır; her satırda metin ve yanında ekran örneği, satırlar sağ-sol dönüşümlü: ödeme planı, hatırlatmalar, gelir-gider ve raporlar, kiracı hesabı ve davet kodu. |
| 5 | Diğer araçlar | – | Metin kartları: sözleşme ve belgeler, kira artışı hesaplayıcı, beyan asistanı, web paneli, gizlilik ve uygulama kilidi. |
| 6 | Paketler | `paketler` | API'deki paket listesi (`subscriptionService.getPlans`). |
| 7 | SSS | `sss` | Yedi soru, akordeon. |
| 8 | İletişim | `iletisim` | E-posta (`fatalsoft.inc@gmail.com`), uygulama içi destek talebi notu, son indirme çağrısı. |
| 9 | Alt bilgi | – | Logo, telif, Google Play, web paneli, iletişim, gizlilik politikası. |

### Özellik metinlerinin kaynağı

| Özellik | Doğrulandığı yer |
|---|---|
| Ödeme planı, kısmi ödeme, toplu tahsilat, WhatsApp makbuzu | `payment/`, `payment_receipt_service.dart`, ROADMAP madde 2–3 |
| Yaklaşan/geciken kira ve aidat, sözleşme yenileme, kira artışı bildirimleri | Java `NotificationReminderScheduler` |
| Sözleşme PDF, belge arşivi, teslim tutanağı | `contract/`, `handover_report_screen.dart`, `document_category.dart` |
| Gelir ve giderler, tahsilat analizi, portföy raporu PDF | `expense/`, `services_screen.dart` |
| Kira artışı hesaplayıcı, beyan asistanı | `services_screen.dart`, `tax/` |
| Davet kodu: 8 karakter, 7 gün geçerli, tek kullanımlık; kiracı salt okunur görür | Java `TenantInviteServiceImpl`, ROADMAP "Kiracı modu" |
| Web paneli | `services_screen.dart` ("Web yönetim paneli") |
| Tutarları gizleme, biyometrik/PIN kilit, hesap silme | ROADMAP "Tamamlananlar" |

## 4. Davranış

| # | Kural |
|---|---|
| D1 | SSS'de aynı anda en fazla bir cevap açıktır. Bir soruya tıklamak onu açar ve açık olanı kapatır; açık soruya tekrar tıklamak onu kapatır. Başlangıçta hepsi kapalıdır. Düğmede `aria-expanded`, cevapta `hidden` kullanılır. |
| D2 | Paket listesi yüklenemezse ya da boşsa Paketler bölümü ve menüdeki "Paketler" bağlantısı gösterilmez. Yüklenirken bölüm "Yükleniyor…" yazısı gösterir. Hem aylık hem yıllık paket varsa seçici görünür, yoksa görünmez. |
| D3 | Tema düğmesi `ThemeProvider` üzerinden açık/koyu arasında geçer; düğme yazısı geçilecek temayı söyler ("Açık tema" / "Koyu tema"). |
| D4 | Dış bağlantılar (`play.google.com`, gizlilik politikası) yeni sekmede, `rel="noopener noreferrer"` ile açılır. |
| D5 | Kaydırma animasyonu yoktur; içerik sayfa açılır açılmaz görünür. |

## 5. Görünüm

| # | Kural |
|---|---|
| G1 | 375 px genişlikte yatay kaydırma oluşmaz; bölümler tek sütuna iner, ekran örnekleri metnin altına geçer. |
| G2 | 1366 px genişlikte içerik en fazla `max-w-6xl` genişliğindedir. |
| G3 | Açık ve koyu temada bütün metinler okunur; kartlar ve paneller arka planla ayrışır. |
| G4 | Renkler projenin `app-*` tema değişkenlerinden gelir (`app-primary`, `app-semantic-*`, `app-dark-*`, `app-surface-*`). |

## 6. Kabul kriterleri

- [x] KK1 · `npm run build` (tsc dahil) hatasız geçer.
- [x] KK2 · Sayfa kökü içinde `svg` öğesi sayısı 0 (K1).
- [x] KK3 · Sayfa metninde "Google ile" geçmez; "yorum", "kullanıcı sayısı", "%99" gibi uydurma sosyal kanıt yoktur (K2, K4).
- [x] KK4 · Ekran örneklerinin yanında örnek olduklarını söyleyen not vardır (K3).
- [x] KK5 · SSS: başlangıçta 0 açık; 1. soru tıklanınca yalnız 1. açık; 3. tıklanınca yalnız 3. açık; 3. tekrar tıklanınca 0 açık (D1).
- [x] KK6 · Paket API'si hata verdiğinde `#paketler` yoktur ve menüde "Paketler" bağlantısı yoktur (D2).
- [x] KK7 · Tema düğmesine basınca `<html>` üzerindeki `dark` sınıfı değişir ve düğme yazısı değişir (D3).
- [x] KK8 · 375 px'te `scrollWidth === clientWidth` (G1).
- [x] KK9 · `#top`, `#baslarken`, `#ozellikler`, `#sss`, `#iletisim` bölümleri vardır ve menü bağlantıları bunlara gider.
- [x] KK10 · Google Play bağlantıları `https://play.google.com/store/apps/details?id=com.fatalsoft.kiratakip` adresine gider.
- [x] KK11 · Masaüstü ve mobilde, açık ve koyu temada ekran görüntüsüyle göz kontrolü yapılmıştır (G3).

## 7. Kapsam dışı

- Fiyatların sayfaya elle yazılması (paketler yalnızca API'den gelir).
- App Store bağlantısı (uygulama henüz App Store'da yok).
- Kullanıcı yorumları ve istatistikler (gerçek veri olmadan eklenmez).
