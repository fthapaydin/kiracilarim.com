import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '@/hooks';
import { useQuery } from '@tanstack/react-query';
import {
    ArrowRight,
    Bell,
    BarChart3,
    Calculator,
    Check,
    ChevronDown,
    FileText,
    Globe,
    KeyRound,
    Loader2,
    Lock,
    Mail,
    Moon,
    Sun,
    Users,
    Wallet,
    X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PATHS } from '@/routes/paths';
import { useTheme } from '@/components/ThemeProvider';
import { subscriptionService } from '@/features/subscription/service';

const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.fatalsoft.kiratakip&hl=tr';
const CONTACT_EMAIL = 'fatalsoft.inc@gmail.com';
const PRIVACY_URL = 'https://kiracilarim.com/gizlilik-politikasi';

// ─── Shared styles ────────────────────────────────────────────────────────────
const sectionTitle = 'text-[28px] md:text-[36px] font-medium leading-tight tracking-tight text-[#0F1117] dark:text-white';
const muted = 'text-[#0F1117]/60 dark:text-white/60';
const card = 'rounded-2xl border border-black/[0.07] dark:border-white/[0.08] bg-white dark:bg-app-dark-variant';
const sectionWrap = 'px-4 sm:px-6 py-16 md:py-24 border-t border-black/[0.06] dark:border-white/[0.06] scroll-mt-16';

// ─── Google Play button ───────────────────────────────────────────────────────
function PlayStoreButton({ className }: { className?: string }) {
    return (
        <a
            href={PLAY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
                'inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-[#0F1117] text-white dark:bg-white dark:text-[#0F1117] hover:opacity-90 transition-opacity',
                className
            )}
        >
            <svg className="w-6 h-6 fill-current" viewBox="0 0 512 512" aria-hidden="true">
                <path d="M325.3 234.3L104.6 13l280.8 161.2-60.1 60.1zM47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3l256.6-256.6L47 0zm425.2 225.6l-58.9-34.1-65.7 64.5 65.7 64.5 60.1-34.1c18-14.3 18-46.5-1.2-60.8zM104.6 499l280.8-161.2-60.1-60.1L104.6 499z" />
            </svg>
            <span className="flex flex-col items-start leading-none">
                <span className="text-[10px] opacity-60 mb-1">Android için indirin</span>
                <span className="text-[16px] font-medium tracking-tight">Google Play</span>
            </span>
        </a>
    );
}

// ─── Phone mockup (sample data) ───────────────────────────────────────────────
const sampleTenants = [
    { name: 'Daire 3 · Kat 2', person: 'Örnek Kiracı A', amount: '18.500 ₺', status: 'Ödendi', tone: 'success' },
    { name: 'Dükkan · Zemin', person: 'Örnek Kiracı B', amount: '27.000 ₺', status: '5 gün gecikti', tone: 'error' },
    { name: 'Daire 7 · Kat 4', person: 'Örnek Kiracı C', amount: '16.000 ₺', status: '3 gün kaldı', tone: 'warning' },
    { name: 'Daire 1 · Bahçe', person: 'Örnek Kiracı D', amount: '21.250 ₺', status: 'Kısmi', tone: 'info' },
] as const;

const toneClass: Record<string, string> = {
    success: 'bg-app-semantic-success/12 text-app-semantic-success',
    error: 'bg-app-semantic-error/12 text-app-semantic-error',
    warning: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
    info: 'bg-app-primary/12 text-app-primary',
};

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

