import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, ChevronRight, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/utils/format';

interface UpcomingPayment {
    id: number;
    tenant_id?: number; // Added optional tenant_id
    tenant_name: string;
    amount: string | number;
    payment_date: string;
    days_until_due: number;
}

interface UpcomingPaymentsListProps {
    payments: UpcomingPayment[];
}

export const UpcomingPaymentsList = ({ payments }: UpcomingPaymentsListProps) => {
    const navigate = useNavigate();

    return (
        <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl flex flex-col h-fit shadow-sm dark:shadow-none">
            <div className="p-6 border-b border-app-light-border dark:border-white/5 flex items-center justify-between">
                <h3 className="text-sm font-medium text-app-surface-onLight dark:text-white/80">Yaklaşan Tahsilatlar</h3>
                <div className="w-6 h-6 rounded-lg bg-app-primary/10 flex items-center justify-center text-app-primary">
                    <Clock className="w-3.5 h-3.5" />
                </div>
            </div>

            <div className="p-4 space-y-3 max-h-[460px] overflow-y-auto custom-scrollbar">
                {payments.length === 0 ? (
                    <div className="py-12 flex flex-col items-center justify-center gap-3 opacity-20">
                        <CheckCircle2 className="w-10 h-10" />
                        <p className="text-sm italic">Yaklaşan ödeme bulunmuyor</p>
                    </div>
                ) : payments.map((payment, i) => {
                    const isUrgent = payment.days_until_due <= 3;
                    const tenantId = payment.tenant_id || payment.id; // Fallback to id if tenant_id not explicitly provided

                    return (
                        <motion.div 
                            key={payment.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            onClick={() => navigate(`/tenant/${tenantId}`)}
                            className="p-4 rounded-xl bg-app-light-variant dark:bg-white/[0.02] border border-app-light-border dark:border-white/5 flex items-center gap-4 group hover:bg-app-light-border dark:hover:bg-white/[0.04] transition-all cursor-pointer active:scale-[0.98]"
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
                                <p className="text-sm font-medium text-app-surface-onLight dark:text-white">{formatCurrency(payment.amount)}</p>
                                <div className={cn(
                                    "mt-1 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-normal",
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
                <button className="w-full py-3 rounded-xl bg-app-light-variant dark:bg-white/5 text-[10px] font-medium text-app-light-muted dark:text-white/40 uppercase tracking-normal hover:bg-app-light-border dark:hover:bg-white/10 hover:text-app-surface-onLight dark:hover:text-white transition-all flex items-center justify-center gap-2 group">
                    Tümünü Gör <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </button>
            </div>
        </div>
    );
};
