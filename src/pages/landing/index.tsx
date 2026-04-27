import { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import {
    ArrowRight,
    Users,
    BarChart3,
    Bell,
    Shield,
    Headphones,
    Smartphone,
    Check,
    ChevronRight,
    Star,
    X,
    Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PATHS } from '@/routes/paths';
import { subscriptionService } from '@/features/subscription/service';
import { SubscriptionPlan } from '@/features/subscription/types';

// ─── Animated Section Wrapper ─────────────────────────────────────────────────
function AnimatedSection({ children, className, delay = 0 }: {
    children: React.ReactNode; className?: string; delay?: number;
}) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-80px" });

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.7, delay, ease: [0.25, 0.1, 0.25, 1] }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

// ─── Feature Item ─────────────────────────────────────────────────────────────
function FeatureItem({ icon: Icon, title, description, delay }: {
    icon: React.ElementType; title: string; description: string; delay: number;
}) {
    return (
        <AnimatedSection delay={delay} className="flex flex-col">
            <div className="w-12 h-12 rounded-2xl bg-[#1DA1F2]/10 flex items-center justify-center mb-5">
                <Icon className="w-5 h-5 text-[#1DA1F2]" />
            </div>
            <h3 className="text-[18px] font-medium text-[#0F1117] mb-2">{title}</h3>
            <p className="text-[15px] text-[#0F1117]/50 leading-relaxed">{description}</p>
        </AnimatedSection>
    );
}

// ─── Stat Counter ─────────────────────────────────────────────────────────────
function StatItem({ value, label, delay }: { value: string; label: string; delay: number }) {
    return (
        <AnimatedSection delay={delay} className="text-center">
            <p className="text-[48px] font-medium text-[#0F1117] leading-none tracking-tight mb-2">{value}</p>
            <p className="text-[14px] text-[#0F1117]/40">{label}</p>
        </AnimatedSection>
    );
}

// ─── Testimonial ──────────────────────────────────────────────────────────────
function TestimonialCard({ name, role, text, delay }: {
    name: string; role: string; text: string; delay: number;
}) {
    return (
        <AnimatedSection delay={delay} className="flex flex-col flex-1 min-w-0">
            <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#1DA1F2] text-[#1DA1F2]" />
                ))}
            </div>
            <p className="text-[15px] text-[#0F1117]/70 leading-relaxed mb-6 flex-1">"{text}"</p>
            <div>
                <p className="text-[15px] font-medium text-[#0F1117]">{name}</p>
                <p className="text-[13px] text-[#0F1117]/40">{role}</p>
            </div>
        </AnimatedSection>
    );
}

// ─── App Store Button ────────────────────────────────────────────────────────
function AppStoreButton({ className }: { className?: string }) {
    return (
        <a 
            href="#" 
            className={cn(
                "flex items-center gap-3 px-6 py-3 bg-black text-white rounded-2xl transition-all duration-300 hover:bg-black/90 active:scale-[0.98] shadow-lg shadow-black/10 border border-white/10",
                className
            )}
        >
            <svg className="w-7 h-7 fill-white" viewBox="0 0 384 512">
                <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 21.8-88.5 21.8-11.4 0-51.1-22.2-84.6-21.8-44 1.1-85.4 23.9-108.1 63.3-46.4 80.6-11.8 200.3 33.2 265.4 22 31.8 48.4 67.3 82.8 66 33.1-1.3 45.4-21.3 85.3-21.3 39.8 0 51.1 21.3 85.8 20.6 35.5-.7 58.9-32.2 80.8-63.9 25.3-36.9 35.6-72.7 35.8-74.5-.8-.3-69.1-26.6-69.4-106.1zm-48.4-162.3c23.6-28.7 39.4-68.6 35.1-106.4-34.2 1.4-75.4 22.8-99.9 51.5-22 25.3-41.2 66.4-35.9 103.3 38.3 3 77-16.7 100.7-48.4z"/>
            </svg>
            <div className="flex flex-col items-start leading-none">
                <span className="text-[10px] opacity-60 mb-1">Download on the</span>
                <span className="text-[17px] font-medium tracking-tight">App Store</span>
            </div>
        </a>
    );
}

