# Web paneli: Mülklerim, Gelir ve giderler, Aidatlar, Sözleşme

Kod: `src/features/{property,expense,dues,contract}/service.ts`, `src/pages/{properties,expenses,dues}/`, `src/components/shared/Drawer.tsx`.
Kaynak: mobil uygulama (`rent_tracker/lib/features/{property,expense,dues,contract}`) ve Java API (`kira-takip-java-api`). Web, mobildeki ekranların karşılığıdır; mobilde olmayan bir özellik eklenmez.

## 1. Amaç

Giriş yapan ev sahibi, mobilde yaptığı mülk, daire, gider ve aidat işlerini web panelinden de yapabilsin. Bugün webde yalnızca kiracı, abonelik, sipariş, destek, rapor ve ayar sayfaları var.

## 2. Kısıtlar

- P1 · Veriler yalnızca Java API'den gelir; uç noktalar §6'daki tablodadır. Yeni API uç noktası yazılmaz.
- P2 · Silme her zaman onay penceresinden geçer. Mülk ve daire silme API'de kalıcıdır; onay metni bunu söyler. Gider silme API'de geri alınabilir (soft delete) ama arayüzde "Kaldır" denir, mobildeki gibi.
- P3 · Metinler mobildeki Türkçe metinlerle aynıdır (§4); yeni ifade gerekirse kısa ve sade yazılır.
- P4 · Sayfalar mevcut panel görünümünü kullanır: sağdaki işlem paneli (portal), `StatCard`, kart ve çekmece (drawer) formlar, `ConfirmModal`, `useToast`. Yazı en fazla `font-medium`.
- P5 · Hata mesajı API'nin `message` alanından alınır; yoksa §4'teki yedek metin gösterilir.

## 3. Sayfalar ve menü

| Menü adı | Yol | Ne zaman görünür |
|---|---|---|
| Mülklerim | `/properties` | Her zaman, "Kiracılarım"ın altında |
| Gelir ve giderler | `/expenses` | Her zaman |
| Aidatlar | `/dues` | Kullanıcının açık modülleri (`/auth/me` → `modules`) `DUES` içeriyorsa |

