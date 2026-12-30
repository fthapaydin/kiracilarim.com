// All copy and links of the landing page. Spec: docs/specs/landing-page.md (content), landing-design.md §1.
// Features are checked against the mobile app and the API; see the "Özellik metinlerinin kaynağı" table in the spec.

export const links = {
    play: 'https://play.google.com/store/apps/details?id=com.fatalsoft.kiratakip&hl=tr',
    email: 'fatalsoft.inc@gmail.com',
    privacy: '/gizlilik-politikasi/',
} as const;

export const brand = { name: 'Kiranet', owner: 'FatalSoft', logo: '/logo-192.png' } as const;

export const nav = {
    sections: [
        { id: 'baslarken', label: 'Nasıl başlanır' },
        { id: 'ozellikler', label: 'Özellikler' },
        { id: 'paketler', label: 'Paketler' },
        { id: 'sss', label: 'SSS' },
        { id: 'iletisim', label: 'İletişim' },
    ],
    themeToLight: 'Açık tema',
    themeToDark: 'Koyu tema',
    login: 'Giriş yap',
    download: 'Uygulamayı indir',
} as const;

export const hero = {
    kicker: 'Ev sahipleri için kira takip uygulaması',
    title: 'Kiralarınızı ve kiracılarınızı tek yerden takip edin',
    text: 'Hangi kiracı ödedi, hangisi gecikti, hangi sözleşmenin süresi doluyor; hepsi telefonunuzda. Ödeme günü yaklaştığında ve geçtiğinde uygulama size bildirim gönderir.',
    primary: 'Google Play’den indir',
    secondary: 'Web paneline giriş',
    note: 'Android uygulaması ücretsiz. iPhone’da web panelini kullanabilirsiniz.',
    sampleNote: 'Ekrandaki isim ve tutarlar örnektir.',
} as const;

export const steps = {
    title: 'Nasıl başlanır',
    intro: 'İlk kiracınızı eklediğinizde ödeme planı kendiliğinden oluşur. Gerisi kira geldikçe işaretlemekten ibaret.',
    cta: 'Google Play’den indir',
    items: [
        { title: 'Uygulamayı indirin', text: 'Google Play’den indirip e-posta adresinizle hesap açın.' },
        { title: 'Mülk ve kiracı ekleyin', text: 'Kira tutarı, başlangıç tarihi ve süreyi girin; ödeme planı buna göre oluşur.' },
        { title: 'Ödemeleri işaretleyin', text: 'Kira geldikçe işaretleyin. Geciken ödeme olursa bildirim gelir.' },
        { title: 'İsterseniz paylaşın', text: 'Kiracınızı davet koduyla bağlayın ya da bilgisayardan web paneline girin.' },
    ],
} as const;

export type MockKey = 'payments' | 'reminders' | 'expenses' | 'invite';

export const highlights = {
    title: 'Uygulamada neler var',
    intro: 'Konut ya da işyeri, tek daire ya da birkaç bina: kiracı, ödeme, sözleşme ve gider kayıtlarınız aynı yerde durur. Aşağıdaki ekranlardaki isim ve tutarlar örnektir.',
    items: [
        {
            label: 'Ödeme takibi',
            title: 'Her kiracının ödeme planı kendiliğinden çıkar',
            text: 'Kira tutarını ve sözleşme süresini bir kez girersiniz, aylık taksitler oluşur. Gelen kirayı işaretlersiniz; eksik ödenen ay “kısmi” olarak kalır, birden fazla ayı tek seferde tahsil edebilirsiniz.',
            points: ['Kısmi ödeme ve kalan tutar', 'Birden fazla ayı birlikte tahsil etme', 'Makbuzu WhatsApp ile gönderme'],
            mock: 'payments',
        },
        {
            label: 'Hatırlatmalar',
            title: 'Geciken ödemeyi aklınızda tutmanız gerekmez',
            text: 'Ödeme günü yaklaştığında ve geçtiğinde telefonunuza bildirim gelir. Aidat ödemeleri, sözleşme yenileme ve sözleşme yılı dolmadan kira artışı için de haber verilir.',
            points: ['Yaklaşan ve geciken kira', 'Yaklaşan ve geciken aidat', 'Sözleşme yenileme ve kira artışı zamanı'],
            mock: 'reminders',
        },
        {
            label: 'Gelir ve gider',
            title: 'Hangi mülkün ne kazandırdığını görün',
            text: 'Aidat, bakım-onarım, emlak vergisi, DASK ve faturaları mülke göre kaydedersiniz. Tahsil edilen kiradan düşülür, yıl sonunda net tutar hazır olur.',
            points: ['Mülk bazında yıllık net kazanç', 'Tahsilat oranı ve geciken alacak grafikleri', 'Portföyün A4 PDF raporu'],
            mock: 'expenses',
        },
        {
            label: 'Kiracı hesabı',
            title: 'Kiracınız da kendi telefonundan görsün',
            text: 'Kiracı detayından tek kullanımlık bir davet kodu oluşturup kiracınıza gönderirsiniz. Kiracınız bu kodla kendi hesabından kaydını ve ödemelerini görür; hiçbir şeyi değiştiremez.',
            points: ['8 karakterlik kod, 7 gün geçerli', 'Kiracı yalnızca görür', 'Kiracının uygulamayı kullanması zorunlu değil'],
            mock: 'invite',
        },
    ] as { label: string; title: string; text: string; points: string[]; mock: MockKey }[],
};