// ─── Features ─────────────────────────────────────────────────────────────────
const features = [
    {
        icon: Users,
        title: 'Kiracı ve ödeme takibi',
        text: 'Kira tutarını ve sözleşme süresini girdiğinizde aylık ödeme planı oluşur. Gelen kirayı işaretlersiniz; kısmi ödeme ve birden fazla ayı birlikte tahsil etmek de mümkün. Makbuzu WhatsApp ile gönderebilirsiniz.',
    },
    {
        icon: Bell,
        title: 'Hatırlatmalar',
        text: 'Kira ya da aidat ödemesi yaklaştığında ve geciktiğinde bildirim gelir. Sözleşme yenileme ve kira artışı zamanı için de haber verilir.',
    },
    {
        icon: FileText,
        title: 'Sözleşme ve belgeler',
        text: 'Kira sözleşmesini PDF olarak hazırlayabilir, tapu gibi belgeleri kiracıya bağlı saklayabilirsiniz. Teslimde fotoğraflı ve imzalı tutanak çıkarılır.',
    },
    {
        icon: Wallet,
        title: 'Gelir ve giderler',
        text: 'Aidat, bakım-onarım, emlak vergisi, DASK ve faturaları mülke göre kaydedersiniz. Yıl sonunda hangi mülkün ne kadar kazandırdığı görünür.',
    },
    {
        icon: BarChart3,
        title: 'Raporlar',
        text: 'Aylık tahsilat, tahsilat oranı ve geciken alacaklar grafiklerle gösterilir. Tüm portföyün özetini A4 PDF olarak indirebilirsiniz.',
    },
    {
        icon: Calculator,
        title: 'Kira artışı ve vergi tahmini',
        text: 'Yeni kirayı TÜFE ya da kendi belirlediğiniz oranla hesaplayın. Beyan asistanı, yıl içindeki tahsilatlarınızdan tahmini kira geliri vergisini çıkarır.',
    },
    {
        icon: KeyRound,
        title: 'Kiracı hesabı',
        text: 'Kiracınıza tek kullanımlık bir davet kodu verirsiniz. Kiracınız kendi telefonundan kaydını ve ödemelerini görür, değişiklik yapamaz.',
    },
    {
        icon: Globe,
        title: 'Web paneli',
        text: 'Aynı hesapla bilgisayardan giriş yapıp kiracılarınızı, ödemeleri ve raporları geniş ekranda görebilirsiniz.',
    },
    {
        icon: Lock,
        title: 'Gizlilik',
        text: 'Tutarları ekranda gizleyebilir, uygulamayı parmak izi, yüz tanıma ya da PIN ile kilitleyebilirsiniz. Hesabınızı ve tüm verinizi uygulamadan silebilirsiniz.',
    },
];

// ─── Screen examples ──────────────────────────────────────────────────────────
function PaymentPlanMock() {
    const rows = [
        { m: 'Ocak', v: '18.500 ₺', s: 'Ödendi', tone: 'success' },
        { m: 'Şubat', v: '18.500 ₺', s: 'Ödendi', tone: 'success' },
        { m: 'Mart', v: '9.000 / 18.500 ₺', s: 'Kısmi', tone: 'info' },
        { m: 'Nisan', v: '18.500 ₺', s: 'Bekliyor', tone: 'warning' },
    ];
    return (
        <div className="space-y-2">
            {rows.map((r) => (
                <div key={r.m} className="flex items-center justify-between rounded-xl bg-app-surface-light dark:bg-app-surface-dark px-3.5 py-2.5">
                    <span className="text-[13px] text-[#0F1117]/70 dark:text-white/70">{r.m}</span>
                    <span className="flex items-center gap-2">
                        <span className="text-[13px] font-medium text-[#0F1117] dark:text-white">{r.v}</span>
                        <span className={cn('px-2 py-0.5 rounded-md text-[11px]', toneClass[r.tone])}>{r.s}</span>
                    </span>
                </div>
            ))}
        </div>
    );
}

function RemindersMock() {
    const items = [
        { t: 'Kira Ödeme Hatırlatması', d: 'Daire 7 için ödeme 3 gün sonra.', c: 'text-app-primary' },
        { t: 'Gecikmiş Aidat Ödemesi', d: 'Daire 3 aidatı ödenmedi.', c: 'text-app-semantic-error' },
        { t: 'Kira Artışı Zamanı', d: 'Dükkan sözleşmesi 30 gün sonra yeni yılına giriyor.', c: 'text-amber-500' },
    ];
    return (
        <div className="space-y-2">
            {items.map((i) => (
                <div key={i.t} className="rounded-xl bg-app-surface-light dark:bg-app-surface-dark px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                        <Bell className={cn('w-3.5 h-3.5 shrink-0', i.c)} />
                        <span className="text-[13px] font-medium text-[#0F1117] dark:text-white">{i.t}</span>
                    </div>
                    <p className="text-[12px] text-[#0F1117]/55 dark:text-white/55 mt-0.5 pl-5.5">{i.d}</p>
                </div>
            ))}
        </div>
    );
}