// ─── Play Store Button ────────────────────────────────────────────────────────
function PlayStoreButton({ className }: { className?: string }) {
    return (
        <a 
            href="#" 
            className={cn(
                "flex items-center gap-3 px-6 py-3 bg-black text-white rounded-2xl transition-all duration-300 hover:bg-black/90 active:scale-[0.98] shadow-lg shadow-black/10 border border-white/10",
                className
            )}
        >
            <svg className="w-7 h-7 fill-white" viewBox="0 0 512 512">
                <path d="M325.3 234.3L104.6 13l280.8 161.2-60.1 60.1zM47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3l256.6-256.6L47 0zm425.2 225.6l-58.9-34.1-65.7 64.5 65.7 64.5 60.1-34.1c18-14.3 18-46.5-1.2-60.8zM104.6 499l280.8-161.2-60.1-60.1L104.6 499z"/>
            </svg>
            <div className="flex flex-col items-start leading-none">
                <span className="text-[10px] opacity-60 mb-1">GET IT ON</span>
                <span className="text-[17px] font-medium tracking-tight">Google Play</span>
            </div>
        </a>
    );
}

// ─── Main Landing Page ────────────────────────────────────────────────────────
export default function LandingPage() {
    const [billingCycle, setBillingCycle] = useState<'month' | 'year'>('year');

    const { data: plans = [], isLoading: isLoadingPlans } = useQuery({
        queryKey: ['subscription-plans-public'],
        queryFn: () => subscriptionService.getPlans()
    });

    const monthlyPlans = plans.filter(p => p.duration_unit === 'month');
    const yearlyPlans = plans.filter(p => p.duration_unit === 'year');
    const displayedPlans = billingCycle === 'month' ? monthlyPlans : yearlyPlans;

    return (
        <div className="min-h-screen bg-white font-sans antialiased">
            {/* ── Navigation ── */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-black/[0.04]">
                <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl overflow-hidden">
                            <img src="/assets/images/app_icon.png" alt="Kiranet" className="w-full h-full object-cover" />
                        </div>
                        <span className="text-[17px] font-medium text-[#0F1117]">Kiranet</span>
                    </Link>

                    <div className="hidden md:flex items-center gap-8">
                        <a href="#features" className="text-[14px] text-[#0F1117]/50 hover:text-[#0F1117] transition-colors">Özellikler</a>
                        <a href="#pricing" className="text-[14px] text-[#0F1117]/50 hover:text-[#0F1117] transition-colors">Fiyatlandırma</a>
                        <a href="#testimonials" className="text-[14px] text-[#0F1117]/50 hover:text-[#0F1117] transition-colors">Referanslar</a>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            to={PATHS.LOGIN}
                            className="text-[14px] font-medium text-[#0F1117]/60 hover:text-[#0F1117] transition-colors px-4 py-2"
                        >
                            Giriş Yap
                        </Link>
                        <Link
                            to={PATHS.LOGIN}
                            className="text-[14px] font-medium text-white bg-[#1DA1F2] hover:bg-[#1a8fd6] px-5 py-2.5 rounded-full transition-all duration-200 flex items-center gap-1.5 shadow-lg shadow-[#1DA1F2]/20"
                        >
                            Başlayın <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                </div>
            </nav>

            {/* ── Hero Section ── */}
            <section className="pt-40 pb-24 px-6">
                <div className="max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
                    >
                        <div className="inline-flex items-center gap-2 bg-[#1DA1F2]/[0.06] text-[#1DA1F2] text-[12px] font-medium uppercase tracking-wider px-4 py-2 rounded-full mb-8">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#1DA1F2] animate-pulse" />
                            Yeni Nesil Mülk Yönetimi
                        </div>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                        className="text-[56px] md:text-[72px] font-medium text-[#0F1117] leading-[1.05] tracking-tight mb-8"
                    >
                        Mülklerinizi
                        <br />
                        <span className="text-[#1DA1F2]">zahmetsizce</span> yönetin.
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.25 }}
                        className="text-[18px] md:text-[20px] text-[#0F1117]/45 leading-relaxed max-w-2xl mx-auto mb-12"
                    >
                        Kira takibi, kiracı yönetimi ve finansal raporlama süreçlerinizi
                        tek bir platformdan yönetin. Profesyonel, hızlı ve güvenilir.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.35 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
                    >
                        <Link
                            to={PATHS.LOGIN}
                            className="w-full sm:w-auto text-[15px] font-medium text-white bg-[#1DA1F2] hover:bg-[#1a8fd6] px-10 py-4 rounded-full transition-all duration-200 flex items-center justify-center gap-2 shadow-xl shadow-[#1DA1F2]/20 active:scale-[0.98]"
                        >
                            Ücretsiz Deneyin <ChevronRight className="w-4 h-4" />
                        </Link>
                        <a
                            href="#features"
                            className="w-full sm:w-auto text-[15px] font-medium text-[#0F1117]/60 hover:text-[#0F1117] bg-black/[0.03] hover:bg-black/[0.06] px-10 py-4 rounded-full transition-all duration-200 flex items-center justify-center gap-2"
                        >
                            Keşfedin
                        </a>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.5 }}
                        className="flex flex-wrap items-center justify-center gap-4"
                    >
                        <AppStoreButton />
                        <PlayStoreButton />
                    </motion.div>
                </div>
            </section>

            {/* ── Stats Bar ── */}
            <section className="py-16 px-6 border-y border-black/[0.04]">
                <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
                    <StatItem value="500+" label="Aktif Kullanıcı" delay={0} />
                    <StatItem value="2K+" label="Yönetilen Mülk" delay={0.1} />
                    <StatItem value="%99.9" label="Uptime" delay={0.2} />
                    <StatItem value="7/24" label="Destek" delay={0.3} />
                </div>
            </section>

            {/* ── Features Grid ── */}
            <section id="features" className="py-28 px-6">
                <div className="max-w-6xl mx-auto">
                    <AnimatedSection className="text-center mb-20">
                        <p className="text-[12px] font-medium uppercase tracking-widest text-[#1DA1F2] mb-4">Özellikler</p>
                        <h2 className="text-[40px] md:text-[48px] font-medium text-[#0F1117] leading-tight tracking-tight">
                            Her ihtiyacınıza<br />tek çözüm.
                        </h2>
                    </AnimatedSection>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-x-16 gap-y-16">
                        <FeatureItem
                            icon={Users}
                            title="Kiracı Yönetimi"
                            description="Tüm kiracı bilgilerinizi, sözleşme detaylarını ve iletişim geçmişini tek bir panelden takip edin."
                            delay={0}
                        />
                        <FeatureItem
                            icon={BarChart3}
                            title="Gelişmiş Raporlama"
                            description="Gelir-gider analizleri, ödeme durumları ve mülk performansını detaylı grafiklerle görüntüleyin."
                            delay={0.1}
                        />
                        <FeatureItem
                            icon={Bell}
                            title="Akıllı Bildirimler"
                            description="Kira ödeme hatırlatmaları, sözleşme bitişleri ve önemli olaylar için anlık bildirimler alın."
                            delay={0.2}
                        />
                        <FeatureItem
                            icon={Shield}
                            title="Güvenli Altyapı"
                            description="256-bit SSL şifreleme ve KVKK uyumlu veri saklama ile tüm bilgileriniz güvende."
                            delay={0}
                        />
                        <FeatureItem
                            icon={Headphones}
                            title="Öncelikli Destek"
                            description="Uygulama içi destek talebi sistemi ile sorularınıza hızlı ve profesyonel yanıtlar alın."
                            delay={0.1}
                        />
                        <FeatureItem
                            icon={Smartphone}
                            title="Mobil Uygulama"
                            description="iOS ve Android uygulamalarımız ile mülklerinizi her yerden, her zaman yönetin."
                            delay={0.2}
                        />
                    </div>
                </div>
            </section>

            {/* ── How it works ── */}
            <section className="py-28 px-6 bg-[#FAFAFA]">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection className="text-center mb-20">
                        <p className="text-[12px] font-medium uppercase tracking-widest text-[#1DA1F2] mb-4">Nasıl Çalışır</p>
                        <h2 className="text-[40px] md:text-[48px] font-medium text-[#0F1117] leading-tight tracking-tight">
                            3 adımda başlayın.
                        </h2>
                    </AnimatedSection>

                    <div className="flex flex-col md:flex-row gap-12 md:gap-0">
                        {[
                            { step: '01', title: 'Hesap Oluşturun', desc: 'E-posta adresiniz ile hızlıca kayıt olun ve dashboard\'a erişin.' },
                            { step: '02', title: 'Mülklerinizi Ekleyin', desc: 'Kiracı ve mülk bilgilerinizi sisteme girerek yönetmeye başlayın.' },
                            { step: '03', title: 'Takip Edin', desc: 'Otomatik kira takibi, raporlama ve bildirimlerle her şeyi kontrol altında tutun.' },
                        ].map((item, idx) => (
                            <AnimatedSection
                                key={idx}
                                delay={idx * 0.15}
                                className={cn(
                                    "flex-1 text-center md:text-left px-4 md:px-8",
                                    idx < 2 && "md:border-r md:border-black/[0.06]"
                                )}
                            >
                                <p className="text-[48px] font-medium text-[#1DA1F2]/20 leading-none mb-4">{item.step}</p>
                                <h3 className="text-[18px] font-medium text-[#0F1117] mb-2">{item.title}</h3>
                                <p className="text-[14px] text-[#0F1117]/45 leading-relaxed">{item.desc}</p>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Pricing ── */}
            <section id="pricing" className="py-28 px-6">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection className="text-center mb-16">
                        <p className="text-[12px] font-medium uppercase tracking-widest text-[#1DA1F2] mb-4">Fiyatlandırma</p>
                        <h2 className="text-[40px] md:text-[48px] font-medium text-[#0F1117] leading-tight tracking-tight mb-8">
                            Şeffaf fiyatlandırma.
                        </h2>
                        
                        <div className="inline-flex p-1 gap-0.5 bg-black/[0.04] rounded-full mb-4">
                            {(['month', 'year'] as const).map((cycle) => (
                                <button
                                    key={cycle}
                                    onClick={() => setBillingCycle(cycle)}
                                    className={cn(
                                        "px-6 py-2 text-[13px] font-medium rounded-full transition-all duration-200",
                                        billingCycle === cycle
                                            ? "bg-white text-[#0F1117] shadow-sm"
                                            : "text-[#0F1117]/40 hover:text-[#0F1117]/70"
                                    )}
                                >
                                    {cycle === 'month' ? 'Aylık' : 'Yıllık'}
                                </button>
                            ))}
                        </div>
                    </AnimatedSection>

                    <AnimatedSection delay={0.1}>
                        {isLoadingPlans ? (
                            <div className="flex justify-center py-20">
                                <Loader2 className="w-8 h-8 text-[#1DA1F2] animate-spin" />
                            </div>
                        ) : (
                            <div className="flex flex-col md:flex-row">
                                {displayedPlans.map((plan, idx) => {
                                    const price = typeof plan.price === 'string' ? parseFloat(plan.price) : plan.price;
                                    const intPart = Math.floor(price);
                                    const decPart = price.toFixed(2).split('.')[1];
                                    const isLast = idx === displayedPlans.length - 1;

                                    const features = [
                                        { label: Number(plan.max_tenants) === 0 ? 'Sınırsız Kiracı' : `${plan.max_tenants} Kiracı`, included: true },
                                        { label: Number(plan.max_files) === 0 ? 'Sınırsız Dosya' : `${plan.max_files} Dosya/Belge`, included: true },
                                        { label: 'Gelişmiş Raporlama', included: plan.can_generate_reports },
                                        { label: 'Bildirim Sistemi', included: plan.can_receive_notifications },
                                        { label: 'Reklamsız Deneyim', included: !plan.show_ads },
                                    ];

                                    return (
                                        <div 
                                            key={plan.id}
                                            className={cn(
                                                "flex-1 flex flex-col px-8 py-10",
                                                !isLast && "md:border-r border-black/[0.06] border-b md:border-b-0"
                                            )}
                                        >
                                            <h3 className="text-[22px] font-medium text-[#0F1117] mb-1">{plan.name}</h3>
                                            <div className="flex items-baseline gap-0.5 mt-1 mb-3">
                                                <span className="text-[14px] text-[#0F1117]/30">₺</span>
                                                <span className="text-[40px] font-medium text-[#0F1117] leading-none tracking-tight">{intPart}</span>
                                                <span className="text-[14px] text-[#0F1117]/30 ml-1">.{decPart}</span>
                                                <span className="text-[14px] text-[#0F1117]/30 ml-1">/ {plan.duration_unit === 'month' ? 'ay' : 'yıl'}</span>
                                            </div>
                                            
                                            {plan.duration_unit === 'year' && (
                                                <p className="text-[12px] text-[#0F1117]/25 mb-8">
                                                    ≈ ₺{(price / 12).toFixed(2)} / ay
                                                </p>
                                            )}

                                            <div className="space-y-3.5 flex-1 mb-8 mt-4">
                                                {features.map((f, i) => (
                                                    <div key={i} className={cn("flex items-center gap-3", !f.included && "opacity-30")}>
                                                        <div className={cn(
                                                            "w-[18px] h-[18px] rounded-full flex items-center justify-center",
                                                            f.included ? "bg-[#1DA1F2]/15 text-[#1DA1F2]" : "bg-black/[0.08] text-[#0F1117]/40"
                                                        )}>
                                                            {f.included ? <Check className="w-3 h-3 stroke-[3]" /> : <X className="w-2.5 h-2.5 stroke-[2]" />}
                                                        </div>
                                                        <span className={cn(
                                                            "text-[14px]",
                                                            f.included ? "text-[#0F1117]/70" : "text-[#0F1117]/30 line-through"
                                                        )}>{f.label}</span>
                                                    </div>
                                                ))}
                                            </div>

                                            <Link
                                                to={PATHS.LOGIN}
                                                className={cn(
                                                    "w-full h-[44px] rounded-full text-[14px] font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.97]",
                                                    idx === 0 
                                                        ? "bg-[#1DA1F2] text-white hover:bg-[#1a8fd6] shadow-lg shadow-[#1DA1F2]/15" 
                                                        : "bg-black/[0.04] text-[#0F1117]/60 hover:bg-black/[0.07]"
                                                )}
                                            >
                                                Planı Seç <ArrowRight className="w-3.5 h-3.5" />
                                            </Link>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </AnimatedSection>
                </div>
            </section>

            {/* ── Testimonials ── */}
            <section id="testimonials" className="py-28 px-6 bg-[#FAFAFA]">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="text-center mb-20">
                        <p className="text-[12px] font-medium uppercase tracking-widest text-[#1DA1F2] mb-4">Referanslar</p>
                        <h2 className="text-[40px] md:text-[48px] font-medium text-[#0F1117] leading-tight tracking-tight">
                            Kullanıcılarımız ne diyor?
                        </h2>
                    </AnimatedSection>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-16">
                        <TestimonialCard
                            name="Mehmet Yılmaz"
                            role="Gayrimenkul Yatırımcısı"
                            text="Kiranet ile 15 mülkümü tek panelden yönetiyorum. Kira takibi artık zahmetsiz, ödeme hatırlatmaları sayesinde hiçbir ödemeyi kaçırmıyorum."
                            delay={0}
                        />
                        <TestimonialCard
                            name="Ayşe Kaya"
                            role="Emlak Danışmanı"
                            text="Müşterilerime sunduğum profesyonel raporlar sayesinde güvenilirliğim arttı. Arayüz çok temiz ve kullanımı kolay."
                            delay={0.1}
                        />
                        <TestimonialCard
                            name="Ahmet Demir"
                            role="Mülk Sahibi"
                            text="Mobil uygulaması harika. Tatildeyken bile kiracılarımla iletişim kurabiliyor, tüm finansal durumu anlık takip edebiliyorum."
                            delay={0.2}
                        />
                    </div>
                </div>
            </section>

            {/* ── CTA Section ── */}
            <section className="py-28 px-6">
                <div className="max-w-3xl mx-auto text-center">
                    <AnimatedSection>
                        <h2 className="text-[40px] md:text-[48px] font-medium text-[#0F1117] leading-tight tracking-tight mb-6">
                            Mülk yönetiminde<br />yeni döneme geçin.
                        </h2>
                        <p className="text-[16px] text-[#0F1117]/40 mb-10 max-w-lg mx-auto">
                            Hemen ücretsiz hesap oluşturun ve tüm özellikleri deneyimleyin.
                            Kredi kartı gerekmez.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link
                                to={PATHS.LOGIN}
                                className="w-full sm:w-auto text-[15px] font-medium text-white bg-[#1DA1F2] hover:bg-[#1a8fd6] px-10 py-4 rounded-full transition-all duration-200 flex items-center justify-center gap-2 shadow-xl shadow-[#1DA1F2]/20 active:scale-[0.98]"
                            >
                                Ücretsiz Başlayın <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ── Footer ── */}
            <footer className="border-t border-black/[0.04] py-12 px-6">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg overflow-hidden">
                            <img src="/assets/images/app_icon.png" alt="Kiranet" className="w-full h-full object-cover" />
                        </div>
                        <span className="text-[14px] font-medium text-[#0F1117]/70">Kiranet</span>
                        <span className="text-[13px] text-[#0F1117]/25 ml-2">© 2026 FatalSoft Inc.</span>
                    </div>

                    <div className="flex items-center gap-6">
                        <a href="mailto:fatalsoft.inc@gmail.com" className="text-[13px] text-[#0F1117]/40 hover:text-[#0F1117] transition-colors">İletişim</a>
                        <span className="text-[#0F1117]/10">·</span>
                        <a href="#" className="text-[13px] text-[#0F1117]/40 hover:text-[#0F1117] transition-colors">Gizlilik Politikası</a>
                        <span className="text-[#0F1117]/10">·</span>
                        <a href="#" className="text-[13px] text-[#0F1117]/40 hover:text-[#0F1117] transition-colors">Kullanım Şartları</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
