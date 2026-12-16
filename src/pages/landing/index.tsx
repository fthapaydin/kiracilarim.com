import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '@/hooks';
import { motion, useInView } from 'framer-motion';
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
    MessageCircle,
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
const sectionEyebrow = 'text-[12px] font-medium uppercase tracking-widest text-app-primary mb-3';
const sectionTitle = 'text-[32px] md:text-[44px] font-medium leading-tight tracking-tight text-[#0F1117] dark:text-white';
const sectionLead = 'text-[16px] md:text-[17px] leading-relaxed text-[#0F1117]/55 dark:text-white/55';
const card = 'rounded-3xl border border-black/[0.06] dark:border-white/[0.07] bg-white dark:bg-app-dark-variant';

// ─── Animated Section Wrapper ─────────────────────────────────────────────────
function AnimatedSection({ children, className, delay = 0 }: {
    children: React.ReactNode; className?: string; delay?: number;
}) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-60px' });

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 28 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
            transition={{ duration: 0.6, delay, ease: [0.25, 0.1, 0.25, 1] }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

// ─── Store buttons ────────────────────────────────────────────────────────────
function PlayStoreButton({ className }: { className?: string }) {
    return (
        <a
            href={PLAY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
                'inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#0F1117] text-white dark:bg-white dark:text-[#0F1117] hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-black/10',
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
        <div className="relative mx-auto w-[280px] sm:w-[300px]">
            <div className="absolute -inset-10 bg-app-primary/20 dark:bg-app-primary/15 blur-3xl rounded-full" aria-hidden="true" />
            <div className="relative rounded-[44px] p-2.5 bg-[#0F1117] dark:bg-[#232735] shadow-2xl shadow-black/25 ring-1 ring-black/10 dark:ring-white/10">
                <div className="rounded-[36px] overflow-hidden bg-app-surface-light dark:bg-app-surface-dark">
                    {/* status bar */}
                    <div className="flex items-center justify-between px-6 pt-3 pb-2 text-[10px] text-[#0F1117]/60 dark:text-white/60">
                        <span>09:41</span>
                        <span className="w-16 h-4 rounded-full bg-[#0F1117] dark:bg-black" />
                        <span>%82</span>
                    </div>
                    {/* header */}
                    <div className="px-5 pt-2 pb-4">
                        <p className="text-[11px] text-[#0F1117]/45 dark:text-white/45">Bu ay tahsil edilen</p>
                        <p className="text-[24px] font-medium text-[#0F1117] dark:text-white tracking-tight">39.750 ₺</p>
                        <div className="mt-3 h-1.5 rounded-full bg-black/[0.06] dark:bg-white/10 overflow-hidden">
                            <div className="h-full w-[48%] rounded-full bg-app-primary" />
                        </div>
                        <div className="mt-2 flex justify-between text-[10px] text-[#0F1117]/45 dark:text-white/45">
                            <span>Beklenen 82.750 ₺</span>
                            <span className="text-app-semantic-error">1 gecikme</span>
                        </div>
                    </div>
                    {/* list */}
                    <div className="px-3 pb-4 space-y-2">
                        {sampleTenants.map((t) => (
                            <div key={t.name} className="flex items-center gap-3 rounded-2xl bg-white dark:bg-app-dark-variant px-3 py-2.5">
                                <div className="w-8 h-8 rounded-xl bg-app-primary/12 text-app-primary flex items-center justify-center text-[11px] font-medium">
                                    {t.person.slice(-1)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-[12px] font-medium text-[#0F1117] dark:text-white truncate">{t.name}</p>
                                    <p className="text-[10px] text-[#0F1117]/45 dark:text-white/45 truncate">{t.person}</p>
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
                    {/* tab bar */}
                    <div className="grid grid-cols-4 border-t border-black/[0.06] dark:border-white/[0.07] py-2.5 text-[9px] text-center text-[#0F1117]/40 dark:text-white/40">
                        <span className="text-app-primary">Kiracılar</span>
                        <span>Mülkler</span>
                        <span>Hizmetler</span>
                        <span>Ayarlar</span>
                    </div>
                </div>
            </div>

            {/* floating notification */}
            <motion.div
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.9 }}
                className="hidden sm:block absolute -right-16 top-24 w-[210px] rounded-2xl bg-white/95 dark:bg-app-dark-elevated/95 backdrop-blur px-3.5 py-3 shadow-xl shadow-black/10 ring-1 ring-black/[0.05] dark:ring-white/10"
            >
                <div className="flex items-center gap-2 mb-1">
                    <Bell className="w-3.5 h-3.5 text-app-semantic-error" />
                    <span className="text-[11px] font-medium text-[#0F1117] dark:text-white">Gecikmiş Kira Ödemesi</span>
                </div>
                <p className="text-[10px] leading-snug text-[#0F1117]/55 dark:text-white/55">Dükkan · Zemin için ödeme 5 gündür bekliyor.</p>
            </motion.div>
        </div>
    );
}

// ─── Features ─────────────────────────────────────────────────────────────────
const features = [
    {
        icon: Users,
        title: 'Kiracı ve ödeme takibi',
        text: 'Kira tutarı ve sözleşme süresinden ödeme planı çıkar. Ödemeleri tek dokunuşla işaretleyin; kısmi ödeme, toplu tahsilat ve WhatsApp ile paylaşılabilen makbuz dahil.',
    },
    {
        icon: Bell,
        title: 'Gecikme hatırlatmaları',
        text: 'Yaklaşan ve geciken kira ile aidat ödemeleri, sözleşme yenileme ve kira artışı zamanı için bildirim alın.',
    },
    {
        icon: FileText,
        title: 'Sözleşmeler ve belgeler',
        text: 'Kira sözleşmesini PDF olarak hazırlayın, tapu ve diğer belgeleri kategorili arşivleyin, fotoğraflı ve imzalı teslim tutanağı oluşturun.',
    },
    {
        icon: Wallet,
        title: 'Gelir ve giderler',
        text: 'Aidat, bakım-onarım, emlak vergisi, DASK ve faturaları kaydedin; her mülkün yıllık net kazancını görün.',
    },
    {
        icon: BarChart3,
        title: 'Raporlar',
        text: 'Aylık kira akışını, tahsilat oranını ve geciken alacakları grafiklerle izleyin; portföyünüzün A4 PDF raporunu indirin.',
    },
    {
        icon: Calculator,
        title: 'Kira artışı ve beyan asistanı',
        text: 'TÜFE ya da kendi oranınızla yeni kirayı hesaplayın; yıllık tahsilatınızdan tahmini kira geliri vergisini görün.',
    },
    {
        icon: KeyRound,
        title: 'Kiracı modu ve davet kodu',
        text: 'Kiracınızı tek kullanımlık davet koduyla bağlayın; kiracınız kendi hesabından kaydını ve ödemelerini salt okunur görür.',
    },
    {
        icon: Globe,
        title: 'Web paneli',
        text: 'Aynı hesapla bilgisayardan giriş yapın; kiracılarınızı, ödemeleri ve raporları büyük ekranda inceleyin.',
    },
    {
        icon: Lock,
        title: 'Gizlilik ve kilit',
        text: 'Tutarları ekranda gizleyin, uygulamayı parmak izi, yüz tanıma ya da PIN ile kilitleyin. Hesabınızı ve verinizi istediğiniz an silebilirsiniz.',
    },
];

function FeatureCard({ icon: Icon, title, text, delay }: {
    icon: React.ElementType; title: string; text: string; delay: number;
}) {
    return (
        <AnimatedSection delay={delay} className={cn(card, 'p-6 md:p-7 h-full')}>
            <div className="w-11 h-11 rounded-2xl bg-app-primary/10 flex items-center justify-center mb-5">
                <Icon className="w-5 h-5 text-app-primary" />
            </div>
            <h3 className="text-[17px] font-medium text-[#0F1117] dark:text-white mb-2">{title}</h3>
            <p className="text-[14.5px] leading-relaxed text-[#0F1117]/55 dark:text-white/55">{text}</p>
        </AnimatedSection>
    );
}

// ─── Showcase mini mockups ────────────────────────────────────────────────────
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
                        <Bell className={cn('w-3.5 h-3.5', i.c)} />
                        <span className="text-[13px] font-medium text-[#0F1117] dark:text-white">{i.t}</span>
                    </div>
                    <p className="text-[12px] text-[#0F1117]/50 dark:text-white/50 mt-0.5 pl-5.5">{i.d}</p>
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
                        <span className="text-[#0F1117]/60 dark:text-white/60">{b.l}</span>
                        <span className="font-medium text-[#0F1117] dark:text-white">{b.a}</span>
                    </div>
                    <div className="h-2 rounded-full bg-black/[0.05] dark:bg-white/[0.07] overflow-hidden">
                        <div className={cn('h-full rounded-full', b.c)} style={{ width: `${b.v}%` }} />
                    </div>
                </div>
            ))}
            <p className="text-[11.5px] text-[#0F1117]/40 dark:text-white/40">Aidat · Bakım-onarım · Emlak vergisi · DASK</p>
        </div>
    );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────
const faqs = [
    {
        q: 'Uygulama ücretli mi?',
        a: 'Android uygulamasını ücretsiz indirip ücretsiz paketle kullanmaya başlayabilirsiniz. Daha fazla kiracı, raporlar ve reklamsız kullanım için uygulama içinden yıllık paket alabilirsiniz.',
    },
    {
        q: 'iPhone sürümü var mı?',
        a: 'Şu an uygulama Google Play’de, Android için yayında. App Store sürümü henüz yayında değil; iPhone kullanıyorsanız web panelinden giriş yapabilirsiniz.',
    },
    {
        q: 'Hatırlatmalar nasıl çalışıyor?',
        a: 'Kira ve aidat ödemesi yaklaştığında ve geciktiğinde, sözleşme yenileme zamanı geldiğinde ve sözleşme yılı dolmadan kira artışı için telefonunuza bildirim gönderilir.',
    },
    {
        q: 'Kiracımın uygulamayı kullanması gerekiyor mu?',
        a: 'Hayır. Tüm takibi siz yaparsınız. İsterseniz kiracı detayından bir davet kodu paylaşırsınız; kiracınız bu kodla kendi hesabından kaydını ve ödemelerini görür, değiştiremez.',
    },
    {
        q: 'Web paneli ile mobil uygulama aynı hesap mı?',
        a: 'Evet. Uygulamada açtığınız hesapla web paneline giriş yaparsınız; kiracılarınız ve ödemeleriniz iki tarafta da aynıdır.',
    },
    {
        q: 'Beyan asistanının hesapladığı vergi kesin mi?',
        a: 'Hayır, tahmini bir hesaptır. Uygulamadaki tahsilatlarınızdan istisna ve gider yöntemine göre bir tutar gösterir; beyannameniz için bir mali müşavire danışmanızı öneririz.',
    },
    {
        q: 'Verilerim ne olacak, hesabımı silebilir miyim?',
        a: 'Uygulamanın Ayarlar bölümünden hesabınızı ve tüm verinizi kalıcı olarak silebilirsiniz. Ayrıntılar gizlilik politikasında.',
    },
];

function FaqItem({ q, a }: { q: string; a: string }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="border-b border-black/[0.07] dark:border-white/[0.08]">
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                className="w-full flex items-center justify-between gap-4 py-5 text-left"
            >
                <span className="text-[16px] font-medium text-[#0F1117] dark:text-white">{q}</span>
                <ChevronDown className={cn('w-5 h-5 shrink-0 text-[#0F1117]/40 dark:text-white/40 transition-transform', open && 'rotate-180')} />
            </button>
            <div className={cn('grid transition-all duration-300', open ? 'grid-rows-[1fr] opacity-100 pb-5' : 'grid-rows-[0fr] opacity-0')}>
                <p className="overflow-hidden text-[15px] leading-relaxed text-[#0F1117]/55 dark:text-white/55 pr-8">{a}</p>
            </div>
        </div>
    );
}

