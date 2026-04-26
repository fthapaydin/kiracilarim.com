import React from 'react';
import { SubscriptionPlan } from '@/features/subscription/types';
import { cn } from '@/lib/utils';
import { Check, X, ArrowRight, Star } from 'lucide-react';
import { formatCurrency } from '@/utils/format';

interface PricingCardProps {
    plan: SubscriptionPlan;
    isCurrent: boolean;
    onPurchase: () => void;
}

export const PricingCard: React.FC<PricingCardProps> = ({ plan, isCurrent, onPurchase }) => {
    const isPremium = plan.price > 100 || plan.name.toLowerCase().includes('pro') || plan.name.toLowerCase().includes('premium');

    // Derived features for display based on boolean flags and limits
    const features = [
        { name: `${plan.max_tenants === 0 || plan.max_tenants === 9999 ? 'Sınırsız' : plan.max_tenants} Kiracı Ekleme`, included: true },
        { name: `${plan.max_files === 0 || plan.max_files === 9999 ? 'Sınırsız' : plan.max_files} Dosya/Belge Yükleme`, included: true },
        { name: 'Gelişmiş Finansal Raporlar', included: plan.can_generate_reports },
        { name: 'SMS & Email Bildirimleri', included: plan.can_receive_notifications },
        { name: 'Reklamsız Deneyim', included: !plan.show_ads },
    ];

    return (
        <div className={cn(
            "relative flex flex-col p-6 rounded-[24px] border transition-all duration-300",
            isPremium
                ? "bg-white dark:bg-[#1A1D27] border-app-primary shadow-xl shadow-app-primary/10 scale-[1.02] z-10"
                : "bg-app-light-variant dark:bg-[#0F1117] border-app-light-border dark:border-white/10 hover:border-app-light-border-hover dark:hover:border-white/20"
        )}>
            {/* Popular Badge */}
            {isPremium && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-app-primary to-app-primary-muted text-white text-[10px] font-bold uppercase tracking-wider py-1 px-3 rounded-full flex items-center gap-1 shadow-md">
                    <Star className="w-3 h-3 fill-white/80" />
                    En Çok Tercih Edilen
                </div>
            )}

            <div className="mb-6">
                <h3 className={cn(
                    "text-xl font-semibold mb-2",
                    isPremium ? "text-app-primary" : "text-app-surface-onLight dark:text-white"
                )}>
                    {plan.name}
                </h3>
                {plan.description && (
                    <p className="text-sm text-app-light-muted dark:text-white/40 mb-4 h-10">
                        {plan.description}
                    </p>
                )}
                <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-app-surface-onLight dark:text-white">
                        {formatCurrency(plan.price)}
                    </span>
                    <span className="text-sm text-app-light-muted dark:text-white/40 font-medium">
                        / {plan.duration_formatted || (plan.duration_unit === 'month' ? 'ay' : 'yıl')}
                    </span>
                </div>
            </div>

            <div className="flex-1 space-y-3 mb-8">
                {features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                        <div className={cn(
                            "mt-0.5 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0",
                            feature.included
                                ? (isPremium ? "bg-app-primary/10 text-app-primary" : "bg-emerald-500/10 text-emerald-500")
                                : "bg-black/5 dark:bg-white/5 text-app-light-muted dark:text-white/30"
                        )}>
                            {feature.included ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                        </div>
                        <span className={cn(
                            "text-sm leading-tight",
                            feature.included ? "text-app-surface-onLight dark:text-white/80" : "text-app-light-muted dark:text-white/30 line-through"
                        )}>
                            {feature.name}
                        </span>
                    </div>
                ))}
            </div>

            <button
                onClick={onPurchase}
                disabled={isCurrent}
                className={cn(
                    "w-full py-3.5 rounded-xl text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2",
                    isCurrent
                        ? "bg-black/5 dark:bg-white/5 text-app-light-muted dark:text-white/40 cursor-default"
                        : isPremium
                            ? "bg-app-primary text-white hover:bg-app-primary-muted shadow-lg shadow-app-primary/20 hover:shadow-app-primary/30"
                            : "bg-white dark:bg-[#1A1D27] text-app-surface-onLight dark:text-white border border-app-light-border dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
                )}
            >
                {isCurrent ? 'Mevcut Plan' : 'Planı Seç'}
                {!isCurrent && <ArrowRight className="w-4 h-4" />}
            </button>
        </div>
    );
};
