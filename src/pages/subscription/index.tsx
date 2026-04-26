import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { differenceInDays } from 'date-fns';
import {
    Crown,
    Calendar,
    Users,
    FolderOpen,
    BarChart3,
    Bell,
    Shield,
    Sparkles,
    ArrowRight,
    Check,
    X,
} from 'lucide-react';
import { subscriptionService } from '@/features/subscription/service';
import { SubscriptionPlan, CurrentSubscription } from '@/features/subscription/types';
import { cn } from '@/lib/utils';
import { useAppDispatch } from '@/hooks';
import { setHeaderTitle, setHeaderLoading, resetHeader } from '@/features/ui';
import { PATHS } from '@/routes/paths';

// ─── Quota Bar ────────────────────────────────────────────────────────────────
function QuotaBar({ label, used, limit, unlimited }: {
    label: string; used: number; limit: number; unlimited: boolean;
}) {
    const pct = unlimited ? 100 : Math.min((used / (limit || 1)) * 100, 100);
    const near = !unlimited && pct > 80;

    return (
        <div className="space-y-1.5">
            <div className="flex items-center justify-between">
                <span className="text-xs text-app-light-muted dark:text-white/30">{label}</span>
                <span className="text-xs text-app-surface-onLight dark:text-white/70">
                    {used} / {unlimited ? '∞' : limit}
                </span>
            </div>
            <div className="h-1 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.06] overflow-hidden">
                <div
                    className={cn(
                        "h-full rounded-full transition-all duration-500",
                        unlimited ? "bg-app-primary/50" : near ? "bg-amber-500" : "bg-app-primary"
                    )}
                    style={{ width: `${pct}%` }}
                />
            </div>
        </div>
    );
}

