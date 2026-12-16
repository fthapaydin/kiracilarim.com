// Spec: docs/specs/landing-page.md — update the spec before changing this page.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '@/hooks';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import { PATHS } from '@/routes/paths';
import { useTheme } from '@/components/ThemeProvider';
import { subscriptionService } from '@/features/subscription/service';

const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.fatalsoft.kiratakip&hl=tr';
const CONTACT_EMAIL = 'fatalsoft.inc@gmail.com';
const PRIVACY_URL = 'https://kiracilarim.com/gizlilik-politikasi';

// ─── Shared styles ────────────────────────────────────────────────────────────
const container = 'max-w-6xl mx-auto px-4 sm:px-6';
const h2 = 'text-[28px] md:text-[38px] font-medium leading-tight tracking-tight';
const muted = 'text-[#0F1117]/60 dark:text-white/60';
const faint = 'text-[#0F1117]/45 dark:text-white/45';
const card = 'rounded-2xl border border-black/[0.07] dark:border-white/[0.08] bg-white dark:bg-app-dark-variant';
const softBg = 'bg-app-surface-light dark:bg-black/25';
const primaryBtn = 'inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-[15px] font-medium text-white bg-app-primary hover:bg-app-primary-variant transition-colors';
const secondaryBtn = 'inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-[15px] font-medium border border-black/[0.12] dark:border-white/[0.14] hover:bg-black/[0.03] dark:hover:bg-white/[0.05] transition-colors';

const toneClass: Record<string, string> = {
    success: 'bg-app-semantic-success/12 text-app-semantic-success',
    error: 'bg-app-semantic-error/12 text-app-semantic-error',
    warning: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
    info: 'bg-app-primary/12 text-app-primary',
};

function PlayLink({ className, children = 'Google Play’den indir' }: { className?: string; children?: React.ReactNode }) {
    return (
        <a href={PLAY_URL} target="_blank" rel="noopener noreferrer" className={cn(primaryBtn, className)}>
            {children}
        </a>
    );
}

// ─── Screen examples (sample data) ────────────────────────────────────────────
const sampleTenants = [
    { name: 'Daire 3 · Kat 2', person: 'Örnek Kiracı A', amount: '18.500 ₺', status: 'Ödendi', tone: 'success' },
    { name: 'Dükkan · Zemin', person: 'Örnek Kiracı B', amount: '27.000 ₺', status: '5 gün gecikti', tone: 'error' },
    { name: 'Daire 7 · Kat 4', person: 'Örnek Kiracı C', amount: '16.000 ₺', status: '3 gün kaldı', tone: 'warning' },
    { name: 'Daire 1 · Bahçe', person: 'Örnek Kiracı D', amount: '21.250 ₺', status: 'Kısmi', tone: 'info' },
] as const;

