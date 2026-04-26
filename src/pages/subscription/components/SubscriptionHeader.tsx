import React from 'react';
import { CurrentSubscription } from '@/features/subscription/types';
import { cn } from '@/lib/utils';
import { Crown, CheckCircle2, AlertCircle, Calendar } from 'lucide-react';

interface SubscriptionHeaderProps {
    subscription: CurrentSubscription | null;
}

export const SubscriptionHeader: React.FC<SubscriptionHeaderProps> = ({ subscription }) => {
    if (!subscription) {
        return (
            <div className="bg-app-light-variant dark:bg-white/5 border border-app-light-border dark:border-white/10 rounded-3xl p-6 flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-medium text-app-surface-onLight dark:text-white flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-amber-500" />
                        Aktif Abonelik Yok
                    </h2>
                    <p className="text-sm text-app-light-muted dark:text-white/40 mt-1">
                        Sistemi tam kapasite kullanmak için bir paket seçin.
                    </p>
                </div>
            </div>
        );
    }

    const isActive = subscription.status === 'active';
    const isPremium = subscription.plan_name.toLowerCase().includes('premium') || subscription.plan_name.toLowerCase().includes('pro');

    return (
        <div className={cn(
            "relative overflow-hidden rounded-3xl p-6 border",
            isPremium
                ? "bg-gradient-to-br from-app-primary/10 to-transparent border-app-primary/20 dark:from-app-primary/20 dark:border-app-primary/30"
                : "bg-app-light-variant dark:bg-white/5 border-app-light-border dark:border-white/10"
        )}>
            {/* Background Glow for Premium */}
            {isPremium && (
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-app-primary/20 blur-[80px] rounded-full pointer-events-none" />
            )}

            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className={cn(
                            "w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg",
                            isPremium ? "bg-gradient-to-br from-app-primary to-app-primary-muted text-white shadow-app-primary/30" : "bg-white dark:bg-[#1A1D27] text-app-primary"
                        )}>
                            <Crown className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-xl font-semibold text-app-surface-onLight dark:text-white">
                                    {subscription.plan_name}
                                </h2>
                                <span className={cn(
                                    "text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-full",
                                    isActive
                                        ? "bg-emerald-500/10 text-emerald-500"
                                        : "bg-red-500/10 text-red-500"
                                )}>
                                    {isActive ? 'Aktif' : 'Pasif'}
                                </span>
                            </div>
                            <p className="text-sm text-app-light-muted dark:text-white/40 mt-0.5 flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5" />
                                {subscription.expires_at ? `Yenilenme: ${new Date(subscription.expires_at).toLocaleDateString('tr-TR')}` : 'Süresiz'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Quotas / Limits Summary */}
                <div className="flex flex-wrap items-center gap-4">
                    <QuotaItem label="Kiracı" value={subscription.quotas?.tenants?.used || 0} max={subscription.max_tenants} />
                    <QuotaItem label="Dosya" value={subscription.quotas?.files?.used || 0} max={subscription.max_files} />
                </div>
            </div>
        </div>
    );
};

const QuotaItem = ({ label, value, max }: { label: string; value: number; max: number }) => {
    const isUnlimited = max === 0 || max === 9999 || max === -1;
    const percentage = isUnlimited ? 0 : Math.min((value / max) * 100, 100);
    const isNearingLimit = !isUnlimited && percentage > 80;

    return (
        <div className="bg-white/50 dark:bg-[#0F1117]/50 backdrop-blur-md border border-black/5 dark:border-white/5 rounded-2xl px-4 py-3 min-w-[140px]">
            <p className="text-[10px] font-medium text-app-light-muted dark:text-white/40 uppercase tracking-widest mb-1">
                {label} Limitİ
            </p>
            <div className="flex items-end justify-between gap-4 mb-2">
                <span className="text-lg font-semibold text-app-surface-onLight dark:text-white leading-none">
                    {value} <span className="text-sm font-normal text-app-light-muted dark:text-white/30">/ {isUnlimited ? '∞' : max}</span>
                </span>
            </div>
            {!isUnlimited && (
                <div className="w-full h-1.5 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                    <div 
                        className={cn(
                            "h-full rounded-full transition-all duration-500",
                            isNearingLimit ? "bg-amber-500" : "bg-app-primary"
                        )}
                        style={{ width: `${percentage}%` }}
                    />
                </div>
            )}
        </div>
    );
};
