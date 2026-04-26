import { motion } from 'framer-motion';

interface CollectionTrendChartProps {
    monthlyIncomeReport: Array<{
        month_name: string;
        total_income: number;
        total_due: number;
    }>;
}

export const CollectionTrendChart = ({ monthlyIncomeReport }: CollectionTrendChartProps) => {
    return (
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
                {monthlyIncomeReport.slice(-6).map((report, i) => {
                    const max = Math.max(...monthlyIncomeReport.map(r => Math.max(r.total_due, r.total_income, 1)));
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
                            <span className="text-[10px] text-app-light-muted dark:text-white/20 font-bold uppercase tracking-normal">
                                {report.month_name.substring(0, 3)}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
