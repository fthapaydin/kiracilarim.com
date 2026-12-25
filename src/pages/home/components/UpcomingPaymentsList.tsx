import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency, formatDate } from '@/utils/format';

interface UpcomingPayment {
    id: number;
    tenant_id?: number; // Added optional tenant_id
    tenant_name: string;
    amount: string | number;
    payment_date: string;
    days_until_due: number;
}

const dueLabel = (days: number) => (days < 0 ? `${-days} gün gecikti` : days === 0 ? 'Bugün' : `${days} gün kaldı`);

interface UpcomingPaymentsListProps {
    payments: UpcomingPayment[];
}

export const UpcomingPaymentsList = ({ payments }: UpcomingPaymentsListProps) => {
    const navigate = useNavigate();

    return (
        <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-3xl flex flex-col h-full shadow-sm dark:shadow-none">
            <div className="p-7 flex items-center justify-between">
                <div>
                    <h3 className="text-[16px] font-semibold text-app-surface-onLight dark:text-white">Sıradaki tahsilatlar</h3>
                    <p className="text-[11px] text-app-light-muted dark:text-white/30 mt-0.5">Geciken ve yaklaşan ödemeler</p>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-app-primary/10 flex items-center justify-center text-app-primary">
                    <Clock className="w-5 h-5" />
                </div>
            </div>

            <div className="px-4 pb-6 space-y-3 flex-1 overflow-y-auto custom-scrollbar">
                {payments.length === 0 ? (
                    <div className="py-20 flex flex-col items-center justify-center gap-4 opacity-30 text-center">
                        <div className="w-16 h-16 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <p className="text-[13px] italic">Tüm ödemeler güncel</p>
                    </div>
                ) : payments.map((payment, i) => {
                    const isUrgent = payment.days_until_due <= 3;

                    return (
                        <motion.div
                            key={payment.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            onClick={() => payment.tenant_id && navigate(`/tenant/${payment.tenant_id}`)}
                            className="group relative p-4 rounded-2xl bg-white dark:bg-white/[0.03] border border-black/[0.03] dark:border-white/[0.05] hover:border-app-primary/20 hover:shadow-lg hover:shadow-app-primary/5 transition-all cursor-pointer active:scale-[0.98]"
                        >
                            <div className="flex items-center gap-4">
                                <div className={cn(
                                    "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors",
                                    isUrgent ? "bg-red-400/10 text-red-400" : "bg-app-primary/10 text-app-primary group-hover:bg-app-primary group-hover:text-white"
                                )}>
                                    <Calendar className="w-6 h-6" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 data-sr-mask className="text-[15px] font-medium text-app-surface-onLight dark:text-white truncate group-hover:text-app-primary transition-colors">{payment.tenant_name}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Calendar className="w-3 h-3 text-app-light-muted dark:text-white/20" />
                                        <p className="text-[11px] text-app-light-muted dark:text-white/40">{formatDate(payment.payment_date)}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p data-sr-mask className="text-[15px] font-semibold text-app-surface-onLight dark:text-white">{formatCurrency(payment.amount)}</p>
                                    <span className={cn(
                                        "inline-block mt-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap",
                                        isUrgent ? "bg-red-400/10 text-red-400" : "bg-black/[0.03] dark:bg-white/5 text-app-light-muted dark:text-white/40"
                                    )}>
                                        {dueLabel(payment.days_until_due)}
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};
