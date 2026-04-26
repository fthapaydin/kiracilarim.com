import React, { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { orderService } from '@/features/order/service';
import { useAppDispatch } from '@/hooks';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { FileText, ShoppingBag, Receipt } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Order } from '@/features/order/types';
import { setHeaderTitle } from '@/features/ui';

const StatusBadge = ({ color, label }: { color: string; label: string }) => {
    let colors = '';
    let dotColor = '';

    switch (color) {
        case 'blue':
            colors = 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400 border-blue-500/20';
            dotColor = 'bg-blue-500';
            break;
        case 'green':
            colors = 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-500/20';
            dotColor = 'bg-emerald-500';
            break;
        case 'red':
            colors = 'bg-red-500/10 text-red-600 dark:bg-red-500/10 dark:text-red-400 border-red-500/20';
            dotColor = 'bg-red-500';
            break;
        case 'yellow':
        case 'orange':
            colors = 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400 border-amber-500/20';
            dotColor = 'bg-amber-500';
            break;
        default:
            colors = 'bg-black/5 text-app-surface-onLight dark:bg-white/5 dark:text-white border-black/10 dark:border-white/10';
            dotColor = 'bg-black/40 dark:bg-white/40';
    }

    return (
        <span className={cn(
            "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border shadow-sm",
            colors
        )}>
            <span className={cn("w-1.5 h-1.5 rounded-full shadow-sm", dotColor, color === 'blue' && "animate-pulse")} />
            {label}
        </span>
    );
};

const OrdersPage: React.FC = () => {
    const dispatch = useAppDispatch();

    useEffect(() => {
        dispatch(setHeaderTitle('Siparişlerim'));
    }, [dispatch]);

    const { data: response, isLoading, error } = useQuery({
        queryKey: ['orders'],
        queryFn: () => orderService.getOrders(1),
    });

    if (isLoading) {
        return (
            <div className="max-w-5xl space-y-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-[104px] bg-black/[0.02] dark:bg-white/[0.02] rounded-2xl animate-pulse" />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-5xl flex flex-col items-center justify-center py-24">
                <div className="w-16 h-16 rounded-3xl bg-red-500/10 text-red-500 flex items-center justify-center mb-5 ring-4 ring-red-500/5">
                    <ShoppingBag className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-semibold text-app-surface-onLight dark:text-white mb-2 tracking-tight">Siparişler Yüklenemedi</h2>
                <p className="text-[15px] text-app-light-muted dark:text-white/40">Bir hata oluştu, lütfen daha sonra tekrar deneyin.</p>
            </div>
        );
    }

    const orders = response?.orders || [];

    if (orders.length === 0) {
        return (
            <div className="max-w-5xl flex flex-col items-center justify-center py-24">
                <div className="w-16 h-16 rounded-3xl bg-app-primary/10 text-app-primary flex items-center justify-center mb-5 ring-4 ring-app-primary/5">
                    <ShoppingBag className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-semibold text-app-surface-onLight dark:text-white mb-2 tracking-tight">Siparişiniz Bulunmuyor</h2>
                <p className="text-[15px] text-app-light-muted dark:text-white/40 text-center max-w-md leading-relaxed">
                    Henüz bir plan satın almadınız. Abonelik sayfasından size uygun planı seçebilirsiniz.
                </p>
            </div>
        );
    }

    return (
        <div className="max-w-5xl space-y-4 pb-12">
            {orders.map((order: Order) => (
                <div
                    key={order.id}
                    className="group relative overflow-hidden bg-white dark:bg-[#161922] border border-black/[0.04] dark:border-white/[0.04] rounded-[20px] p-5 sm:p-6 transition-all duration-300 hover:shadow-xl hover:shadow-black/[0.03] dark:hover:shadow-black/20 hover:-translate-y-0.5 hover:border-black/[0.08] dark:hover:border-white/[0.08]"
                >
                    {/* Subtle gradient glow on hover */}
                    <div className="absolute inset-0 bg-gradient-to-br from-app-primary/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6">
                        <div className="flex items-start gap-4 sm:gap-5">
                            {/* Icon Container */}
                            <div className="w-14 h-14 rounded-[16px] bg-gradient-to-br from-black/[0.02] to-black/[0.04] dark:from-white/[0.02] dark:to-white/[0.04] border border-black/[0.04] dark:border-white/[0.04] flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300 shadow-sm">
                                <Receipt className="w-6 h-6 text-app-surface-onLight dark:text-white/70" />
                            </div>

                            <div className="flex flex-col pt-0.5">
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-1.5">
                                    <h3 className="text-base font-semibold text-app-surface-onLight dark:text-white tracking-tight">
                                        {order.subscription_plan?.name || 'Abonelik Planı'}
                                    </h3>
                                    <StatusBadge color={order.status_color} label={order.status_label} />
                                </div>
                                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px]">
                                    <span className="font-mono text-app-light-muted dark:text-white/40 tracking-wider">
                                        #{order.order_number.split('-')[1] || order.order_number}
                                    </span>
                                    <span className="hidden sm:block w-1 h-1 rounded-full bg-black/10 dark:bg-white/10" />
                                    <span className="text-app-light-muted dark:text-white/40 font-medium">
                                        {format(new Date(order.created_at), 'd MMM yyyy, HH:mm', { locale: tr })}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center mt-1 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-0 border-black/[0.04] dark:border-white/[0.04]">
                            <div className="flex items-baseline gap-1">
                                <span className="text-[13px] font-medium text-app-light-muted dark:text-white/40">₺</span>
                                <span className="text-xl font-bold text-app-surface-onLight dark:text-white tracking-tight">
                                    {order.subscription_plan?.price}
                                </span>
                            </div>

                            {order.has_receipt && order.receipt_url ? (
                                <a
                                    href={order.receipt_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 mt-0 sm:mt-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-black/[0.03] dark:bg-white/[0.03] text-app-surface-onLight dark:text-white/70 hover:bg-black/[0.06] dark:hover:bg-white/[0.06] hover:text-app-primary transition-colors active:scale-[0.98]"
                                >
                                    <FileText className="w-3.5 h-3.5" />
                                    Dekont
                                </a>
                            ) : (
                                <div className="mt-0 sm:mt-2 px-3 py-1.5 h-[28px]" />
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default OrdersPage;