// ─── Feature Row ─────────────────────────────────────────────────────────────
function FeatureRow({ label, included }: { label: string; included: boolean }) {
    return (
        <div className="flex items-center gap-3">
            <div className={cn(
                "w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0",
                included
                    ? "bg-app-primary/10 text-app-primary"
                    : "bg-black/[0.04] dark:bg-white/[0.04] text-app-light-muted dark:text-white/20"
            )}>
                {included ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
            </div>
            <span className={cn(
                "text-sm",
                included
                    ? "text-app-surface-onLight dark:text-white/80"
                    : "text-app-light-muted dark:text-white/25 line-through"
            )}>
                {label}
            </span>
        </div>
    );
}

// ─── Pricing Card ─────────────────────────────────────────────────────────────
function PricingCard({ plan, isCurrent, onPurchase }: {
    plan: SubscriptionPlan; isCurrent: boolean; onPurchase: () => void;
}) {
    const isPopular = plan.name.toLowerCase().includes('pro') && plan.duration_unit === 'year';
    const price = typeof plan.price === 'string' ? parseFloat(plan.price) : plan.price;
    const intPart = Math.floor(price);
    const decPart = price.toFixed(2).split('.')[1];

    const features = [
        { label: Number(plan.max_tenants) === 0 ? 'Sınırsız Kiracı' : `${plan.max_tenants} Kiracı`, included: true },
        { label: Number(plan.max_files) === 0 ? 'Sınırsız Dosya' : `${plan.max_files} Dosya/Belge`, included: true },
        { label: 'Gelişmiş Raporlama', included: plan.can_generate_reports },
        { label: 'Bildirim Sistemi', included: plan.can_receive_notifications },
        { label: 'Reklamsız Deneyim', included: !plan.show_ads },
    ];

    return (
        <div className={cn(
            "relative flex flex-col rounded-2xl border transition-all duration-200 overflow-hidden",
            isPopular
                ? "bg-white dark:bg-[#161922] border-app-primary/30 dark:border-app-primary/25 shadow-lg shadow-app-primary/5"
                : isCurrent
                    ? "bg-white dark:bg-[#161922] border-app-primary/25 dark:border-app-primary/20"
                    : "bg-white dark:bg-[#161922] border-app-light-border dark:border-white/6 hover:border-black/15 dark:hover:border-white/10"
        )}>
            {/* Top accent line for popular */}
            {isPopular && <div className="h-0.5 w-full bg-app-primary" />}

            {/* Badge — inside card, top-right corner */}
            {isPopular && !isCurrent && (
                <div className="absolute top-4 right-4 flex items-center gap-1 bg-app-primary/10 text-app-primary text-[10px] font-medium uppercase px-2.5 py-1 rounded-full border border-app-primary/20">
                    <Sparkles className="w-2.5 h-2.5" />
                    Popüler
                </div>
            )}
            {isCurrent && (
                <div className="absolute top-4 right-4 flex items-center gap-1 bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/20 text-[10px] px-2.5 py-1 font-medium uppercase rounded-full">
                    <Check className="w-2.5 h-2.5" />
                    Aktif
                </div>
            )}

            {/* Header */}
            <div className="px-6 pt-6 pb-5">
                <p className="text-[11px] font-medium text-app-light-muted dark:text-white/30 uppercase mb-4">
                    {plan.name}
                </p>
                {/* Price — large, anchored left */}
                <div className="flex items-start gap-1">
                    <span className="text-sm font-medium text-app-light-muted dark:text-white/40 mt-2.5">₺</span>
                    <span className={cn(
                        "text-5xl font-semibold leading-none",
                        isPopular ? "text-app-primary" : "text-app-surface-onLight dark:text-white"
                    )}>
                        {intPart}
                    </span>
                    <div className="flex flex-col mt-2">
                        <span className="text-base text-app-light-muted dark:text-white/40 leading-none">.{decPart}</span>
                        <span className="text-xs text-app-light-muted dark:text-white/30 leading-none mt-1.5">
                            / {plan.duration_unit === 'month' ? 'ay' : 'yıl'}
                        </span>
                    </div>
                </div>
                {plan.duration_unit === 'year' && (
                    <p className="text-xs text-app-light-muted dark:text-white/30 mt-2">
                        ≈ ₺{(price / 12).toFixed(2)} / ay
                    </p>
                )}
            </div>

            {/* Divider */}
            <div className="h-px bg-app-light-border dark:bg-white/[0.04] mx-6" />

            {/* Features */}
            <div className="flex-1 px-6 py-5 space-y-3">
                {features.map((f, i) => (
                    <div key={i} className="flex items-center gap-3">
                        <div className={cn(
                            "w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0",
                            f.included
                                ? isPopular
                                    ? "bg-app-primary/10 text-app-primary"
                                    : "bg-emerald-500/10 text-emerald-500 dark:text-emerald-400"
                                : "bg-black/[0.04] dark:bg-white/[0.04] text-app-light-muted dark:text-white/20"
                        )}>
                            {f.included ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                        </div>
                        <span className={cn(
                            "text-sm",
                            f.included
                                ? "text-app-surface-onLight dark:text-white/80"
                                : "text-app-light-muted dark:text-white/20 line-through"
                        )}>
                            {f.label}
                        </span>
                    </div>
                ))}
            </div>

            {/* CTA */}
            <div className="px-6 pb-6">
                <button
                    onClick={onPurchase}
                    disabled={isCurrent}
                    className={cn(
                        "cursor-pointer w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2",
                        isCurrent
                            ? "bg-black/[0.04] dark:bg-white/[0.04] text-app-light-muted dark:text-white/25 cursor-default"
                            : "bg-app-primary text-white hover:bg-app-primary/90 active:scale-[0.98] shadow-md shadow-app-primary/20"
                    )}
                >
                    {isCurrent ? 'Mevcut Plan' : <>Planı Seç <ArrowRight className="w-3.5 h-3.5" /></>}
                </button>
            </div>
        </div>
    );
}

// ─── Plan Skeleton ────────────────────────────────────────────────────────────
function PlanSkeleton() {
    return (
        <div className="bg-white dark:bg-[#161922] border border-app-light-border dark:border-white/[0.06] rounded-2xl p-5 animate-pulse space-y-4">
            <div className="h-3 w-20 rounded bg-black/5 dark:bg-white/5" />
            <div className="h-8 w-24 rounded bg-black/5 dark:bg-white/5" />
            <div className="h-px bg-black/5 dark:bg-white/5" />
            {[...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-black/5 dark:bg-white/5 flex-shrink-0" />
                    <div className="h-3 rounded bg-black/5 dark:bg-white/5" style={{ width: `${45 + i * 12}%` }} />
                </div>
            ))}
            <div className="h-11 rounded-xl bg-black/5 dark:bg-white/5" />
        </div>
    );
}

// ─── Billing Toggle ───────────────────────────────────────────────────────────
function BillingToggle({ value, onChange }: { value: 'month' | 'year'; onChange: (v: 'month' | 'year') => void }) {
    return (
        <div className="inline-flex p-1 gap-1 bg-app-light-variant dark:bg-white/[0.04] border border-app-light-border dark:border-white/[0.06] rounded-xl">
            {(['month', 'year'] as const).map((cycle) => (
                <button
                    key={cycle}
                    onClick={() => onChange(cycle)}
                    className={cn(
                        "px-5 py-2 text-sm font-medium rounded-lg transition-all duration-200",
                        value === cycle
                            ? "bg-white dark:bg-white/10 text-app-surface-onLight dark:text-white shadow-sm"
                            : "text-app-light-muted dark:text-white/40 hover:text-app-surface-onLight dark:hover:text-white/70"
                    )}
                >
                    {cycle === 'month' ? 'Aylık' : 'Yıllık'}
                </button>
            ))}
        </div>
    );
}

// ─── Right Sidebar Content ────────────────────────────────────────────────────
function SubscriptionSidebar({ sub }: { sub: CurrentSubscription | null | undefined }) {
    const isActive = sub?.status === 'active';
    const startsDate = sub?.starts_at ? new Date(sub.starts_at).toLocaleDateString('tr-TR') : null;
    const expiresDate = sub?.expires_at ? new Date(sub.expires_at).toLocaleDateString('tr-TR') : null;
    const daysLeft = sub?.expires_at ? differenceInDays(new Date(sub.expires_at), new Date()) : null;
    const totalDays = (sub?.starts_at && sub?.expires_at)
        ? differenceInDays(new Date(sub.expires_at), new Date(sub.starts_at))
        : null;
    const progress = (totalDays !== null && daysLeft !== null && totalDays > 0)
        ? Math.min(Math.max((daysLeft / totalDays) * 100, 0), 100)
        : null;
    const tenantsQuota = sub?.quotas?.tenants;
    const filesQuota = sub?.quotas?.files;

    return (
        <aside className={cn(
            "w-[280px] flex-shrink-0 h-full overflow-y-auto flex flex-col",
            "bg-white dark:bg-[#0F1117]",
            "border-l border-black/[0.08] dark:border-white/[0.08]",
            "pt-6 px-3"
        )}>
            <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3">
                Aboneliğim
            </p>

            {!sub ? (
                /* No subscription state */
                <div className="px-3 py-4">
                    <p className="text-sm text-app-light-muted dark:text-white/30">Aktif abonelik yok.</p>
                </div>
            ) : (
                <>
                    {/* Plan Name + Status */}
                    <div className="px-4 py-3 mb-2">
                        <div className="flex items-start justify-between gap-2 mb-1">
                            <p className="text-[15px] text-app-surface-onLight dark:text-white leading-snug">
                                {sub.plan_name}
                            </p>
                            <span className={cn(
                                "mt-0.5 text-[10px] font-medium uppercase px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0",
                                isActive
                                    ? "bg-emerald-500/10 text-emerald-500 dark:text-emerald-400"
                                    : "bg-red-500/10 text-red-500"
                            )}>
                                {isActive ? 'Aktif' : 'Pasif'}
                            </span>
                        </div>
                    </div>

                    <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 mb-3" />

                    {/* Dates */}
                    <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-2">
                        Süre
                    </p>
                    <div className="px-4 space-y-3 mb-4">
                        {startsDate && (
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-app-light-muted dark:text-white/40">Başlangıç</span>
                                <span className="text-sm text-app-surface-onLight dark:text-white">{startsDate}</span>
                            </div>
                        )}
                        {expiresDate && (
                            <div className="flex items-start justify-between">
                                <span className="text-sm text-app-light-muted dark:text-white/40 flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5" />
                                    Bitiş Tarihi
                                </span>
                                <div className="flex flex-col items-end">
                                    <span className="text-sm text-app-surface-onLight dark:text-white">{expiresDate}</span>
                                    {daysLeft !== null && daysLeft >= 0 && (
                                        <span className="text-[11px] text-app-primary font-medium mt-0.5 tracking-wide">({daysLeft} gün kaldı)</span>
                                    )}
                                </div>
                            </div>
                        )}

                        {progress !== null && (
                            <div className="pt-3 space-y-1.5">
                                <div className="flex items-center justify-between text-[10px]">
                                    <span className="text-app-light-muted dark:text-white/30 uppercase">Kalan Süre</span>
                                    <span className="text-app-primary">%{Math.round(progress)}</span>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.06] overflow-hidden">
                                    <div
                                        className={cn(
                                            "h-full rounded-full transition-all duration-1000",
                                            progress < 15 ? "bg-red-500" : progress < 35 ? "bg-amber-500" : "bg-app-primary"
                                        )}
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {(tenantsQuota || filesQuota) && (
                        <>
                            <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 mb-3" />
                            <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3">
                                Kullanım
                            </p>
                            <div className="px-4 space-y-4">
                                {tenantsQuota && (
                                    <QuotaBar
                                        label="Kiracı"
                                        used={tenantsQuota.used ?? 0}
                                        limit={tenantsQuota.limit ?? 0}
                                        unlimited={tenantsQuota.unlimited ?? false}
                                    />
                                )}
                                {filesQuota && (
                                    <QuotaBar
                                        label="Dosya"
                                        used={filesQuota.used ?? 0}
                                        limit={filesQuota.limit ?? 0}
                                        unlimited={filesQuota.unlimited ?? false}
                                    />
                                )}
                            </div>
                        </>
                    )}
                </>
            )}
        </aside>
    );
}

// ─── Sidebar Skeleton ─────────────────────────────────────────────────────────
function SidebarSkeleton() {
    return (
        <aside className={cn(
            "w-[280px] flex-shrink-0 h-full overflow-y-auto flex flex-col",
            "bg-white dark:bg-[#0F1117]",
            "border-l border-black/[0.08] dark:border-white/[0.08]",
            "pt-6 px-3"
        )}>
            <div className="px-3 space-y-4 animate-pulse">
                <div className="h-3 w-16 rounded bg-black/5 dark:bg-white/5" />
                <div className="space-y-2 px-1">
                    <div className="h-4 w-32 rounded bg-black/5 dark:bg-white/5" />
                    <div className="h-3 w-20 rounded bg-black/5 dark:bg-white/5" />
                </div>
                <div className="h-px bg-black/5 dark:bg-white/5" />
                <div className="space-y-3 px-1">
                    <div className="h-3 w-24 rounded bg-black/5 dark:bg-white/5" />
                    <div className="h-3 w-28 rounded bg-black/5 dark:bg-white/5" />
                </div>
                <div className="h-px bg-black/5 dark:bg-white/5" />
                <div className="space-y-3 px-1">
                    <div className="h-1.5 w-full rounded-full bg-black/5 dark:bg-white/5" />
                    <div className="h-1.5 w-full rounded-full bg-black/5 dark:bg-white/5" />
                </div>
            </div>
        </aside>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function SubscriptionPage() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [billingCycle, setBillingCycle] = useState<'month' | 'year'>('year');
    const [portalTarget, setPortalTarget] = useState<Element | null>(null);

    const { data: currentSub, isLoading: isLoadingCurrent } = useQuery({
        queryKey: ['subscription', 'current'],
        queryFn: () => subscriptionService.getCurrentSubscription(),
    });

    const { data: plans = [], isLoading: isLoadingPlans } = useQuery({
        queryKey: ['subscription', 'plans'],
        queryFn: () => subscriptionService.getPlans(),
    });

    useEffect(() => {
        dispatch(setHeaderTitle('Abonelik'));
        dispatch(setHeaderLoading(isLoadingCurrent || isLoadingPlans));
        return () => { dispatch(resetHeader()); };
    }, [isLoadingCurrent, isLoadingPlans, dispatch]);

    useEffect(() => {
        setPortalTarget(document.getElementById('right-sidebar-portal'));
    }, []);

    const monthlyPlans = plans.filter(p =>
        p.duration_unit === 'month' || (!p.duration_unit && parseFloat(String(p.price)) < 100)
    );
    const yearlyPlans = plans.filter(p =>
        p.duration_unit === 'year' || (!p.duration_unit && parseFloat(String(p.price)) >= 100)
    );
    const displayedPlans = billingCycle === 'month' ? monthlyPlans : yearlyPlans;

    return (
        <>
            {/* ── Main Content ── */}
            <div className="space-y-6">
                {/* Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-app-primary/10 flex items-center justify-center text-app-primary">
                            <Crown className="w-4 h-4" />
                        </div>
                        <h2 className="text-base text-app-surface-onLight dark:text-white">Planlar</h2>
                    </div>
                    <BillingToggle value={billingCycle} onChange={setBillingCycle} />
                </div>

                {/* Plan Grid */}
                {isLoadingPlans ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[...Array(2)].map((_, i) => <PlanSkeleton key={i} />)}
                    </div>
                ) : displayedPlans.length === 0 ? (
                    <div className="py-20 text-center">
                        <p className="text-sm text-app-light-muted dark:text-white/30">
                            Bu kategoride henüz plan bulunmuyor.
                        </p>
                    </div>
                ) : (
                    <motion.div
                        key={billingCycle}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                        {displayedPlans.map(plan => (
                            <PricingCard
                                key={plan.id}
                                plan={plan}
                                isCurrent={currentSub?.plan_id === plan.id}
                                onPurchase={() => navigate(PATHS.CHECKOUT, { state: { plan } })}
                            />
                        ))}
                    </motion.div>
                )}
            </div>

            {/* ── Right Sidebar via Portal ── */}
            {portalTarget && createPortal(
                isLoadingCurrent
                    ? <SidebarSkeleton />
                    : <SubscriptionSidebar sub={currentSub} />,
                portalTarget
            )}
        </>
    );
}
