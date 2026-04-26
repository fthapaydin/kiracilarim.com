import {
    Wallet,
    AlertCircle,
    Activity,
    CreditCard,
    BarChart2,
    PieChart,
} from 'lucide-react';
import { dashboardService } from '@/features/dashboard/service';
import { formatCurrency } from '@/utils/format';
import { StatCard, StatCardSkeleton } from '@/components/shared/StatCard';
import { CollectionTrendChart } from './components/CollectionTrendChart';
import { UpcomingPaymentsList } from './components/UpcomingPaymentsList';

import { useQuery } from '@tanstack/react-query';
import { StatsResponse } from './types';

export default function HomePage() {
    const { 
        data: stats = null, 
        isLoading: loading, 
        error: fetchError 
    } = useQuery<StatsResponse>({
        queryKey: ['stats'],
        queryFn: async () => {
            return dashboardService.getStats();
        }
    });

    const error = fetchError ? 'Veriler yüklenirken bir hata oluştu.' : null;


    if (error) {
        return (
            <div className="h-[80vh] flex flex-col items-center justify-center gap-6">
                <div className="w-16 h-16 bg-red-400/10 rounded-full flex items-center justify-center">
                    <AlertCircle className="w-8 h-8 text-red-400" />
                </div>
                <div className="text-center px-4">
                    <h3 className="text-xl font-medium text-app-surface-onLight dark:text-white">Bir Şeyler Ters Gitti</h3>
                    <p className="text-app-light-muted dark:text-white/40 mt-2 max-w-xs mx-auto">{error}</p>
                </div>
                <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-3 bg-app-primary text-white rounded-xl font-medium hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                    Tekrar Dene
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-10">
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {loading ? (
                    <>
                        <StatCardSkeleton />
                        <StatCardSkeleton />
                        <StatCardSkeleton />
                    </>
                ) : stats ? (
                    <>
                        <StatCard label="Toplam Gelir" value={formatCurrency(stats.summary.total_income)} icon={Wallet} color="text-sky-400" bg="bg-sky-400/10" />
                        <StatCard label="Ortalama Kira" value={formatCurrency(stats.summary.average_rent)} icon={CreditCard} color="text-app-primary" bg="bg-app-primary/10" />
                        <StatCard label="Tahsilat Oranı" value={`%${stats.summary.collection_rate.toFixed(1)}`} icon={BarChart2} color="text-emerald-400" bg="bg-emerald-400/10" />
                    </>
                ) : null}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Collection Trends */}
                <div className="lg:col-span-2 space-y-6">
                    {loading ? (
                        <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-5 shadow-sm dark:shadow-none animate-pulse">
                            <div className="h-4 w-36 rounded bg-black/5 dark:bg-white/[0.06] mb-6" />
                            <div className="h-48 w-full rounded-xl bg-black/5 dark:bg-white/[0.06]" />
                        </div>
                    ) : (
                        stats && <CollectionTrendChart monthlyIncomeReport={stats.monthly_income_report} />
                    )}

                    {/* Secondary Metrics */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {loading ? (
                            <>
                                <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-5 flex items-center gap-4 shadow-sm dark:shadow-none animate-pulse">
                                    <div className="w-12 h-12 rounded-xl bg-black/5 dark:bg-white/[0.06] flex-shrink-0" />
                                    <div className="space-y-2">
                                        <div className="h-2.5 w-20 rounded bg-black/5 dark:bg-white/[0.06]" />
                                        <div className="h-5 w-16 rounded bg-black/5 dark:bg-white/[0.06]" />
                                    </div>
                                </div>
                                <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-5 flex items-center gap-4 shadow-sm dark:shadow-none animate-pulse">
                                    <div className="w-12 h-12 rounded-xl bg-black/5 dark:bg-white/[0.06] flex-shrink-0" />
                                    <div className="space-y-2">
                                        <div className="h-2.5 w-20 rounded bg-black/5 dark:bg-white/[0.06]" />
                                        <div className="h-5 w-24 rounded bg-black/5 dark:bg-white/[0.06]" />
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-5 flex items-center gap-4 shadow-sm dark:shadow-none">
                                    <div className="w-12 h-12 rounded-xl bg-purple-400/10 flex items-center justify-center text-purple-400">
                                        <PieChart className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-app-light-muted dark:text-white/40 font-medium uppercase">Doluluk Oranı</p>
                                        <h4 className="text-lg font-medium text-app-surface-onLight dark:text-white">%{Math.round((stats?.tenant_overview.active || 0) / (stats?.tenant_overview.total || 1) * 100)}</h4>
                                    </div>
                                </div>
                                <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-5 flex items-center gap-4 shadow-sm dark:shadow-none">
                                    <div className="w-12 h-12 rounded-xl bg-amber-400/10 flex items-center justify-center text-amber-400">
                                        <Activity className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-app-light-muted dark:text-white/40 font-medium uppercase">Bekleyen Bakiye</p>
                                        <h4 className="text-lg font-medium text-app-surface-onLight dark:text-white">{formatCurrency(stats?.financial_metrics.outstanding_balance || 0)}</h4>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Upcoming Payments List */}
                <div className="lg:col-span-1">
                    {loading ? (
                        <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-5 shadow-sm dark:shadow-none animate-pulse space-y-4">
                            <div className="h-4 w-32 rounded bg-black/5 dark:bg-white/[0.06]" />
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-black/5 dark:bg-white/[0.06] flex-shrink-0" />
                                    <div className="flex-1 space-y-1.5">
                                        <div className="h-3 w-28 rounded bg-black/5 dark:bg-white/[0.06]" />
                                        <div className="h-2.5 w-20 rounded bg-black/5 dark:bg-white/[0.04]" />
                                    </div>
                                    <div className="h-4 w-16 rounded bg-black/5 dark:bg-white/[0.06]" />
                                </div>
                            ))}
                        </div>
                    ) : (
                        stats && <UpcomingPaymentsList payments={stats.upcoming_payments} />
                    )}
                </div>
            </div>
        </div>
    );
}