function PhoneMockup() {
    return (
        <div className="mx-auto w-[280px] sm:w-[300px]">
            <div className="rounded-[40px] p-2.5 bg-[#0F1117] dark:bg-[#232735] shadow-xl shadow-black/15">
                <div className="rounded-[32px] overflow-hidden bg-app-surface-light dark:bg-app-surface-dark">
                    <div className="flex items-center justify-between px-6 pt-3 pb-2 text-[10px] text-[#0F1117]/60 dark:text-white/60">
                        <span>09:41</span>
                        <span className="w-16 h-4 rounded-full bg-[#0F1117] dark:bg-black" />
                        <span>%82</span>
                    </div>
                    <div className="px-5 pt-2 pb-4">
                        <p className="text-[11px] text-[#0F1117]/50 dark:text-white/50">Bu ay tahsil edilen</p>
                        <p className="text-[24px] font-medium text-[#0F1117] dark:text-white tracking-tight">39.750 ₺</p>
                        <div className="mt-3 h-1.5 rounded-full bg-black/[0.06] dark:bg-white/10 overflow-hidden">
                            <div className="h-full w-[48%] rounded-full bg-app-primary" />
                        </div>
                        <div className="mt-2 flex justify-between text-[10px] text-[#0F1117]/50 dark:text-white/50">
                            <span>Beklenen 82.750 ₺</span>
                            <span className="text-app-semantic-error">1 gecikme</span>
                        </div>
                    </div>
                    <div className="px-3 pb-4 space-y-2">
                        {sampleTenants.map((t) => (
                            <div key={t.name} className="flex items-center gap-3 rounded-2xl bg-white dark:bg-app-dark-variant px-3 py-2.5">
                                <div className="w-8 h-8 rounded-xl bg-app-primary/12 text-app-primary flex items-center justify-center text-[11px] font-medium">
                                    {t.person.slice(-1)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-[12px] font-medium text-[#0F1117] dark:text-white truncate">{t.name}</p>
                                    <p className="text-[10px] text-[#0F1117]/50 dark:text-white/50 truncate">{t.person}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[11px] font-medium text-[#0F1117] dark:text-white">{t.amount}</p>
                                    <span className={cn('inline-block mt-0.5 px-1.5 py-0.5 rounded-md text-[9px]', toneClass[t.tone])}>
                                        {t.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-4 border-t border-black/[0.06] dark:border-white/[0.07] py-2.5 text-[9px] text-center text-[#0F1117]/45 dark:text-white/45">
                        <span className="text-app-primary">Kiracılar</span>
                        <span>Mülkler</span>
                        <span>Hizmetler</span>
                        <span>Ayarlar</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function MockFrame({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className={cn(card, 'p-5 md:p-6 shadow-sm')}>
            <p className={cn('text-[12px] mb-4', faint)}>{title}</p>
            {children}
        </div>
    );
}

function PaymentPlanMock() {
    const rows = [
        { m: 'Ocak 2026', v: '18.500 ₺', s: 'Ödendi', tone: 'success' },
        { m: 'Şubat 2026', v: '18.500 ₺', s: 'Ödendi', tone: 'success' },
        { m: 'Mart 2026', v: '9.000 / 18.500 ₺', s: 'Kısmi', tone: 'info' },
        { m: 'Nisan 2026', v: '18.500 ₺', s: 'Bekliyor', tone: 'warning' },
    ];
    return (
        <MockFrame title="Daire 3 · ödeme planı">
            <div className="space-y-2">
                {rows.map((r) => (
                    <div key={r.m} className="flex items-center justify-between gap-3 rounded-xl bg-app-surface-light dark:bg-app-surface-dark px-3.5 py-2.5">
                        <span className="text-[13px] text-[#0F1117]/70 dark:text-white/70">{r.m}</span>
                        <span className="flex items-center gap-2">
                            <span className="text-[13px] font-medium">{r.v}</span>
                            <span className={cn('px-2 py-0.5 rounded-md text-[11px]', toneClass[r.tone])}>{r.s}</span>
                        </span>
                    </div>
                ))}
            </div>
        </MockFrame>
    );
}

function RemindersMock() {
    const items = [
        { t: 'Kira Ödeme Hatırlatması', d: 'Daire 7 için ödeme 3 gün sonra.', c: 'border-app-primary' },
        { t: 'Gecikmiş Aidat Ödemesi', d: 'Daire 3 aidatı ödenmedi.', c: 'border-app-semantic-error' },
        { t: 'Kira Artışı Zamanı', d: 'Dükkan sözleşmesi 30 gün sonra yeni yılına giriyor.', c: 'border-amber-500' },
    ];
    return (
        <MockFrame title="Bildirimler">
            <div className="space-y-2">
                {items.map((i) => (
                    <div key={i.t} className={cn('rounded-xl bg-app-surface-light dark:bg-app-surface-dark px-3.5 py-2.5 border-l-4', i.c)}>
                        <p className="text-[13px] font-medium">{i.t}</p>
                        <p className={cn('text-[12px] mt-0.5', muted)}>{i.d}</p>
                    </div>
                ))}
            </div>
        </MockFrame>
    );
}

function ExpensesMock() {
    const bars = [
        { l: 'Tahsil edilen kira', v: 100, a: '222.000 ₺', c: 'bg-app-primary' },
        { l: 'Giderler', v: 18, a: '39.400 ₺', c: 'bg-app-semantic-error/80' },
        { l: 'Net', v: 82, a: '182.600 ₺', c: 'bg-app-semantic-success' },
    ];
    const expenses = ['Aidat', 'Bakım-onarım', 'Emlak vergisi', 'DASK'];
    return (
        <MockFrame title="2026 · Dükkan · gelir ve gider">
            <div className="space-y-4">
                {bars.map((b) => (
                    <div key={b.l}>
                        <div className="flex justify-between text-[12.5px] mb-1.5">
                            <span className="text-[#0F1117]/65 dark:text-white/65">{b.l}</span>
                            <span className="font-medium">{b.a}</span>
                        </div>
                        <div className="h-2 rounded-full bg-black/[0.05] dark:bg-white/[0.07] overflow-hidden">
                            <div className={cn('h-full rounded-full', b.c)} style={{ width: `${b.v}%` }} />
                        </div>
                    </div>
                ))}
            </div>
            <div className="flex flex-wrap gap-1.5 mt-5">
                {expenses.map((e) => (
                    <span key={e} className="px-2.5 py-1 rounded-md text-[11.5px] bg-black/[0.04] dark:bg-white/[0.06] text-[#0F1117]/65 dark:text-white/65">{e}</span>
                ))}
            </div>
        </MockFrame>
    );
}

function InviteMock() {
    return (
        <MockFrame title="Kiracıyı davet et">
            <div className="rounded-xl bg-app-surface-light dark:bg-app-surface-dark px-4 py-5 text-center">
                <p className={cn('text-[12px] mb-2', muted)}>Davet kodu</p>
                <p className="text-[26px] font-medium tracking-[0.25em] text-app-primary">K7RM4PQX</p>
                <p className={cn('text-[12px] mt-2', faint)}>7 gün geçerli · tek kullanımlık</p>
            </div>
            <div className="mt-3 rounded-xl border border-dashed border-black/[0.12] dark:border-white/[0.14] px-4 py-3 text-[12.5px]">
                <span className="font-medium">Kiracının ekranında:</span>{' '}
                <span className={muted}>kira tutarı, ödeme planı ve ödenen aylar. Değiştiremez, yalnızca görür.</span>
            </div>
        </MockFrame>
    );
}

// ─── Content ──────────────────────────────────────────────────────────────────
const steps = [
    { title: 'Uygulamayı indirin', desc: 'Google Play’den indirip e-posta adresinizle hesap açın.' },
    { title: 'Mülk ve kiracı ekleyin', desc: 'Kira tutarı, başlangıç tarihi ve süreyi girin; ödeme planı buna göre oluşur.' },
    { title: 'Ödemeleri işaretleyin', desc: 'Kira geldikçe işaretleyin. Geciken ödeme olursa bildirim gelir.' },
    { title: 'İsterseniz paylaşın', desc: 'Kiracınızı davet koduyla bağlayın ya da bilgisayardan web paneline girin.' },
];

const highlights = [
    {
        label: 'Ödeme takibi',
        title: 'Her kiracının ödeme planı kendiliğinden çıkar',
        text: 'Kira tutarını ve sözleşme süresini bir kez girersiniz, aylık taksitler oluşur. Gelen kirayı işaretlersiniz; eksik ödenen ay "kısmi" olarak kalır, birden fazla ayı tek seferde tahsil edebilirsiniz.',
        points: ['Kısmi ödeme ve kalan tutar', 'Birden fazla ayı birlikte tahsil etme', 'Makbuzu WhatsApp ile gönderme'],
        mock: <PaymentPlanMock />,
    },
    {
        label: 'Hatırlatmalar',
        title: 'Geciken ödemeyi aklınızda tutmanız gerekmez',
        text: 'Ödeme günü yaklaştığında ve geçtiğinde telefonunuza bildirim gelir. Aidat ödemeleri, sözleşme yenileme ve sözleşme yılı dolmadan kira artışı için de haber verilir.',
        points: ['Yaklaşan ve geciken kira', 'Yaklaşan ve geciken aidat', 'Sözleşme yenileme ve kira artışı zamanı'],
        mock: <RemindersMock />,
    },
    {
        label: 'Gelir ve gider',
        title: 'Hangi mülkün ne kazandırdığını görün',
        text: 'Aidat, bakım-onarım, emlak vergisi, DASK ve faturaları mülke göre kaydedersiniz. Tahsil edilen kiradan düşülür, yıl sonunda net tutar hazır olur.',
        points: ['Mülk bazında yıllık net kazanç', 'Tahsilat oranı ve geciken alacak grafikleri', 'Portföyün A4 PDF raporu'],
        mock: <ExpensesMock />,
    },
    {
        label: 'Kiracı hesabı',
        title: 'Kiracınız da kendi telefonundan görsün',
        text: 'Kiracı detayından tek kullanımlık bir davet kodu oluşturup kiracınıza gönderirsiniz. Kiracınız bu kodla kendi hesabından kaydını ve ödemelerini görür; hiçbir şeyi değiştiremez.',
        points: ['8 karakterlik kod, 7 gün geçerli', 'Kiracı yalnızca görür', 'Kiracının uygulamayı kullanması zorunlu değil'],
        mock: <InviteMock />,
    },
];

const tools = [
    { title: 'Sözleşme ve belgeler', text: 'Kira sözleşmesini PDF olarak hazırlayın; tapu ve diğer belgeleri kiracıya bağlı saklayın. Teslimde fotoğraflı ve imzalı tutanak çıkarın.' },
    { title: 'Kira artışı hesaplayıcı', text: 'Sözleşme yenilenirken yeni kirayı TÜFE ya da kendi belirlediğiniz oranla hesaplayın.' },
    { title: 'Beyan asistanı', text: 'Yıl içindeki tahsilatlarınızdan istisna ve gider yöntemine göre tahmini kira geliri vergisini görün.' },
    { title: 'Web paneli', text: 'Aynı hesapla bilgisayardan girip kiracıları, ödemeleri ve raporları geniş ekranda inceleyin.' },
    { title: 'Gizlilik ve kilit', text: 'Tutarları ekranda gizleyin, uygulamayı parmak izi, yüz tanıma ya da PIN ile kilitleyin. Hesabınızı ve verinizi uygulamadan silebilirsiniz.' },
];

const faqs = [
    {
        q: 'Uygulama ücretli mi?',
        a: 'Android uygulaması ücretsiz indirilir ve ücretsiz paketle kullanılabilir. Daha fazla kiracı, raporlar ve reklamsız kullanım için uygulama içinden yıllık paket alınabilir.',
    },
    {
        q: 'iPhone sürümü var mı?',
        a: 'Henüz yok, uygulama şimdilik yalnızca Google Play’de. iPhone kullanıyorsanız web panelinden giriş yapabilirsiniz.',
    },
    {
        q: 'Hatırlatmalar ne zaman geliyor?',
        a: 'Kira ve aidat ödemesi yaklaştığında ve vadesi geçtiğinde, sözleşmenin yenileme zamanında ve sözleşme yılı dolmadan önce kira artışı için telefonunuza bildirim gönderilir.',
    },
    {
        q: 'Kiracımın da uygulamayı kullanması gerekiyor mu?',
        a: 'Hayır. Takibi tek başınıza yapabilirsiniz. İsterseniz kiracı detayından bir davet kodu paylaşırsınız; kiracınız bu kodla kendi kaydını ve ödemelerini görür ama değiştiremez.',
    },
    {
        q: 'Web paneli ile mobil uygulama aynı hesap mı?',
        a: 'Evet. Uygulamada açtığınız hesapla web paneline girersiniz, kiracılar ve ödemeler iki tarafta da aynıdır.',
    },
    {
        q: 'Beyan asistanının hesapladığı vergi kesin mi?',
        a: 'Hayır, tahmini bir tutardır. Beyannameniz için bir mali müşavire danışmanızı öneririz.',
    },
    {
        q: 'Hesabımı silersem verilerim ne olur?',
        a: 'Ayarlar bölümünden hesabınızı sildiğinizde kiracı, ödeme, gider ve belge kayıtlarınızın tamamı kalıcı olarak silinir.',
    },
];

// ─── FAQ (spec D1: at most one answer open) ───────────────────────────────────
function FaqItem({ q, a, open, onToggle, id }: {
    q: string; a: string; open: boolean; onToggle: () => void; id: string;
}) {
    return (
        <div className="border-b border-black/[0.08] dark:border-white/[0.09]">
            <h3>
                <button
                    type="button"
                    onClick={onToggle}
                    aria-expanded={open}
                    aria-controls={id}
                    className="w-full flex items-center justify-between gap-4 py-4 text-left"
                >
                    <span className={cn('text-[15.5px] font-medium', open && 'text-app-primary')}>{q}</span>
                    <span aria-hidden="true" className={cn('w-6 text-center text-[20px] leading-none shrink-0', faint)}>
                        {open ? '−' : '+'}
                    </span>
                </button>
            </h3>
            <div id={id} role="region" hidden={!open} className={cn('pb-5 pr-8 text-[15px] leading-relaxed', muted)}>
                {a}
            </div>
        </div>
    );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function LandingPage() {
    usePageTitle('Kira ve kiracı takibi');
    const { theme, toggleTheme } = useTheme();
    const [billingCycle, setBillingCycle] = useState<'month' | 'year'>('year');
    const [openFaq, setOpenFaq] = useState<number | null>(null);

    const { data: plans = [], isLoading: isLoadingPlans, isError: isPlansError } = useQuery({
        queryKey: ['subscription-plans-public'],
        queryFn: () => subscriptionService.getPlans(),
        retry: 1,
    });

    const cycles = useMemo(
        () => (['month', 'year'] as const).filter((c) => plans.some((p) => p.duration_unit === c)),
        [plans]
    );
    const activeCycle = cycles.includes(billingCycle) ? billingCycle : cycles[0];
    const displayedPlans = plans.filter((p) => p.duration_unit === activeCycle);
    // Spec D2: hide the section and its menu link when the list cannot be loaded.
    const showPlans = !isPlansError && (isLoadingPlans || plans.length > 0);

    const navLink = 'text-[14px] text-[#0F1117]/60 hover:text-[#0F1117] dark:text-white/60 dark:hover:text-white transition-colors';

    return (
        <div className="min-h-screen bg-white dark:bg-app-surface-dark text-[#0F1117] dark:text-white font-sans antialiased overflow-x-hidden">
            {/* ── 1. Menu ── */}
            <nav className="fixed top-0 inset-x-0 z-50 bg-white/90 dark:bg-app-surface-dark/90 backdrop-blur border-b border-black/[0.06] dark:border-white/[0.06]">
                <div className={cn(container, 'h-16 flex items-center justify-between gap-3')}>
                    <a href="#top" className="flex items-center gap-2.5 shrink-0">
                        <img src="/assets/images/app_icon.png" alt="" className="w-8 h-8 rounded-xl object-cover" />
                        <span className="text-[17px] font-medium">Kiranet</span>
                    </a>

                    <div className="hidden lg:flex items-center gap-7">
                        <a href="#baslarken" className={navLink}>Nasıl başlanır</a>
                        <a href="#ozellikler" className={navLink}>Özellikler</a>
                        {showPlans && <a href="#paketler" className={navLink}>Paketler</a>}
                        <a href="#sss" className={navLink}>SSS</a>
                        <a href="#iletisim" className={navLink}>İletişim</a>
                    </div>

                    <div className="flex items-center gap-1 sm:gap-2">
                        <button
                            type="button"
                            onClick={toggleTheme}
                            className="hidden sm:inline-flex text-[13px] px-3 py-2 rounded-lg text-[#0F1117]/60 hover:bg-black/[0.05] dark:text-white/60 dark:hover:bg-white/[0.08] transition-colors"
                        >
                            {theme === 'dark' ? 'Açık tema' : 'Koyu tema'}
                        </button>
                        <Link to={PATHS.LOGIN} className="text-[14px] font-medium text-[#0F1117]/70 hover:text-[#0F1117] dark:text-white/70 dark:hover:text-white px-2.5 sm:px-3 py-2 transition-colors">
                            Giriş yap
                        </Link>
                        <a
                            href={PLAY_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[13px] sm:text-[14px] font-medium text-white bg-app-primary hover:bg-app-primary-variant px-3.5 sm:px-4 py-2 rounded-lg transition-colors"
                        >
                            Uygulamayı indir
                        </a>
                    </div>
                </div>
            </nav>

            {/* ── 2. Hero ── */}
            <section id="top" className="pt-28 md:pt-36 pb-16 md:pb-24">
                <div className={cn(container, 'grid lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-10 items-center')}>
                    <div className="text-center lg:text-left">
                        <p className="text-[14px] font-medium text-app-primary mb-4">Ev sahipleri için kira takip uygulaması</p>
                        <h1 className="text-[36px] sm:text-[48px] lg:text-[56px] font-medium leading-[1.08] tracking-tight mb-6">
                            Kiralarınızı ve kiracılarınızı tek yerden takip edin
                        </h1>
                        <p className={cn('text-[17px] md:text-[19px] leading-relaxed max-w-xl mx-auto lg:mx-0 mb-8', muted)}>
                            Hangi kiracı ödedi, hangisi gecikti, hangi sözleşmenin süresi doluyor; hepsi telefonunuzda.
                            Ödeme günü yaklaştığında ve geçtiğinde uygulama size bildirim gönderir.
                        </p>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 mb-5 max-w-sm sm:max-w-none mx-auto lg:mx-0">
                            <PlayLink />
                            <Link to={PATHS.LOGIN} className={secondaryBtn}>Web paneline giriş</Link>
                        </div>
                        <p className={cn('text-[13.5px]', faint)}>
                            Android uygulaması ücretsiz. iPhone’da web panelini kullanabilirsiniz.
                        </p>
                    </div>

                    <div className={cn('rounded-3xl py-10 px-4', softBg)}>
                        <PhoneMockup />
                        <p className={cn('mt-5 text-center text-[12px]', faint)}>Ekrandaki isim ve tutarlar örnektir.</p>
                    </div>
                </div>
            </section>

            {/* ── 3. Getting started ── */}
            <section id="baslarken" className="scroll-mt-16 bg-app-primary text-white py-16 md:py-20">
                <div className={container}>
                    <h2 className={cn(h2, 'mb-10 md:mb-12')}>Dört adımda başlayın</h2>
                    <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
                        {steps.map((s, i) => (
                            <li key={s.title} className="border-t border-white/30 pt-5">
                                <p className="text-[44px] font-medium leading-none text-white/40 mb-4">{String(i + 1).padStart(2, '0')}</p>
                                <h3 className="text-[17px] font-medium mb-2">{s.title}</h3>
                                <p className="text-[15px] leading-relaxed text-white/80">{s.desc}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* ── 4. Highlights ── */}
            <section id="ozellikler" className="scroll-mt-16 py-16 md:py-24">
                <div className={container}>
                    <div className="max-w-2xl mb-12 md:mb-16">
                        <h2 className={cn(h2, 'mb-4')}>Uygulamada neler var</h2>
                        <p className={cn('text-[16.5px] leading-relaxed', muted)}>
                            Konut ya da işyeri, tek daire ya da birkaç bina: kiracı, ödeme, sözleşme ve gider kayıtlarınız aynı yerde durur.
                            Aşağıdaki ekranlardaki isim ve tutarlar örnektir.
                        </p>
                    </div>

                    <div className="space-y-16 md:space-y-24">
                        {highlights.map((h, i) => (
                            <div key={h.label} className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
                                <div className={cn(i % 2 === 1 && 'lg:order-2')}>
                                    <p className="text-[13px] font-medium text-app-primary mb-3">
                                        {String(i + 1).padStart(2, '0')} · {h.label}
                                    </p>
                                    <h3 className="text-[24px] md:text-[30px] font-medium leading-tight tracking-tight mb-4">{h.title}</h3>
                                    <p className={cn('text-[16px] leading-relaxed mb-6', muted)}>{h.text}</p>
                                    <ul className="space-y-2.5">
                                        {h.points.map((p) => (
                                            <li key={p} className="pl-4 border-l-2 border-app-primary text-[15px]">{p}</li>
                                        ))}
                                    </ul>
                                </div>
                                <div className={cn('rounded-3xl p-4 sm:p-8', softBg, i % 2 === 1 && 'lg:order-1')}>
                                    {h.mock}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── 5. Other tools ── */}
            <section className={cn('py-16 md:py-24', softBg)}>
                <div className={container}>
                    <h2 className={cn(h2, 'mb-10')}>Diğer araçlar</h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                        {tools.map((t) => (
                            <div key={t.title} className={cn(card, 'p-6 border-t-4 border-t-app-primary')}>
                                <h3 className="text-[17px] font-medium mb-2">{t.title}</h3>
                                <p className={cn('text-[15px] leading-relaxed', muted)}>{t.text}</p>
                            </div>
                        ))}
                        <div className="rounded-2xl p-6 bg-[#0F1117] text-white dark:bg-white dark:text-[#0F1117] flex flex-col justify-between gap-6">
                            <p className="text-[19px] font-medium leading-snug">Hepsi aynı uygulamada, telefonda ve web’de aynı hesapla.</p>
                            <a href={PLAY_URL} target="_blank" rel="noopener noreferrer" className="self-start text-[15px] font-medium underline underline-offset-4 decoration-2 decoration-app-primary">
                                Uygulamayı indir
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── 6. Plans (from API) ── */}
            {showPlans && (
                <section id="paketler" className="scroll-mt-16 py-16 md:py-24">
                    <div className={container}>
                        <div className="max-w-2xl mb-10">
                            <h2 className={cn(h2, 'mb-4')}>Paketler</h2>
                            <p className={cn('text-[16.5px] leading-relaxed', muted)}>
                                Ücretsiz paketle başlayabilirsiniz. Daha fazla kiracı, rapor ve reklamsız kullanım için paketler uygulama içinden alınır.
                            </p>
                            {cycles.length > 1 && (
                                <div className="inline-flex p-1 gap-0.5 bg-black/[0.04] dark:bg-white/[0.06] rounded-lg mt-6">
                                    {cycles.map((cycle) => (
                                        <button
                                            key={cycle}
                                            type="button"
                                            onClick={() => setBillingCycle(cycle)}
                                            className={cn(
                                                'px-5 py-1.5 text-[13px] font-medium rounded-md transition-colors',
                                                activeCycle === cycle ? 'bg-white dark:bg-app-dark-elevated shadow-sm' : faint
                                            )}
                                        >
                                            {cycle === 'month' ? 'Aylık' : 'Yıllık'}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {isLoadingPlans ? (
                            <p className={cn('py-10 text-[15px]', faint)}>Yükleniyor…</p>
                        ) : (
                            <div className={cn('grid gap-4 md:gap-5', displayedPlans.length > 1 && 'md:grid-cols-2', displayedPlans.length > 2 && 'lg:grid-cols-3')}>
                                {displayedPlans.map((plan) => {
                                    const price = typeof plan.price === 'string' ? parseFloat(plan.price) : plan.price;
                                    const priceText = price.toLocaleString('tr-TR', { minimumFractionDigits: price % 1 ? 2 : 0, maximumFractionDigits: 2 });
                                    const planFeatures = [
                                        { label: Number(plan.max_tenants) === 0 ? 'Sınırsız kiracı' : `${plan.max_tenants} kiracıya kadar`, included: true },
                                        { label: Number(plan.max_files) === 0 ? 'Sınırsız belge' : `${plan.max_files} belge`, included: true },
                                        { label: 'Raporlar', included: plan.can_generate_reports },
                                        { label: 'Bildirimler', included: plan.can_receive_notifications },
                                        { label: 'Reklamsız', included: !plan.show_ads },
                                    ];
                                    return (
                                        <div key={plan.id} className={cn(card, 'p-6 flex flex-col')}>
                                            <h3 className="text-[18px] font-medium mb-1">{plan.name}</h3>
                                            {plan.description && <p className={cn('text-[14px] mb-2', muted)}>{plan.description}</p>}
                                            <div className="flex items-baseline gap-1 mt-2 mb-5">
                                                <span className="text-[32px] font-medium leading-none tracking-tight">{priceText} ₺</span>
                                                <span className={cn('text-[14px]', faint)}>/ {plan.duration_unit === 'month' ? 'ay' : 'yıl'}</span>
                                            </div>
                                            <ul className="space-y-2 flex-1 mb-6 text-[14px]">
                                                {planFeatures.map((f) => (
                                                    <li key={f.label} className={cn('pl-3 border-l-2', f.included ? 'border-app-primary' : 'border-transparent line-through opacity-45')}>
                                                        {f.label}
                                                    </li>
                                                ))}
                                            </ul>
                                            <a href={PLAY_URL} target="_blank" rel="noopener noreferrer" className={cn(secondaryBtn, 'py-2.5 text-[14px]')}>
                                                Uygulamadan alın
                                            </a>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* ── 7. FAQ ── */}
            <section id="sss" className={cn('scroll-mt-16 py-16 md:py-24', showPlans && 'border-t border-black/[0.06] dark:border-white/[0.06]')}>
                <div className={cn(container, 'grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16')}>
                    <div>
                        <h2 className={cn(h2, 'mb-4')}>Sık sorulan sorular</h2>
                        <p className={cn('text-[16px] leading-relaxed', muted)}>
                            Burada olmayan bir sorunuz varsa{' '}
                            <a href={`mailto:${CONTACT_EMAIL}`} className="text-app-primary hover:underline">bize yazın</a>.
                            Verilerin nasıl saklandığı ve silindiği{' '}
                            <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="text-app-primary hover:underline">gizlilik politikasında</a>{' '}
                            anlatılıyor.
                        </p>
                    </div>
                    <div className="border-t border-black/[0.08] dark:border-white/[0.09]">
                        {faqs.map((f, i) => (
                            <FaqItem
                                key={f.q}
                                id={`sss-${i}`}
                                q={f.q}
                                a={f.a}
                                open={openFaq === i}
                                onToggle={() => setOpenFaq((cur) => (cur === i ? null : i))}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* ── 8. Contact ── */}
            <section id="iletisim" className="scroll-mt-16 pb-16 md:pb-24">
                <div className={container}>
                    <div className="rounded-3xl bg-[#0F1117] dark:bg-app-dark-variant text-white p-8 md:p-12 grid md:grid-cols-[1.2fr_0.8fr] gap-8 md:gap-12 items-end">
                        <div>
                            <h2 className={cn(h2, 'mb-4')}>Bize ulaşın</h2>
                            <p className="text-[16px] leading-relaxed text-white/70 mb-6 max-w-lg">
                                Soru, öneri ya da hata bildirimi için e-posta gönderebilirsiniz. Uygulamaya giriş yaptıysanız
                                Ayarlar’daki “Destek taleplerim” bölümünden de yazabilirsiniz.
                            </p>
                            <a href={`mailto:${CONTACT_EMAIL}`} className="text-[18px] md:text-[20px] font-medium text-app-primary-muted hover:underline break-all">
                                {CONTACT_EMAIL}
                            </a>
                        </div>
                        <div className="md:text-right">
                            <p className="text-[15px] text-white/70 mb-4">Denemek için uygulamayı indirin.</p>
                            <PlayLink />
                        </div>
                    </div>
                </div>
            </section>

            {/* ── 9. Footer ── */}
            <footer className="border-t border-black/[0.06] dark:border-white/[0.06] py-8">
                <div className={cn(container, 'flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left')}>
                    <div className="flex items-center gap-2.5">
                        <img src="/assets/images/app_icon.png" alt="" className="w-6 h-6 rounded-md object-cover" />
                        <span className="text-[14px] font-medium">Kiranet</span>
                        <span className={cn('text-[13px] ml-1', faint)}>© {new Date().getFullYear()} FatalSoft</span>
                    </div>
                    <div className={cn('flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px]', muted)}>
                        <a href={PLAY_URL} target="_blank" rel="noopener noreferrer" className="hover:text-app-primary transition-colors">Google Play</a>
                        <Link to={PATHS.LOGIN} className="hover:text-app-primary transition-colors">Web paneli</Link>
                        <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-app-primary transition-colors">İletişim</a>
                        <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="hover:text-app-primary transition-colors">Gizlilik politikası</a>
                        <button type="button" onClick={toggleTheme} className="sm:hidden hover:text-app-primary transition-colors">
                            {theme === 'dark' ? 'Açık tema' : 'Koyu tema'}
                        </button>
                    </div>
                </div>
            </footer>
        </div>
    );
}
