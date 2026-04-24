import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
    Wallet, 
    Calendar, 
    Clock,
    AlertCircle,
    Loader2,
    TrendingUp,
    Activity,
    CreditCard,
    ChevronRight,
    ArrowUpRight,
    Building2,
    CheckCircle2,
    BarChart2,
    PieChart
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { dashboardService } from '@/features/dashboard/service';

interface StatsResponse {
    summary: {
        total_income: number;
        average_rent: number;
        active_tenants: number;
        collection_rate: number;
        total_deposits: number;
    };
    tenant_overview: {
        active: number;
        total: number;
        archived: number;
        locked: number;
    };
    monthly_income_report: Array<{
        month_name: string;
        total_income: number;
        total_due: number;
    }>;
    upcoming_payments: Array<{
        id: number;
        tenant_name: string;
        amount: string;
        payment_date: string;
        days_until_due: number;
    }>;
    financial_metrics: {
        total_due: number;
        total_paid: number;
        outstanding_balance: number;
        monthly_potential_income: number;
    };
}

export default function ReportsPage() {
    const [stats, setStats] = useState<StatsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const statsData = await dashboardService.getStats();
                setStats(statsData);
                setError(null);
            } catch (err) {
                console.error('Fetch stats error:', err);
                setError('Raporlar yüklenirken bir hata oluştu.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-10 h-10 text-[#1DA1F2] animate-spin" />
                <p className="text-app-light-muted dark:text-white/40 text-sm font-medium animate-pulse">Raporlar hazırlanıyor...</p>
            </div>
        );
    }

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
                    className="px-6 py-3 bg-[#1DA1F2] text-white rounded-xl font-medium hover:bg-[#1991DA] transition-all"
                >
                    Tekrar Dene
                </button>
            </div>
        );
    }

    const summaryItems = stats ? [
        { name: 'Toplam Gelir', value: `₺${stats.summary.total_income.toLocaleString('tr-TR')}`, icon: Wallet, color: 'text-sky-400', bg: 'bg-sky-400/10' },
        { name: 'Ortalama Kira', value: `₺${stats.summary.average_rent.toLocaleString('tr-TR')}`, icon: CreditCard, color: 'text-[#1DA1F2]', bg: 'bg-[#1DA1F2]/10' },
        { name: 'Tahsilat Oranı', value: `%${stats.summary.collection_rate.toFixed(1)}`, icon: BarChart2, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    ] : [];

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-medium tracking-tight text-app-surface-onLight dark:text-white">Servisler</h1>
                <p className="text-sm text-app-light-muted dark:text-white/40 mt-1">Raporlar ve mülk yönetim servisleri.</p>
            </div>

            {/* Mobile-Style Summary Cards (ReportSummaryCards.dart) */}
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
                {summaryItems.map((stat, i) => (
                    <motion.div
                        key={stat.name}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="min-w-[180px] flex-1 bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 p-5 rounded-2xl relative overflow-hidden group shadow-sm dark:shadow-none"
                    >
                        <div className="relative z-10 flex flex-col h-full justify-between gap-6">
                            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", stat.bg, stat.color)}>
                                <stat.icon className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-[10px] text-app-light-muted dark:text-white/40 font-medium uppercase tracking-[0.1em]">{stat.name}</p>
                                <h3 className="text-xl font-medium mt-1 text-app-surface-onLight dark:text-white tracking-tight">{stat.value}</h3>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Collection Trends (Matches Mobile Analytics) */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-6 shadow-sm dark:shadow-none">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-sm font-medium text-app-surface-onLight dark:text-white/80">Tahsilat Trendi</h3>
                            <div className="flex gap-4">
                                <div className="flex items-center gap-2 text-[10px] font-bold text-app-light-muted dark:text-white/20">
                                    <div className="w-2 h-2 rounded-full bg-app-primary" /> GELİR
                                </div>
                                <div className="flex items-center gap-2 text-[10px] font-bold text-app-light-muted dark:text-white/20">
                                    <div className="w-2 h-2 rounded-full bg-app-light-variant dark:bg-white/5 border border-app-light-border dark:border-white/10" /> HEDEF
                                </div>
                            </div>
                        </div>

                        <div className="h-64 flex items-end justify-between gap-4 px-2">
                            {stats?.monthly_income_report.slice(-6).map((report, i) => {
                                const max = Math.max(...stats.monthly_income_report.map(r => Math.max(r.total_due, r.total_income, 1)));
                                const incomeHeight = (report.total_income / max) * 100;
                                const dueHeight = (report.total_due / max) * 100;
                                
                                return (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-4 group">
                                        <div className="w-full relative h-full flex items-end justify-center">
                                            {/* Target Bar */}
                                            <div 
                                                className="absolute w-2 bg-app-light-variant dark:bg-white/5 rounded-full"
                                                style={{ height: `${Math.max(dueHeight, 5)}%` }}
                                            />
                                            {/* Actual Bar */}
                                            <motion.div 
                                                initial={{ height: 0 }}
                                                animate={{ height: `${Math.max(incomeHeight, 5)}%` }}
                                                className="w-4 bg-[#1DA1F2] rounded-t-lg relative z-10"
                                            />
                                        </div>
                                        <span className="text-[10px] text-app-light-muted dark:text-white/20 font-bold uppercase tracking-wider">
                                            {report.month_name.substring(0, 3)}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Secondary Metrics */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-5 flex items-center gap-4 shadow-sm dark:shadow-none">
                            <div className="w-12 h-12 rounded-xl bg-purple-400/10 flex items-center justify-center text-purple-400">
                                <PieChart className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-[10px] text-app-light-muted dark:text-white/40 font-medium uppercase tracking-[0.15em]">Doluluk Oranı</p>
                                <h4 className="text-lg font-medium text-app-surface-onLight dark:text-white tracking-tight">%{Math.round((stats?.tenant_overview.active || 0) / (stats?.tenant_overview.total || 1) * 100)}</h4>
                            </div>
                        </div>
                        <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-5 flex items-center gap-4 shadow-sm dark:shadow-none">
                            <div className="w-12 h-12 rounded-xl bg-amber-400/10 flex items-center justify-center text-amber-400">
                                <Activity className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-[10px] text-app-light-muted dark:text-white/40 font-medium uppercase tracking-[0.15em]">Bekleyen Bakiye</p>
                                <h4 className="text-lg font-medium text-app-surface-onLight dark:text-white tracking-tight">₺{stats?.financial_metrics.outstanding_balance.toLocaleString('tr-TR')}</h4>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Upcoming Payments (UpcomingPaymentsList.dart) */}
                <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl flex flex-col h-fit shadow-sm dark:shadow-none">
                    <div className="p-6 border-b border-app-light-border dark:border-white/5 flex items-center justify-between">
                        <h3 className="text-sm font-medium text-app-surface-onLight dark:text-white/80">Yaklaşan Tahsilatlar</h3>
                        <div className="w-6 h-6 rounded-lg bg-app-primary/10 flex items-center justify-center text-app-primary">
                            <Clock className="w-3.5 h-3.5" />
                        </div>
                    </div>

                    <div className="p-4 space-y-3 max-h-[460px] overflow-y-auto custom-scrollbar">
                        {stats?.upcoming_payments.length === 0 ? (
                            <div className="py-12 flex flex-col items-center justify-center gap-3 opacity-20">
                                <CheckCircle2 className="w-10 h-10" />
                                <p className="text-sm italic">Yaklaşan ödeme bulunmuyor</p>
                            </div>
                        ) : stats?.upcoming_payments.map((payment, i) => {
                            const isUrgent = payment.days_until_due <= 3;
                            return (
                                <motion.div 
                                    key={payment.id}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="p-4 rounded-xl bg-app-light-variant dark:bg-white/[0.02] border border-app-light-border dark:border-white/5 flex items-center gap-4 group hover:bg-app-light-border dark:hover:bg-white/[0.04] transition-all cursor-pointer"
                                >
                                    <div className={cn(
                                        "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
                                        isUrgent ? "bg-red-400/10 text-red-400" : "bg-[#1DA1F2]/10 text-[#1DA1F2]"
                                    )}>
                                        <Calendar className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-medium text-app-surface-onLight dark:text-white truncate">{payment.tenant_name}</h4>
                                        <p className="text-[11px] text-app-light-muted dark:text-white/40 mt-1">{payment.payment_date}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-medium text-app-surface-onLight dark:text-white">₺{parseFloat(payment.amount).toLocaleString('tr-TR')}</p>
                                        <div className={cn(
                                            "mt-1 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-tight",
                                            isUrgent ? "bg-red-400/10 text-red-400" : "bg-app-light-variant dark:bg-white/5 text-app-light-muted dark:text-white/40"
                                        )}>
                                            {payment.days_until_due} GÜN KALDI
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>

                    <div className="p-4 pt-0 mt-auto">
                        <button className="w-full py-3 rounded-xl bg-app-light-variant dark:bg-white/5 text-[10px] font-medium text-app-light-muted dark:text-white/40 uppercase tracking-[0.15em] hover:bg-app-light-border dark:hover:bg-white/10 hover:text-app-surface-onLight dark:hover:text-white transition-all flex items-center justify-center gap-2 group">
                            Tümünü Gör <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}