function ExpensesMock() {
    const bars = [
        { l: 'Tahsil edilen kira', v: 100, a: '222.000 ₺', c: 'bg-app-primary' },
        { l: 'Giderler', v: 18, a: '39.400 ₺', c: 'bg-app-semantic-error/80' },
        { l: 'Net', v: 82, a: '182.600 ₺', c: 'bg-app-semantic-success' },
    ];
    return (
        <div className="space-y-4 pt-1">
            {bars.map((b) => (
                <div key={b.l}>
                    <div className="flex justify-between text-[12.5px] mb-1.5">
                        <span className="text-[#0F1117]/65 dark:text-white/65">{b.l}</span>
                        <span className="font-medium text-[#0F1117] dark:text-white">{b.a}</span>
                    </div>
                    <div className="h-2 rounded-full bg-black/[0.05] dark:bg-white/[0.07] overflow-hidden">
                        <div className={cn('h-full rounded-full', b.c)} style={{ width: `${b.v}%` }} />
                    </div>
                </div>
            ))}
        </div>
    );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────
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

function FaqItem({ q, a, open, onToggle, id }: {
    q: string; a: string; open: boolean; onToggle: () => void; id: string;
}) {
    return (
        <div className="border-b border-black/[0.07] dark:border-white/[0.08] last:border-b-0">
            <h3>
                <button
                    type="button"
                    onClick={onToggle}
                    aria-expanded={open}
                    aria-controls={id}
                    className="w-full flex items-center justify-between gap-4 py-4 text-left"
                >
                    <span className="text-[15.5px] font-medium text-[#0F1117] dark:text-white">{q}</span>
                    <ChevronDown className={cn('w-5 h-5 shrink-0 text-[#0F1117]/40 dark:text-white/40 transition-transform duration-200', open && 'rotate-180')} />
                </button>
            </h3>
            <div
                id={id}
                role="region"
                hidden={!open}
                className="pb-4 pr-8 text-[15px] leading-relaxed text-[#0F1117]/65 dark:text-white/65"
            >
                {a}
            </div>
        </div>
    );
}

// ─── Main Landing Page ────────────────────────────────────────────────────────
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
    // The plan list comes from the API; hide the section (and its menu link) when it cannot be loaded.
    const showPlans = !isPlansError && (isLoadingPlans || plans.length > 0);

    const navLink = 'text-[14px] text-[#0F1117]/60 hover:text-[#0F1117] dark:text-white/60 dark:hover:text-white transition-colors';

    return (
        <div className="min-h-screen bg-white dark:bg-app-surface-dark text-[#0F1117] dark:text-white font-sans antialiased overflow-x-hidden">
            {/* ── Navigation ── */}
            <nav className="fixed top-0 inset-x-0 z-50 bg-white/90 dark:bg-app-surface-dark/90 backdrop-blur border-b border-black/[0.06] dark:border-white/[0.06]">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
                    <a href="#top" className="flex items-center gap-2.5 shrink-0">
                        <img src="/assets/images/app_icon.png" alt="" className="w-8 h-8 rounded-xl object-cover" />
                        <span className="text-[17px] font-medium">Kiranet</span>
                    </a>

                    <div className="hidden md:flex items-center gap-7">
                        <a href="#ozellikler" className={navLink}>Özellikler</a>
                        <a href="#baslarken" className={navLink}>Başlarken</a>
                        {showPlans && <a href="#paketler" className={navLink}>Paketler</a>}
                        <a href="#sss" className={navLink}>SSS</a>
                        <a href="#iletisim" className={navLink}>İletişim</a>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2">
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
                            className="w-9 h-9 rounded-full flex items-center justify-center text-[#0F1117]/60 hover:bg-black/[0.05] dark:text-white/60 dark:hover:bg-white/[0.08] transition-colors"
                        >
                            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                        </button>
                        <Link to={PATHS.LOGIN} className="hidden sm:inline-flex text-[14px] font-medium text-[#0F1117]/70 hover:text-[#0F1117] dark:text-white/70 dark:hover:text-white px-3 py-2 transition-colors">
                            Giriş yap
                        </Link>
                        <a
                            href={PLAY_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[13px] sm:text-[14px] font-medium text-white bg-app-primary hover:bg-app-primary-variant px-4 py-2 rounded-lg transition-colors"
                        >
                            Uygulamayı indir
                        </a>
                    </div>
                </div>
            </nav>

            {/* ── Hero ── */}
            <section id="top" className="pt-28 md:pt-36 pb-16 md:pb-24 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-10 items-center">
                    <div className="text-center lg:text-left">
                        <h1 className="text-[36px] sm:text-[46px] lg:text-[52px] font-medium leading-[1.1] tracking-tight mb-5">
                            Kiralarınızı ve kiracılarınızı tek yerden takip edin
                        </h1>
                        <p className={cn('text-[17px] md:text-[18px] leading-relaxed max-w-xl mx-auto lg:mx-0 mb-8', muted)}>
                            Hangi kiracı ödedi, hangisi gecikti, hangi sözleşmenin süresi doluyor; hepsi telefonunuzda.
                            Ödeme günü yaklaştığında ve geciktiğinde uygulama size bildirim gönderir.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 mb-5">
                            <PlayStoreButton />
                            <Link
                                to={PATHS.LOGIN}
                                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-[15px] font-medium border border-black/[0.1] dark:border-white/[0.12] hover:bg-black/[0.03] dark:hover:bg-white/[0.05] transition-colors"
                            >
                                Web paneline giriş <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                        <p className={cn('text-[13.5px]', 'text-[#0F1117]/50 dark:text-white/50')}>
                            Android uygulaması ücretsiz. iPhone’da web panelini kullanabilirsiniz.
                        </p>
                    </div>

                    <div>
                        <PhoneMockup />
                        <p className="mt-4 text-center text-[12px] text-[#0F1117]/40 dark:text-white/40">Ekrandaki isim ve tutarlar örnektir.</p>
                    </div>
                </div>
            </section>

            {/* ── Features ── */}
            <section id="ozellikler" className={sectionWrap}>
                <div className="max-w-6xl mx-auto">
                    <div className="max-w-2xl mb-10 md:mb-12">
                        <h2 className={cn(sectionTitle, 'mb-3')}>Uygulamada neler var</h2>
                        <p className={cn('text-[16px] leading-relaxed', muted)}>
                            Konut ya da işyeri, tek daire ya da birkaç bina: kiracı, ödeme, sözleşme ve gider kayıtlarınız aynı yerde durur.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-x-14">
                        {features.map(({ icon: Icon, title, text }) => (
                            <div key={title} className="flex gap-4 py-6 border-t border-black/[0.06] dark:border-white/[0.07]">
                                <Icon className="w-5 h-5 mt-0.5 shrink-0 text-app-primary" />
                                <div>
                                    <h3 className="text-[16.5px] font-medium mb-1.5">{title}</h3>
                                    <p className={cn('text-[15px] leading-relaxed', muted)}>{text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Screen examples ── */}
            <section className={sectionWrap}>
                <div className="max-w-6xl mx-auto">
                    <div className="max-w-2xl mb-10">
                        <h2 className={cn(sectionTitle, 'mb-3')}>Uygulamadan birkaç ekran</h2>
                        <p className={cn('text-[16px]', muted)}>İsimler ve tutarlar örnek olarak girilmiştir.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 md:gap-5">
                        {[
                            { title: 'Kiracının ödeme planı', body: <PaymentPlanMock /> },
                            { title: 'Bildirimler', body: <RemindersMock /> },
                            { title: 'Yıllık gelir ve gider', body: <ExpensesMock /> },
                        ].map((s) => (
                            <div key={s.title} className={cn(card, 'p-5 md:p-6')}>
                                <h3 className="text-[16px] font-medium mb-4">{s.title}</h3>
                                {s.body}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Getting started ── */}
            <section id="baslarken" className={sectionWrap}>
                <div className="max-w-6xl mx-auto">
                    <h2 className={cn(sectionTitle, 'mb-10')}>Nasıl başlanır</h2>
                    <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {[
                            { title: 'Uygulamayı indirin', desc: 'Google Play’den indirin, e-posta adresinizle hesap açın.' },
                            { title: 'Mülk ve kiracı ekleyin', desc: 'Kira tutarını, başlangıç tarihini ve süreyi girin. Ödeme planı buna göre oluşur.' },
                            { title: 'Ödemeleri işaretleyin', desc: 'Kira geldikçe işaretleyin. Geciken ödeme olursa bildirim gelir.' },
                            { title: 'İsterseniz paylaşın', desc: 'Kiracınızı davet koduyla bağlayın ya da bilgisayardan web paneline girin.' },
                        ].map((s, i) => (
                            <li key={s.title}>
                                <p className="text-[14px] font-medium text-app-primary mb-2">{i + 1}.</p>
                                <h3 className="text-[16.5px] font-medium mb-1.5">{s.title}</h3>
                                <p className={cn('text-[15px] leading-relaxed', muted)}>{s.desc}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* ── Plans (live from API) ── */}
            {showPlans && (
                <section id="paketler" className={sectionWrap}>
                    <div className="max-w-5xl mx-auto">
                        <div className="max-w-2xl mb-10">
                            <h2 className={cn(sectionTitle, 'mb-3')}>Paketler</h2>
                            <p className={cn('text-[16px] leading-relaxed', muted)}>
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
                                                activeCycle === cycle
                                                    ? 'bg-white dark:bg-app-dark-elevated shadow-sm'
                                                    : 'text-[#0F1117]/50 dark:text-white/50'
                                            )}
                                        >
                                            {cycle === 'month' ? 'Aylık' : 'Yıllık'}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {isLoadingPlans ? (
                            <div className="flex justify-center py-12">
                                <Loader2 className="w-6 h-6 text-app-primary animate-spin" />
                            </div>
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
                                                <span className="text-[14px] text-[#0F1117]/45 dark:text-white/45">
                                                    / {plan.duration_unit === 'month' ? 'ay' : 'yıl'}
                                                </span>
                                            </div>
                                            <ul className="space-y-2.5 flex-1 mb-6">
                                                {planFeatures.map((f) => (
                                                    <li key={f.label} className={cn('flex items-center gap-2.5 text-[14px]', !f.included && 'opacity-45')}>
                                                        {f.included
                                                            ? <Check className="w-4 h-4 text-app-primary shrink-0" />
                                                            : <X className="w-4 h-4 shrink-0" />}
                                                        <span className={cn(!f.included && 'line-through')}>{f.label}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                            <a
                                                href={PLAY_URL}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="h-10 rounded-lg text-[14px] font-medium flex items-center justify-center border border-black/[0.1] dark:border-white/[0.12] hover:bg-black/[0.03] dark:hover:bg-white/[0.05] transition-colors"
                                            >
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

            {/* ── FAQ ── */}
            <section id="sss" className={sectionWrap}>
                <div className="max-w-3xl mx-auto">
                    <h2 className={cn(sectionTitle, 'mb-8')}>Sık sorulan sorular</h2>
                    <div className="border-t border-black/[0.07] dark:border-white/[0.08]">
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
                    <p className={cn('mt-6 text-[14px]', muted)}>
                        Verilerin nasıl saklandığı ve silindiği{' '}
                        <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="text-app-primary hover:underline">
                            gizlilik politikasında
                        </a>{' '}
                        anlatılıyor.
                    </p>
                </div>
            </section>

            {/* ── Contact ── */}
            <section id="iletisim" className={sectionWrap}>
                <div className="max-w-3xl mx-auto">
                    <h2 className={cn(sectionTitle, 'mb-3')}>İletişim</h2>
                    <p className={cn('text-[16px] leading-relaxed mb-6', muted)}>
                        Soru, öneri ya da hata bildirimi için e-posta gönderebilirsiniz. Uygulamaya giriş yaptıysanız
                        Ayarlar içinden destek talebi de açabilirsiniz.
                    </p>
                    <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="inline-flex items-center gap-2.5 text-[16px] font-medium text-app-primary hover:underline break-all"
                    >
                        <Mail className="w-4 h-4 shrink-0" /> {CONTACT_EMAIL}
                    </a>

                    <div className="mt-12 pt-8 border-t border-black/[0.06] dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <p className="text-[16px]">Denemek için uygulamayı indirin.</p>
                        <PlayStoreButton className="self-start sm:self-auto" />
                    </div>
                </div>
            </section>

            {/* ── Footer ── */}
            <footer className="border-t border-black/[0.06] dark:border-white/[0.06] py-8 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
                    <div className="flex items-center gap-2.5">
                        <img src="/assets/images/app_icon.png" alt="" className="w-6 h-6 rounded-md object-cover" />
                        <span className="text-[14px] font-medium">Kiranet</span>
                        <span className="text-[13px] text-[#0F1117]/40 dark:text-white/40 ml-1">© {new Date().getFullYear()} FatalSoft</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] text-[#0F1117]/50 dark:text-white/50">
                        <a href={PLAY_URL} target="_blank" rel="noopener noreferrer" className="hover:text-app-primary transition-colors">Google Play</a>
                        <Link to={PATHS.LOGIN} className="hover:text-app-primary transition-colors">Web paneli</Link>
                        <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-app-primary transition-colors">İletişim</a>
                        <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="hover:text-app-primary transition-colors">Gizlilik politikası</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
