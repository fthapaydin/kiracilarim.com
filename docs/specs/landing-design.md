# Spec: Tanıtım sayfası tasarım sistemi

Durum: uygulandı · İçerik ve davranış: [landing-page.md](landing-page.md) · Kod: `src/pages/landing/`

Bu belge tanıtım sayfasının nasıl görüneceğini tanımlar: renk, yazı, boşluk ve köşe değerleri (token'lar) ile bunları kullanan bileşenler. Sayfaya yeni bir görsel öğe eklenecekse önce burada tanımlanır; kodda yalnızca buradaki token'lar ve bileşenler kullanılır.

## 1. Dosya düzeni

| Dosya | İçerik | Kural |
|---|---|---|
| `design.ts` | Token'lar (Tailwind sınıf dizileri) | Sayfadaki her renk, yazı boyutu, boşluk ve köşe buradan gelir. |
| `components/primitives.tsx` | `Container`, `Section`, `SectionHeader`, `Heading`, `Text`, `Button`, `Card`, `NumberLabel`, `PointList` | Token dışında değer içermez. |
| `components/sections.tsx` | Bölüm bileşenleri: `Nav`, `Hero`, `Steps`, `Highlights`, `Tools`, `Plans`, `FaqSection`, `Contact`, `Footer` | Yerleşim (grid, flex) burada yapılır; renk, yazı ve boşluk yalnızca token'dan. Metin `content.ts`'den gelir. |
| `components/mockups.tsx` | Telefon ve ekran örnekleri | Uygulama ekranının küçültülmüş kopyasıdır; §6'daki istisnalar yalnızca burada geçerlidir. |
| `components/Faq.tsx` | SSS akordeonu | Davranış: landing-page.md D1. |
| `content.ts` | Bütün metinler ve bağlantılar | Bileşenlerde metin yazılmaz (örnek ekran verisi hariç). |
| `index.tsx` | Bölümlerin sırası | Yalnızca bileşen dizer; `className` ile renk, boyut ya da boşluk vermez. |

## 2. Renk

Bütün renkler projenin `@theme` değişkenlerinden (`src/index.css`) gelir. Onaltılık renk kodu (`#...`) landing klasöründe kullanılmaz.

### 2.1 Eklenen token

| Token | Değer | Neden |
|---|---|---|
| `--color-app-primary-ink` | `#0A6AA8` | Marka mavisi `#1DA1F2` beyazla 2.83:1 kontrast veriyor (WCAG AA için 4.5:1 gerekir). Açık temada mavi yazı ve beyaz yazılı dolu mavi yüzeyler bu tonla yapılır: beyaz üzerinde 5.77:1, `surface-light` üzerinde 5.22:1. |

### 2.2 Anlamlar

| Anlam | Açık tema | Koyu tema | Kontrast (açık / koyu) |
|---|---|---|---|
| `fg` ana yazı | `app-surface-onLight` | `app-surface-onDark` | 18.1 / 15.4 |
| `muted` ikincil yazı | `app-light-muted` | `app-dark-muted` | 6.07 / 5.71 |
| `accent` vurgu yazısı, bağlantı | `app-primary-ink` | `app-primary` | 5.77 / 6.68 |
| `page` sayfa zemini | beyaz | `app-surface-dark` | – |
| `soft` ikinci zemin (ekran örneği zemini, araçlar bölümü) | `app-surface-light` | `app-dark-variant` | – |
| `raised` kart | beyaz | `app-dark-variant` | – |
| `inverse` koyu blok | `app-surface-dark` | `app-dark-elevated` | – |
| `brand` dolu mavi yüzey | `app-primary-ink` | `app-primary-ink` | beyaz yazı 5.77 |
| `line` kenar | `app-light-border` | `app-dark-border` | – |

Kural: ikincil yazı her zaman `muted`'dır; daha soluk bir yazı rengi yoktur (`app-*-subtle` 2.86:1 verdiği için metinde kullanılmaz).

## 3. Yazı

Yazı tipi projenin genel yazı tipidir (Ubuntu). Kalınlık en fazla `font-medium`.

| Token | Boyut (mobil → masaüstü) | Satır | Kullanım |
|---|---|---|---|
| `display` | 36 → 48 → 56 px | 1.08 | Yalnızca sayfa başlığı (`h1`) |
| `h2` | 28 → 38 px | 1.2 | Bölüm başlığı |
| `h3` | 22 → 28 px | 1.2 | Öne çıkan özellik başlığı |
| `title` | 17 px | 1.4 | Kart, adım ve soru başlığı |
| `lead` | 17 → 19 px | 1.65 | Giriş paragrafı |
| `body` | 15.5 px | 1.65 | Paragraf ve liste |
| `small` | 13.5 px | 1.5 | Not, alt bilgi, menü |
| `label` | 13 px, medium | 1.4 | Numara etiketi ("01 · Ödeme takibi") |
| `step` | 28 px, medium, eşit genişlikte rakam | 1 | Adım numarası (01–04), `accent` renginde |

## 4. Boşluk, genişlik, köşe

| Token | Değer |
|---|---|
| `container` | en fazla 1152 px (`max-w-6xl`), yan boşluk 16 → 24 px |
| `section` | dikey 24 → 32 px; iki bölüm arası en fazla 64 px (56 px'lik değer bölümler arasında 112 px bırakıyordu, hâlâ fazlaydı) |
| `heroTop` | giriş bölümü üstü 96 → 112 px (64 px menü dahil) |
| `heroBottom` | giriş bölümü altı 24 → 32 px |
| `stack` | öne çıkan satırlar arası 40 → 48 px |
| `sectionHeader` | başlık bloğu altı 24 → 32 px, en fazla 672 px genişlik |
| `gap` | kart ızgarası 16 → 20 px |
| `radius.control` | 12 px — düğme |
| `radius.card` | 16 px — kart, ekran örneği çerçevesi |
| `radius.panel` | 24 px — ekran örneği zemini, koyu blok |

## 5. Bileşenler

| Bileşen | Özellikler | Görünüm kuralı |
|---|---|---|
| `Section` | `id?`, `tone: 'page' \| 'soft'` | `section` dikey boşluğu ve `container` her zaman uygulanır. Tam genişlikte dolu mavi bant kullanılmaz (koyu temada sayfadan kopuk, ağır bir blok gibi duruyordu). |
| `StepList` | `items` | Zeminsiz, alt alta satırlar; satırlar arasında ve listenin üstünde 1 px `line` çizgi. Her satırda solda `step` numarası (01–04), sağda `title` ve `muted` `body`; 768 px ve üstünde başlık ile açıklama yan yana iki sütundur. Daire, panel ve kart kullanılmaz. |
| `SectionHeader` | `title`, `intro?` | `h2` + `lead` değil `body` boyutunda `muted` açıklama. |
| `Heading` | `level: 1 \| 2 \| 3`, `as?` | `display` / `h2` / `h3`. |
| `Text` | `size: 'lead' \| 'body' \| 'small'`, `tone: 'fg' \| 'muted' \| 'accent'` | – |
| `Button` | `variant: 'primary' \| 'secondary' \| 'inverse'`, `href` (dış) ya da `to` (iç) | Yükseklik 48 px, `radius.control`, `body` boyutunda medium yazı. `primary`: `brand` zemin, beyaz yazı. `secondary`: `line` kenarlı, şeffaf. `inverse`: koyu blok içinde beyaz zemin, `fg` yazı. Dış bağlantı yeni sekmede, `noopener noreferrer`. |
| `Card` | `accent?: boolean` | `raised` zemin, `line` kenar, `radius.card`, 24 px iç boşluk. `accent` ise üst kenar 4 px `brand`. |
| `NumberLabel` | `n`, `text` | `label` boyutunda `accent` renkte "01 · Metin". |
| `PointList` | `items` | Her madde solda 2 px `accent` çizgi, `body` boyutu. İşaret ya da ikon yok. |
| `Faq` | `items` | Satırlar `line` ile ayrılır; açık soru `accent` renk; sağda "+" / "−". |

İkon yoktur (landing-page.md K1). Vurgu yalnızca şu araçlarla yapılır: renk (`accent`, `brand`), numara (`NumberLabel`, `StepList`), çizgi (`PointList`, `Card accent`) ve ekran örnekleri.

## 6. Ekran örnekleri için istisnalar (`mockups.tsx`)

Ekran örnekleri uygulamanın küçültülmüş görüntüsüdür:

- Yazı boyutu 9–13 px olabilir ve keyfi değer (`text-[11px]`) kullanılabilir.
- Durum renkleri uygulamadakiyle aynıdır (`app-semantic-success`, `-error`, `app-primary`, amber). Bunlar küçük rozetlerde %12 zemin üzerinde kullanılır; kontrast kuralı ekran örneğinin içi için aranmaz.
- Onaltılık renk kodu burada da kullanılmaz.

## 7. Kabul kriterleri

- [x] DK1 · `design.ts` ve `mockups.tsx` dışındaki landing dosyalarında `text-[`, `leading-[`, `tracking-[` keyfi değeri yoktur.
- [x] DK2 · Landing klasöründe onaltılık renk kodu (`#` ile başlayan renk) yoktur.
- [x] DK3 · `index.tsx` içinde `className` yoktur; sayfa yalnızca bileşenlerden kurulur.
- [x] DK4 · Bütün düğmeler `Button` bileşeniyle çizilir; sayfadaki düğme görünümlü bağlantıların yüksekliği 48 px'tir.
- [x] DK5 · 1366 px'te her `Section` için üst ve alt iç boşluk 32 px, giriş bölümünün altı 32 px; iki bölümün içeriği arasındaki boşluk 64 px'i geçmez.
- [x] DK9 · 1366 px'te adımlar bölümü iki sütundur: solda başlık, kısa açıklama ve indirme butonu, sağda dört satırlık liste. Adım numaraları aynı hizadadır; bölümde daire, panel ya da kart yoktur. 375 px'te hepsi alt alta gelir ve taşma olmaz.
- [x] DK6 · Metin kontrastı: sayfadaki `muted` ve `accent` yazıların zeminle kontrastı açık ve koyu temada en az 4.5:1 (ekran örnekleri hariç).
- [x] DK7 · Metinlerin tamamı `content.ts` içindedir; `primitives.tsx` ve `Faq.tsx` metin içermez.
- [x] DK8 · landing-page.md'deki KK1–KK11 hâlâ sağlanır.
