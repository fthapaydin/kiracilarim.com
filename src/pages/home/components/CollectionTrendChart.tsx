import { formatCurrency } from '@/utils/format';
import { motion } from 'framer-motion';

interface CollectionTrendChartProps {
    monthlyIncomeReport: Array<{
        month_name: string;
        total_income: number;
        total_due: number;
    }>;
}

export const CollectionTrendChart = ({ monthlyIncomeReport }: CollectionTrendChartProps) => {
    const lastSixMonths = monthlyIncomeReport.slice(-6);
    const maxVal = Math.max(...monthlyIncomeReport.map(r => Math.max(r.total_due, r.total_income, 1)));

    return (
        <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-3xl p-8 shadow-sm dark:shadow-none relative overflow-hidden group">
            <div className="flex items-center justify-between mb-10">
                <div>
                    <h3 className="text-[16px] font-semibold text-app-surface-onLight dark:text-white">Tahsilat Trendi</h3>
                    <p className="text-[11px] text-app-light-muted dark:text-white/30 mt-0.5">Son 6 aylık gelir ve hedef karşılaştırması</p>
                </div>
                <div className="flex gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-app-primary shadow-sm shadow-app-primary/20" />
                        <span className="text-[10px] font-bold text-app-light-muted dark:text-white/30 uppercase">GELİR</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10" />
                        <span className="text-[10px] font-bold text-app-light-muted dark:text-white/30 uppercase">HEDEF</span>
                    </div>
                </div>
            </div>

            <div className="h-64 relative flex items-end justify-between gap-2 px-2">
                {/* Background Grid Lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-[0.03] dark:opacity-[0.05]">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="w-full h-px bg-current" />
                    ))}
                </div>

                {lastSixMonths.map((report, i) => {
                    const incomeHeight = (report.total_income / maxVal) * 100;
                    const dueHeight = (report.total_due / maxVal) * 100;

                    return (
                        <div key={i} className="flex-1 flex flex-col items-center gap-4 group/bar relative z-10">
                            <div className="w-full relative h-48 flex items-end justify-center">
                                {/* Target Bar (Wider/Subtle) */}
                                <div
                                    className="absolute w-6 bg-black/[0.04] dark:bg-white/[0.04] rounded-t-xl border border-black/5 dark:border-white/5 transition-all group-hover/bar:bg-black/[0.06] dark:group-hover/bar:bg-white/[0.06]"
                                    style={{ height: `${Math.max(dueHeight, 2)}%` }}
                                />
                                {/* Actual Bar (Narrower/Vibrant) */}
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: `${Math.max(incomeHeight, 2)}%` }}
                                    transition={{ duration: 1, ease: "easeOut", delay: i * 0.1 }}
                                    className="w-4 bg-gradient-to-t from-app-primary to-app-primary/80 rounded-t-lg relative z-10 shadow-lg shadow-app-primary/10"
                                />

                                {/* Tooltip on Hover */}
                                <div className="absolute -top-10 opacity-0 group-hover/bar:opacity-100 transition-all duration-300 pointer-events-none translate-y-2 group-hover/bar:translate-y-0">
                                    <div data-sr-mask className="bg-[#0F1117] text-white text-[10px] py-1.5 px-3 rounded-lg shadow-xl whitespace-nowrap">
                                        {formatCurrency(report.total_income)}
                                    </div>
                                    <div className="w-2 h-2 bg-[#0F1117] rotate-45 mx-auto -mt-1" />
                                </div>
                            </div>
                            <span className="text-[11px] text-app-light-muted dark:text-white/30 font-semibold uppercase tracking-tighter group-hover/bar:text-app-primary transition-colors">
                                {report.month_name.split(' ')[0].substring(0, 3)}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