// ─── Main Landing Page ────────────────────────────────────────────────────────
export default function LandingPage() {
    usePageTitle('Kira ve kiracı takibi');
    const { theme, toggleTheme } = useTheme();
    const [billingCycle, setBillingCycle] = useState<'month' | 'year'>('year');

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

    const navLink = 'text-[14px] text-[#0F1117]/55 hover:text-[#0F1117] dark:text-white/55 dark:hover:text-white transition-colors';

    return (
        <div className="min-h-screen bg-white dark:bg-app-surface-dark text-[#0F1117] dark:text-white font-sans antialiased overflow-x-hidden">
            {/* ── Navigation ── */}
            <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 dark:bg-app-surface-dark/80 backdrop-blur-xl border-b border-black/[0.05] dark:border-white/[0.06]">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
                    <a href="#top" className="flex items-center gap-2.5 shrink-0">
                        <img src="/assets/images/app_icon.png" alt="" className="w-8 h-8 rounded-xl object-cover" />
                        <span className="text-[17px] font-medium">Kiranet</span>
                    </a>

                    <div className="hidden md:flex items-center gap-7">
                        <a href="#ozellikler" className={navLink}>Özellikler</a>
                        <a href="#nasil-calisir" className={navLink}>Nasıl çalışır</a>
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
                        <Link to={PATHS.LOGIN} className="hidden sm:inline-flex text-[14px] font-medium text-[#0F1117]/65 hover:text-[#0F1117] dark:text-white/65 dark:hover:text-white px-3 py-2 transition-colors">
                            Web paneline giriş
                        </Link>
                        <a
                            href={PLAY_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[13px] sm:text-[14px] font-medium text-white bg-app-primary hover:bg-app-primary-variant px-4 sm:px-5 py-2.5 rounded-full transition-colors flex items-center gap-1.5 shadow-lg shadow-app-primary/20"
                        >
                            Uygulamayı indir
                        </a>
                    </div>
                </div>
            </nav>

            {/* ── Hero ── */}
            <section id="top" className="relative pt-28 md:pt-36 pb-20 md:pb-28 px-4 sm:px-6">
                <div className="absolute inset-x-0 top-0 h-[560px] bg-gradient-to-b from-app-primary/[0.07] to-transparent pointer-events-none" aria-hidden="true" />
                <div className="relative max-w-6xl mx-auto grid lg:grid-cols-[1.1fr_0.9fr] gap-14 lg:gap-10 items-center">
                    <div className="text-center lg:text-left">
                        <motion.p
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-app-primary/10 text-app-primary text-[13px] mb-6"
                        >
                            Ev sahipleri için kira takip uygulaması
                        </motion.p>
                        <motion.h1
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.08, ease: [0.25, 0.1, 0.25, 1] }}
                            className="text-[40px] sm:text-[52px] lg:text-[60px] font-medium leading-[1.06] tracking-tight mb-6"
                        >
                            Kiranızı kim ödedi, kim gecikti?{' '}
                            <span className="text-app-primary">Tek bakışta görün.</span>
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.18 }}
                            className="text-[17px] md:text-[19px] leading-relaxed text-[#0F1117]/55 dark:text-white/55 max-w-xl mx-auto lg:mx-0 mb-9"
                        >
                            Kiracılarınızı, ödeme planlarını, sözleşmeleri ve giderleri telefonunuzdan yönetin.
                            Geciken ödemeler için hatırlatma alın, yıl sonunda net kazancınızı ve raporunuzu hazır bulun.
                        </motion.p>
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.28 }}
                            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 mb-8"
                        >
                            <PlayStoreButton />
                            <Link
                                to={PATHS.LOGIN}
                                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-[15px] font-medium text-[#0F1117]/75 dark:text-white/80 bg-black/[0.04] hover:bg-black/[0.07] dark:bg-white/[0.06] dark:hover:bg-white/[0.1] transition-colors"
                            >
                                Web paneline giriş <ArrowRight className="w-4 h-4" />
                            </Link>
                        </motion.div>
                        <motion.ul
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            className="flex flex-wrap justify-center lg:justify-start gap-x-6 gap-y-2 text-[13.5px] text-[#0F1117]/55 dark:text-white/55"
                        >
                            {['Ücretsiz başlayın', 'Türkçe ve Türkiye’ye göre', 'Telefonda ve web’de aynı hesap'].map((t) => (
                                <li key={t} className="flex items-center gap-1.5">
                                    <Check className="w-4 h-4 text-app-semantic-success" /> {t}
                                </li>
                            ))}
                        </motion.ul>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="relative"
                    >
                        <PhoneMockup />
                        <p className="mt-6 text-center text-[12px] text-[#0F1117]/35 dark:text-white/35">Örnek görünüm · örnek verilerle</p>
                    </motion.div>
                </div>
            </section>

            {/* ── Features ── */}
            <section id="ozellikler" className="py-20 md:py-28 px-4 sm:px-6 bg-app-surface-light/60 dark:bg-black/20 scroll-mt-16">
                <div className="max-w-6xl mx-auto">
                    <AnimatedSection className="max-w-2xl mb-12 md:mb-16">
                        <p className={sectionEyebrow}>Özellikler</p>
                        <h2 className={cn(sectionTitle, 'mb-4')}>Kiraya verdiğiniz her şey, tek uygulamada.</h2>
                        <p className={sectionLead}>
                            Bir daireniz de olsa, onlarca dükkanınız da olsa: ödeme, sözleşme, belge ve gider bilgisini dağınık defterlerden ve mesajlardan kurtarın.
                        </p>
                    </AnimatedSection>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                        {features.map((f, i) => (
                            <FeatureCard key={f.title} icon={f.icon} title={f.title} text={f.text} delay={(i % 3) * 0.08} />
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Showcase ── */}
            <section className="py-20 md:py-28 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto">
                    <AnimatedSection className="max-w-2xl mb-12 md:mb-16">
                        <p className={sectionEyebrow}>Uygulamadan</p>
                        <h2 className={cn(sectionTitle, 'mb-4')}>Ne zaman ne olacağını önceden bilin.</h2>
                        <p className={sectionLead}>Uygulamadaki ekranlardan örnekler. Rakamlar örnek amaçlıdır.</p>
                    </AnimatedSection>

                    <div className="grid md:grid-cols-3 gap-4 md:gap-5">
                        {[
                            { title: 'Ödeme planı', desc: 'Her ay ne bekleniyor, ne ödendi, ne eksik kaldı.', body: <PaymentPlanMock /> },
                            { title: 'Hatırlatmalar', desc: 'Siz unutsanız da uygulama unutmaz.', body: <RemindersMock /> },
                            { title: 'Gelir ve giderler', desc: 'Mülk bazında yıllık net kazanç.', body: <ExpensesMock /> },
                        ].map((s, i) => (
                            <AnimatedSection key={s.title} delay={i * 0.08} className={cn(card, 'p-5 md:p-6 flex flex-col')}>
                                <h3 className="text-[17px] font-medium mb-1">{s.title}</h3>
                                <p className="text-[13.5px] text-[#0F1117]/50 dark:text-white/50 mb-5">{s.desc}</p>
                                <div className="mt-auto">{s.body}</div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── How it works ── */}
            <section id="nasil-calisir" className="py-20 md:py-28 px-4 sm:px-6 bg-app-surface-light/60 dark:bg-black/20 scroll-mt-16">
                <div className="max-w-6xl mx-auto">
                    <AnimatedSection className="text-center max-w-2xl mx-auto mb-12 md:mb-16">
                        <p className={sectionEyebrow}>Nasıl çalışır</p>
                        <h2 className={sectionTitle}>Dört adımda hazır.</h2>
                    </AnimatedSection>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
                        {[
                            { title: 'Uygulamayı indirin', desc: 'Google Play’den indirip e-posta adresinizle hesap açın.' },
                            { title: 'Mülk ve kiracı ekleyin', desc: 'Kira tutarını, başlangıç tarihini ve süreyi girin; ödeme planı kendiliğinden oluşur.' },
                            { title: 'Ödemeleri işaretleyin', desc: 'Gelen kirayı işaretleyin, makbuzu paylaşın; geciken ödeme için bildirim alın.' },
                            { title: 'İsterseniz paylaşın', desc: 'Kiracınızı davet koduyla bağlayın, bilgisayardan web paneline girin.' },
                        ].map((s, i) => (
                            <AnimatedSection key={s.title} delay={i * 0.08} className={cn(card, 'p-6 relative')}>
                                <span className="w-9 h-9 rounded-full bg-app-primary text-white text-[14px] font-medium flex items-center justify-center mb-5">
                                    {i + 1}
                                </span>
                                <h3 className="text-[17px] font-medium mb-2">{s.title}</h3>
                                <p className="text-[14.5px] leading-relaxed text-[#0F1117]/55 dark:text-white/55">{s.desc}</p>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Plans (live from API) ── */}
            {showPlans && (
                <section id="paketler" className="py-20 md:py-28 px-4 sm:px-6 scroll-mt-16">
                    <div className="max-w-5xl mx-auto">
                        <AnimatedSection className="text-center max-w-2xl mx-auto mb-10">
                            <p className={sectionEyebrow}>Paketler</p>
                            <h2 className={cn(sectionTitle, 'mb-4')}>Ücretsiz başlayın, büyüdükçe yükseltin.</h2>
                            <p className={sectionLead}>
                                Ücretsiz paketle başlayabilirsiniz. Daha fazla kiracı, rapor ve reklamsız kullanım için paketler:
                            </p>
                            {cycles.length > 1 && (
                                <div className="inline-flex p-1 gap-0.5 bg-black/[0.04] dark:bg-white/[0.06] rounded-full mt-6">
                                    {cycles.map((cycle) => (
                                        <button
                                            key={cycle}
                                            type="button"
                                            onClick={() => setBillingCycle(cycle)}
                                            className={cn(
                                                'px-6 py-2 text-[13px] font-medium rounded-full transition-all',
                                                activeCycle === cycle
                                                    ? 'bg-white dark:bg-app-dark-elevated shadow-sm'
                                                    : 'text-[#0F1117]/45 dark:text-white/45'
                                            )}
                                        >
                                            {cycle === 'month' ? 'Aylık' : 'Yıllık'}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </AnimatedSection>

                        {isLoadingPlans ? (
                            <div className="flex justify-center py-16">
                                <Loader2 className="w-7 h-7 text-app-primary animate-spin" />
                            </div>
                        ) : (
                            <div className={cn('grid gap-4 md:gap-5', displayedPlans.length > 1 && 'md:grid-cols-2', displayedPlans.length > 2 && 'lg:grid-cols-3')}>
                                {displayedPlans.map((plan, idx) => {
                                    const price = typeof plan.price === 'string' ? parseFloat(plan.price) : plan.price;
                                    const priceText = price.toLocaleString('tr-TR', { minimumFractionDigits: price % 1 ? 2 : 0, maximumFractionDigits: 2 });
                                    const planFeatures = [
                                        { label: Number(plan.max_tenants) === 0 ? 'Sınırsız kiracı' : `${plan.max_tenants} kiracıya kadar`, included: true },
                                        { label: Number(plan.max_files) === 0 ? 'Sınırsız belge' : `${plan.max_files} belge`, included: true },
                                        { label: 'Raporlar', included: plan.can_generate_reports },
                                        { label: 'Bildirimler', included: plan.can_receive_notifications },
                                        { label: 'Reklamsız', included: !plan.show_ads },
                                    ];
                                    const highlighted = idx === displayedPlans.length - 1 && displayedPlans.length > 1;

                                    return (
                                        <AnimatedSection
                                            key={plan.id}
                                            delay={idx * 0.08}
                                            className={cn(card, 'p-7 flex flex-col', highlighted && 'ring-2 ring-app-primary border-transparent')}
                                        >
                                            <h3 className="text-[20px] font-medium mb-1">{plan.name}</h3>
                                            {plan.description && (
                                                <p className="text-[13.5px] text-[#0F1117]/50 dark:text-white/50 mb-2">{plan.description}</p>
                                            )}
                                            <div className="flex items-baseline gap-1 mt-2 mb-6">
                                                <span className="text-[38px] font-medium leading-none tracking-tight">{priceText} ₺</span>
                                                <span className="text-[14px] text-[#0F1117]/40 dark:text-white/40">
                                                    / {plan.duration_unit === 'month' ? 'ay' : 'yıl'}
                                                </span>
                                            </div>
                                            <ul className="space-y-3 flex-1 mb-7">
                                                {planFeatures.map((f) => (
                                                    <li key={f.label} className={cn('flex items-center gap-3 text-[14px]', !f.included && 'opacity-40')}>
                                                        <span className={cn(
                                                            'w-[18px] h-[18px] rounded-full flex items-center justify-center shrink-0',
                                                            f.included ? 'bg-app-primary/15 text-app-primary' : 'bg-black/[0.08] dark:bg-white/10'
                                                        )}>
                                                            {f.included ? <Check className="w-3 h-3" strokeWidth={3} /> : <X className="w-2.5 h-2.5" />}
                                                        </span>
                                                        <span className={cn(!f.included && 'line-through')}>{f.label}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                            <a
                                                href={PLAY_URL}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={cn(
                                                    'h-11 rounded-full text-[14px] font-medium flex items-center justify-center gap-2 transition-colors',
                                                    highlighted
                                                        ? 'bg-app-primary text-white hover:bg-app-primary-variant'
                                                        : 'bg-black/[0.05] hover:bg-black/[0.08] dark:bg-white/[0.07] dark:hover:bg-white/[0.11]'
                                                )}
                                            >
                                                Uygulamadan alın <ArrowRight className="w-3.5 h-3.5" />
                                            </a>
                                        </AnimatedSection>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* ── FAQ ── */}
            <section id="sss" className="py-20 md:py-28 px-4 sm:px-6 bg-app-surface-light/60 dark:bg-black/20 scroll-mt-16">
                <div className="max-w-3xl mx-auto">
                    <AnimatedSection className="text-center mb-10">
                        <p className={sectionEyebrow}>SSS</p>
                        <h2 className={sectionTitle}>Sık sorulan sorular</h2>
                    </AnimatedSection>
                    <AnimatedSection className={cn(card, 'px-5 sm:px-8')}>
                        {faqs.map((f) => (
                            <FaqItem key={f.q} q={f.q} a={f.a} />
                        ))}
                        <p className="py-5 text-[14px] text-[#0F1117]/50 dark:text-white/50">
                            Gizlilik ve veri silme hakkında ayrıntılar için{' '}
                            <a href={PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="text-app-primary hover:underline">
                                gizlilik politikası
                            </a>.
                        </p>
                    </AnimatedSection>
                </div>
            </section>

            {/* ── Contact + CTA ── */}
            <section id="iletisim" className="py-20 md:py-28 px-4 sm:px-6 scroll-mt-16">
                <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-5">
                    <AnimatedSection className="rounded-3xl bg-app-primary text-white p-8 md:p-12 relative overflow-hidden">
                        <div className="absolute -right-16 -bottom-16 w-64 h-64 rounded-full bg-white/10" aria-hidden="true" />
                        <h2 className="relative text-[30px] md:text-[38px] font-medium leading-tight tracking-tight mb-4">
                            Bu ayın kirasını uygulamadan takip edin.
                        </h2>
                        <p className="relative text-[16px] text-white/80 mb-8 max-w-md">
                            İndirin, ilk kiracınızı ekleyin; ödeme planı ve hatırlatmalar hazır.
                        </p>
                        <a
                            href={PLAY_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-app-primary text-[15px] font-medium hover:bg-white/90 transition-colors"
                        >
                            Google Play’den indirin <ArrowRight className="w-4 h-4" />
                        </a>
                    </AnimatedSection>

                    <AnimatedSection delay={0.08} className={cn(card, 'p-8 md:p-12 flex flex-col')}>
                        <p className={sectionEyebrow}>İletişim</p>
                        <h2 className="text-[26px] md:text-[32px] font-medium leading-tight tracking-tight mb-4">Bir sorunuz mu var?</h2>
                        <p className="text-[15.5px] leading-relaxed text-[#0F1117]/55 dark:text-white/55 mb-8">
                            Öneri, hata bildirimi ya da paketlerle ilgili sorularınız için bize e-posta gönderin.
                            Uygulamaya giriş yaptıysanız destek talebi de oluşturabilirsiniz.
                        </p>
                        <div className="mt-auto flex flex-col sm:flex-row gap-3">
                            <a
                                href={`mailto:${CONTACT_EMAIL}`}
                                className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-black/[0.04] hover:bg-black/[0.07] dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-[15px] transition-colors break-all"
                            >
                                <Mail className="w-4 h-4 text-app-primary shrink-0" /> {CONTACT_EMAIL}
                            </a>
                            <Link
                                to={PATHS.LOGIN}
                                className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl text-[15px] text-[#0F1117]/70 hover:text-[#0F1117] dark:text-white/70 dark:hover:text-white transition-colors"
                            >
                                <MessageCircle className="w-4 h-4 text-app-primary" /> Destek talebi
                            </Link>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ── Footer ── */}
            <footer className="border-t border-black/[0.05] dark:border-white/[0.06] py-10 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
                    <div className="flex items-center gap-2.5">
                        <img src="/assets/images/app_icon.png" alt="" className="w-7 h-7 rounded-lg object-cover" />
                        <span className="text-[14px] font-medium text-[#0F1117]/75 dark:text-white/75">Kiranet</span>
                        <span className="text-[13px] text-[#0F1117]/35 dark:text-white/35 ml-1">© {new Date().getFullYear()} FatalSoft</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] text-[#0F1117]/45 dark:text-white/45">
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