Aidat modülü kapalıyken `/dues` adresine gidilirse sayfa "Aidat modülü hesabınızda açık değil." der; uygulama içinden modül açma bu kapsamda yok (mobilde Ayarlar'dan açılır).

## 4. Davranış

### 4.1 Mülklerim (`/properties`)

- Üstte üç sayı: "Mülk / Bina", "Dolu Daire", "Boş Daire".
- Sağ panel: "Mülk Ekle", "Daire Ekle" düğmeleri; arama ("Mülk, daire veya dükkan ara..."); filtre "Tümü (n)", "Dolu (n)", "Boş (n)".
- Her mülk bir kart: ad, adres (yoksa "Adres belirtilmemiş"), "N Daire", "x Dolu • y Boş"; kart menüsünde "Daire Ekle", "Düzenle", "Sil".
- Kartın altında daireler kat sırasıyla: "No: X", kat, oda bilgisi, "Dolu" + kiracı adı ya da "Boş". Dolu daireye tıklayınca kiracı detayı açılır. Daire menüsü: "Düzenle", "Sil".
- Boş durum: "Henüz Mülk veya Bina Eklenmedi" / "Kayıtlı mülklerinizi ve dairelerinizi buradan tek bir noktadan yönetebilirsiniz." / "İlk Mülkünüzü Ekleyin". Aramada sonuç yoksa: "Aramanıza uygun sonuç bulunamadı".
- Mülk formu: "Mülk / Bina Adı *" (zorunlu; "Lütfen mülk veya bina adını girin."), "Adres (İsteğe bağlı)".
- Daire formu: "Mülk / Bina Seçin *", "Kapı / Daire / Dükkan No *" (zorunlu; "Lütfen kapı / daire / dükkan numarasını girin."), "Kat", "Oda / Detay". API `floor` ve `roomCount` alanlarını boş kabul etmediği için boş bırakılırsa "-" gönderilir (mevcut kiracı formu da böyle yapıyor).
- Silme onayları:
  - "Mülk / Binayı Sil": "{ad} isimli mülk/bina ve bağlı tüm daire/dükkanlar kalıcı olarak silinecektir. Emin misiniz?"
  - "Daire / Dükkanı Sil": "{no} numaralı daire/dükkan kalıcı olarak silinecektir. Emin misiniz?"
  - Kiracısı olan daire/mülk silinemez; API'nin 409 mesajı gösterilir.
- Bildirimler: "Mülk / bina başarıyla eklendi", "Mülk / bina güncellendi", "Mülk / bina silindi", "Daire / dükkan eklendi", "Daire / dükkan güncellendi", "Daire / dükkan silindi".

### 4.2 Gelir ve giderler (`/expenses`)

- Yıl seçici (‹ yıl ›); bu yıldan ileri gidilmez.
- Üç sayı: "Tahsilat" (o yıl ödeme tarihi düşen tahsil edilmiş kiralar, kiracı ödemelerinden hesaplanır), "Gider", "Net kazanç".
- "Mülk bazında": her mülk için tahsilat, gider ve net. Tahsilat mülke kiracının dairesi üzerinden bağlanır; dairesi olmayan kiracının tahsilatı "Mülke bağlı olmayan" satırında görünür.
- "Giderler": aya göre gruplu liste (ay adı ve ay toplamı). Her satır: tür, mülk, tarih, not, tutar; "Düzenle" ve "Kaldır".
- Gider türleri: `AIDAT` Aidat, `BAKIM_ONARIM` Bakım / onarım, `EMLAK_VERGISI` Emlak vergisi, `SIGORTA` Sigorta / DASK, `FATURA` Fatura, `YONETIM` Yönetim / komisyon, `DIGER` Diğer.
- Form ("Gider ekle" / "Gideri düzenle"): "Mülk", "Tür", "Tutar (₺)" (zorunlu, sıfırdan büyük; "Tutar girin"), "Tarih" (varsayılan bugün; seçili yıl geçmiş bir yılsa 31 Aralık), "Not (isteğe bağlı)".
- Mülk yoksa ekleme yerine: "Gider eklemek için önce bir mülk ekleyin." ve Mülklerim bağlantısı.
- Boş durum: "{yıl} için gider kaydı yok" / "Aidat, tamir, emlak vergisi, DASK gibi ödemeleri ekleyin; net kazancınız buna göre çıkar."
- Kaldırma onayı: "Gider kaldırılsın mı?" / "{tür} · {tutar} artık toplamlara dahil edilmeyecek." / "Vazgeç" – "Kaldır".
- Bildirimler: "Gider eklendi.", "Gider güncellendi.", "Gider kaldırıldı."; hata "Gider kaydedilemedi." / "Gider kaldırılamadı."

### 4.3 Aidatlar (`/dues`, yalnızca `DUES` modülü açıkken)

- Ay seçici ("Önceki ay" / "Sonraki ay"), etiket "Ocak 2026" biçiminde.
- Özet: "Bu ay toplanan" ₺toplanan / ₺beklenen, ilerleme çubuğu, "N ödedi", "N bekliyor", borç varsa "Toplam borç ₺".
- Filtre: "Tümü", "Ödemeyenler (n)".
- Mülk başına daire satırları: daire no, oturan kişi ya da "Daire X", "₺tutar · N ay ödenmemiş", durum "Aidat tanımla" / "Ödendi" / "Bekliyor".
- Satıra tıklayınca çekmece açılır:
  - Aidat tanımlı değilse form: "Aylık aidat (₺)" (zorunlu; "Aylık aidat tutarını girin."), "Oturan / sorumlu kişi (isteğe bağlı)", "Telefon (isteğe bağlı)", "Kaydet" → "Aidat bilgileri kaydedildi."
  - Tanımlıysa: "{Ay Yıl} ödendi (₺X)" ya da "{Ay Yıl} ödemesini geri al", "Aidat bilgilerini düzenle", "Son 12 ay" (ay düğmesine basınca ödendi/ödenmedi değişir).
- Daire yoksa: "Önce bina ve dairelerinizi ekleyin" ve Mülklerim bağlantısı.
- Aidat kaydı silinmez; "geri al" kaydı ödenmedi yapar (API davranışı).

### 4.4 Sözleşme (kiracı detayı)

- Kiracı detayının işlem panelinde "Sözleşmeyi Görüntüle" düğmesi: `GET /v1/tenant/{id}/contract/preview` ile PDF yeni sekmede açılır. Bu çağrı kredi düşmez, yalnızca yeterli kredi ister.
- Yetersiz kredi ya da şablon yoksa API mesajı gösterilir; yedek metin "Sözleşme yüklenemedi."
- Kredi düşen `generate` çağrısı webde kullanılmaz (mobilde var).

## 5. Kabul kriterleri

PK1–PK8 yerel örnek API ile (sahte veri, `localhost`) denendi; canlı API ile denenmedi. PK6'da yalnızca hata yolu (API mesajı) denendi; PDF'in yeni sekmede açılması gerçek API ile kontrol edilmeli.

- [x] PK1 · Menüde "Mülklerim" ve "Gelir ve giderler" görünür; "Aidatlar" yalnızca `modules` `DUES` içerdiğinde görünür.
- [x] PK2 · Mülk ekle / düzenle / sil ve daire ekle / düzenle / sil API'ye §6'daki gövdelerle gider; her silme önce onay penceresi açar.
- [x] PK3 · Mülklerim sayıları (mülk, dolu, boş) listeyle tutarlıdır; arama ve filtre birlikte çalışır.
- [x] PK4 · Gider ekle / düzenle / kaldır çalışır; yıl değişince liste ve toplamlar değişir; net = tahsilat − gider.
- [x] PK5 · Aidatlar sayfası ay değişince yeniden yüklenir; ödendi / geri al ve 12 ay düğmeleri API'ye gider ve liste yenilenir.
- [x] PK6 · Kiracı detayında "Sözleşmeyi Görüntüle" PDF'i yeni sekmede açar ya da API mesajını gösterir.
- [x] PK7 · 375 px genişlikte yatay taşma yoktur; işlem paneli mobilde alttaki düğmeyle açılır (Kiracılarım sayfasındaki gibi).
- [x] PK8 · Açık ve koyu temada okunur; yazılar en fazla `font-medium`.
- [x] PK9 · `npm run build` geçer.

## 6. API

| İş | Çağrı | Gövde |
|---|---|---|
| Mülkler (daireleriyle) | `GET /v1/property` | – |
| Mülk ekle / düzenle | `POST /v1/property`, `PUT /v1/property/{id}` | `{ name, address }` |
| Mülk sil (kalıcı) | `DELETE /v1/property/{id}` | – |
| Daireler (dolu/boş, kiracı adıyla) | `GET /v1/apartment` | – |
| Daire ekle | `POST /v1/apartment` | `{ propertyId, doorNumber, floor, roomCount }` |
| Daire düzenle | `PUT /v1/apartment/{id}` | `{ doorNumber, floor, roomCount }` |
| Daire sil (kalıcı) | `DELETE /v1/apartment/{id}` | – |
| Giderler | `GET /v1/expenses?year=` | – |
| Gider ekle / düzenle | `POST /v1/expenses`, `PUT /v1/expenses/{id}` | `{ propertyId, category, amount, expenseDate, description }` |
| Gider kaldır | `DELETE /v1/expenses/{id}` | – |
| Aidat özeti | `GET /v1/dues-module/overview?year=&month=` | – |
| Daire aidat bilgisi | `PUT /v1/dues-module/apartments/{id}` | `{ monthlyAmount, residentName, residentPhone, startYear, startMonth }` |
| Ay ödendi / ödenmedi | `PUT /v1/dues-module/apartments/{id}/months/{y}/{m}` | `{ paid, amount }` |
| Son 12 ay | `GET /v1/dues-module/apartments/{id}/history` | – |
| Sözleşme PDF | `GET /v1/tenant/{id}/contract/preview` | – (yanıt PDF) |
