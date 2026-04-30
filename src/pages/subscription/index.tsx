import { differenceInDays } from 'date-fns';
import {
    Calendar,
    ArrowRight,
    Check,
    X,
    Crown,
} from 'lucide-react';
import { SubscriptionPlan, CurrentSubscription } from '@/features/subscription/types';
import { cn } from '@/lib/utils';
import { useAppDispatch, usePageTitle } from '@/hooks';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { subscriptionService } from '@/features/subscription/service';
import { motion } from 'framer-motion';
import { PATHS } from '@/routes/paths';
import { createPortal } from 'react-dom';
import { resetHeader, setHeaderLoading, setHeaderTitle } from '@/features/ui';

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

function PricingColumn({ plan, isCurrent, onPurchase, isLast }: {
    plan: SubscriptionPlan; isCurrent: boolean; onPurchase: () => void; isLast: boolean;
}) {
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
            "relative flex flex-col flex-1 min-w-0",
            !isLast && "border-r border-black/[0.06] dark:border-white/[0.06]"
        )}>
            {/* Plan Name + Badge */}
            <div className="px-8 pt-8 pb-2">
                <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-[22px] font-medium text-app-surface-onLight dark:text-white leading-tight">
                        {plan.name}
                    </h3>
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-0.5 mt-1">
                    <span className="text-[15px] font-medium text-app-light-muted dark:text-white/30">₺</span>
                    <span className="text-[40px] font-medium leading-none text-app-surface-onLight dark:text-white tracking-tight">
                        {intPart}
                    </span>
                    <span className="text-[18px] font-medium text-app-light-muted dark:text-white/40 leading-none">.{decPart}</span>
                    <span className="text-[13px] font-medium text-app-light-muted dark:text-white/30 ml-1">
                        / {plan.duration_unit === 'month' ? 'ay' : 'yıl'}
                    </span>
                </div>

                {plan.duration_unit === 'year' && (
                    <p className="text-[12px] text-app-light-muted dark:text-white/25 mt-2">
                        ≈ ₺{(price / 12).toFixed(2)} / ay
                    </p>
                )}
            </div>

            {/* Status badge row */}
            <div className="px-8 pt-3 pb-6">
                {isCurrent ? (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-500 dark:text-emerald-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                        Mevcut planınız
                    </span>
                ) : (
                    <span className="text-[12px] text-app-light-muted dark:text-white/25">
                        {plan.duration_unit === 'year' ? 'Yıllık faturalandırma' : 'Aylık faturalandırma'}
                    </span>
                )}
            </div>

            {/* Features */}
            <div className="flex-1 px-8 space-y-4 pb-6">
                {features.map((f, i) => (
                    <div key={i} className={cn(
                        "flex items-center gap-3",
                        !f.included && "opacity-30"
                    )}>
                        <div className={cn(
                            "w-[18px] h-[18px] rounded-full flex items-center justify-center flex-shrink-0",
                            f.included
                                ? "bg-app-primary/15 text-app-primary"
                                : "bg-black/[0.08] dark:bg-white/[0.08] text-app-light-muted dark:text-white/40"
                        )}>
                            {f.included ? <Check className="w-3 h-3 stroke-[3]" /> : <X className="w-3 h-3 stroke-[2]" />}
                        </div>
                        <span className={cn(
                            "text-[14px]",
                            f.included
                                ? "text-app-surface-onLight dark:text-white/80"
                                : "text-app-light-muted dark:text-white/30 line-through"
                        )}>
                            {f.label}
                        </span>
                    </div>
                ))}
            </div>

            {/* CTA */}
            <div className="px-8 pb-8">
                <button
                    onClick={onPurchase}
                    disabled={isCurrent}
                    className={cn(
                        "cursor-pointer w-full h-[44px] rounded-full text-[14px] font-medium transition-all duration-200 flex items-center justify-center gap-2",
                        isCurrent
                            ? "bg-black/[0.04] dark:bg-white/[0.04] text-app-light-muted dark:text-white/30 cursor-default"
                            : "bg-app-primary text-white hover:bg-app-primary/90 active:scale-[0.97] shadow-lg shadow-app-primary/15"
                    )}
                >
                    {isCurrent ? 'Mevcut Plan' : <>Planı Seç <ArrowRight className="w-3.5 h-3.5" /></>}
                </button>
            </div>
        </div>
    );
}

