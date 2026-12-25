// Texts of the free public tools. The page and its structured data (src/seo.ts) share the questions.

/**
 * Latest twelve-month average CPI change, from TÜİK's release of the month before.
 * Update every month after the release (around the 3rd). The calculator only
 * fills it in during that month, so an old value is never offered as current.
 */
export const latestRate = { year: 2026, month: 12, label: 'Aralık 2026', source: 'Kasım 2026', value: '31,13' } as const;

export const tuikUrl = 'https://data.tuik.gov.tr/Kategori/GetKategori?p=enflasyon-ve-fiyat-106';

export const rentIncreaseFaq = [
    { q: 'Kira artışında hangi oran kullanılır?', a: 'Tüketici fiyat endeksinin (TÜFE) on iki aylık ortalamalara göre değişim oranı kullanılır. Haberlerde geçen yıllık veya aylık enflasyon oranı değildir.' },
    { q: 'Hangi ayın oranına bakılır?', a: 'Kira döneminin yenilendiği tarihte açıklanmış en son orana bakılır. TÜİK her ayın başında bir önceki ayın verisini yayımlar; örneğin aralıkta yenilenen sözleşmede kasım verisi kullanılır.' },
    { q: 'Sözleşmede daha yüksek bir oran yazıyorsa ne olur?', a: 'Türk Borçlar Kanunu’nun 344. maddesine göre artış anlaşması TÜFE on iki aylık ortalama değişim oranını aşmamak koşuluyla geçerlidir. Sözleşmedeki oran daha düşükse düşük olan uygulanır.' },
    { q: 'Yüzde 25 sınırı hâlâ geçerli mi?', a: 'Hayır. Konut kiralarındaki geçici yüzde 25 sınırı 1 Temmuz 2024’te sona erdi. O tarihten sonra yenilenen dönemlerde TÜFE on iki aylık ortalaması esas alınır.' },
    { q: 'Beş yılı dolduran kiracıda artış nasıl olur?', a: 'Beş yıldan uzun süreli ya da beş yıldan sonra yenilenen sözleşmelerde yeni kira, mahkemeden istenirse TÜFE oranı, kiralananın durumu ve emsal kiralar dikkate alınarak hâkim tarafından belirlenebilir.' },
] as const;

export const receiptFaq = [
    { q: 'Kira makbuzunda neler yazmalı?', a: 'Kiracının ve mülk sahibinin adı, kiralanan yerin adresi, ödemenin ait olduğu ay, alınan tutar ve tahsilat tarihi yazmalıdır. Kısmi ödemede kalan tutarı da belirtmek karışıklığı önler.' },
    { q: 'Bilgilerim bir yere kaydediliyor mu?', a: 'Hayır. Makbuz tarayıcınızda hazırlanır, yazdığınız isim ve tutarlar bize gönderilmez. Sayfayı kapattığınızda silinir.' },
    { q: 'Makbuz, banka dekontunun yerine geçer mi?', a: 'Geçmez. Konut ve işyeri kiralarının banka, PTT gibi kurumlar üzerinden ödenmesi için yasal zorunluluklar vardır. Makbuzu dekontla birlikte saklayın.' },
    { q: 'Her ay yeniden doldurmam gerekir mi?', a: 'Bu sayfada evet. Kiranet hesabı açarsanız kiracı ve kira bilgisi bir kez girilir, ödeme işaretlendiğinde makbuz hazır gelir.' },
] as const;