export const tools = {
    title: 'Diğer araçlar',
    items: [
        { title: 'Sözleşme ve belgeler', text: 'Kira sözleşmesini PDF olarak hazırlayın; tapu ve diğer belgeleri kiracıya bağlı saklayın. Teslimde fotoğraflı ve imzalı tutanak çıkarın.' },
        { title: 'Kira artışı hesaplayıcı', text: 'Sözleşme yenilenirken yeni kirayı TÜFE ya da kendi belirlediğiniz oranla hesaplayın.' },
        { title: 'Beyan asistanı', text: 'Yıl içindeki tahsilatlarınızdan istisna ve gider yöntemine göre tahmini kira geliri vergisini görün.' },
        { title: 'Web paneli', text: 'Aynı hesapla bilgisayardan girip kiracıları, ödemeleri ve raporları geniş ekranda inceleyin.' },
        { title: 'Gizlilik ve kilit', text: 'Tutarları ekranda gizleyin, uygulamayı parmak izi, yüz tanıma ya da PIN ile kilitleyin. Hesabınızı ve verinizi uygulamadan silebilirsiniz.' },
    ],
    closing: { text: 'Hepsi aynı uygulamada, telefonda ve web’de aynı hesapla.', cta: 'Uygulamayı indir' },
} as const;

export const plans = {
    title: 'Paketler',
    intro: 'Ücretsiz paketle başlayabilirsiniz. Daha fazla kiracı, rapor ve reklamsız kullanım için paketler uygulama içinden alınır.',
    loading: 'Yükleniyor…',
    month: 'Aylık',
    year: 'Yıllık',
    perMonth: 'ay',
    perYear: 'yıl',
    unlimitedTenants: 'Sınırsız kiracı',
    tenants: (n: number) => `${n} kiracıya kadar`,
    unlimitedFiles: 'Sınırsız belge',
    files: (n: number) => `${n} belge`,
    unlimitedProperties: 'Sınırsız mülk',
    properties: (n: number) => `${n} mülk`,
    unlimitedDues: 'Sınırsız dairede aidat takibi',
    dues: (n: number) => `${n} dairede aidat takibi`,
    reports: 'Raporlar',
    notifications: 'Bildirimler',
    noAds: 'Reklamsız',
    cta: 'Uygulamadan alın',
} as const;

export const faq = {
    title: 'Sık sorulan sorular',
    introBefore: 'Burada olmayan bir sorunuz varsa ',
    introLink: 'bize yazın',
    introMiddle: '. Verilerin nasıl saklandığı ve silindiği ',
    privacyLink: 'gizlilik politikasında',
    introAfter: ' anlatılıyor.',
    items: [
        { q: 'Uygulama ücretli mi?', a: 'Android uygulaması ücretsiz indirilir ve ücretsiz paketle kullanılabilir. Daha fazla kiracı, raporlar ve reklamsız kullanım için uygulama içinden paket alınabilir.' },
        { q: 'iPhone sürümü var mı?', a: 'Henüz yok, uygulama şimdilik yalnızca Google Play’de. iPhone kullanıyorsanız web panelinden giriş yapabilirsiniz.' },
        { q: 'Hatırlatmalar ne zaman geliyor?', a: 'Kira ve aidat ödemesi yaklaştığında ve vadesi geçtiğinde, sözleşmenin yenileme zamanında ve sözleşme yılı dolmadan önce kira artışı için telefonunuza bildirim gönderilir.' },
        { q: 'Kiracımın da uygulamayı kullanması gerekiyor mu?', a: 'Hayır. Takibi tek başınıza yapabilirsiniz. İsterseniz kiracı detayından bir davet kodu paylaşırsınız; kiracınız bu kodla kendi kaydını ve ödemelerini görür ama değiştiremez.' },
        { q: 'Web paneli ile mobil uygulama aynı hesap mı?', a: 'Evet. Uygulamada açtığınız hesapla web paneline girersiniz, kiracılar ve ödemeler iki tarafta da aynıdır.' },
        { q: 'Beyan asistanının hesapladığı vergi kesin mi?', a: 'Hayır, tahmini bir tutardır. Beyannameniz için bir mali müşavire danışmanızı öneririz.' },
        { q: 'Hesabımı silersem verilerim ne olur?', a: 'Ayarlar bölümünden hesabınızı sildiğinizde kiracı, ödeme, gider ve belge kayıtlarınızın tamamı kalıcı olarak silinir.' },
    ],
} as const;

export const contact = {
    title: 'Bize ulaşın',
    text: 'Soru, öneri ya da hata bildirimi için e-posta gönderebilirsiniz. Uygulamaya giriş yaptıysanız Ayarlar’daki “Destek taleplerim” bölümünden de yazabilirsiniz.',
    downloadNote: 'Denemek için uygulamayı indirin.',
    download: 'Google Play’den indir',
} as const;

export const footer = {
    play: 'Google Play',
    panel: 'Web paneli',
    rentIncrease: 'Kira artışı hesaplama',
    receipt: 'Kira makbuzu',
    contact: 'İletişim',
    privacy: 'Gizlilik politikası',
} as const;