// ─── Plan Column Skeleton ─────────────────────────────────────────────────────
function PlanColumnSkeleton({ isLast }: { isLast: boolean }) {
    return (
        <div className={cn(
            "flex flex-col flex-1 min-w-0 animate-pulse",
            !isLast && "border-r border-black/[0.06] dark:border-white/[0.06]"
        )}>
            <div className="px-8 pt-8 pb-2">
                <div className="h-6 w-28 rounded bg-black/5 dark:bg-white/5 mb-3" />
                <div className="flex items-baseline gap-1">
                    <div className="h-10 w-20 rounded bg-black/5 dark:bg-white/5" />
                    <div className="h-4 w-12 rounded bg-black/5 dark:bg-white/5" />
                </div>
                <div className="h-3 w-24 rounded bg-black/5 dark:bg-white/5 mt-3" />
            </div>
            <div className="px-8 pt-3 pb-6">
                <div className="h-3 w-32 rounded bg-black/5 dark:bg-white/5" />
            </div>
            <div className="flex-1 px-8 space-y-4 pb-6">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center gap-3">
                        <div className="w-[18px] h-[18px] rounded-full bg-black/5 dark:bg-white/5 flex-shrink-0" />
                        <div className="h-3.5 rounded bg-black/5 dark:bg-white/5" style={{ width: `${50 + i * 8}%` }} />
                    </div>
                ))}
            </div>
            <div className="px-8 pb-8">
                <div className="h-[44px] w-full rounded-full bg-black/5 dark:bg-white/5" />
            </div>
        </div>
    );
}

// ─── Billing Toggle ───────────────────────────────────────────────────────────
function BillingToggle({ value, onChange }: { value: 'month' | 'year'; onChange: (v: 'month' | 'year') => void }) {
    return (
        <div className="inline-flex p-1 gap-0.5 bg-black/[0.04] dark:bg-white/[0.04] rounded-full">
            {(['month', 'year'] as const).map((cycle) => (
                <button
                    key={cycle}
                    onClick={() => onChange(cycle)}
                    className={cn(
                        "px-5 py-2 text-[13px] font-medium rounded-full transition-all duration-200",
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
                                        <span className="text-[11px] text-app-primary font-medium mt-0.5">({daysLeft} gün kaldı)</span>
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
    usePageTitle("Abonelik")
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
            <div className="space-y-8">
                {/* Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-app-primary/10 flex items-center justify-center text-app-primary">
                            <Crown className="w-4 h-4" />
                        </div>
                        <h2 className="text-[17px] font-medium text-app-surface-onLight dark:text-white">Planlar</h2>
                    </div>
                    <BillingToggle value={billingCycle} onChange={setBillingCycle} />
                </div>

                {/* Plan Columns */}
                {isLoadingPlans ? (
                    <div className="flex flex-col md:flex-row">
                        {[...Array(2)].map((_, i) => <PlanColumnSkeleton key={i} isLast={i === 1} />)}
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
                        transition={{ duration: 0.25 }}
                        className="flex flex-col md:flex-row"
                    >
                        {displayedPlans.map((plan, idx) => (
                            <PricingColumn
                                key={plan.id}
                                plan={plan}
                                isCurrent={currentSub?.plan_id === plan.id}
                                onPurchase={() => navigate(PATHS.CHECKOUT, { state: { plan } })}
                                isLast={idx === displayedPlans.length - 1}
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
