import React, { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { orderService } from '@/features/order/service';
import { useAppDispatch, usePageTitle } from '@/hooks';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { FileText, ShoppingBag, Crown, Calendar, Clock, Loader2, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { cn, safeHttpsUrl } from '@/lib/utils';
import { Order } from '@/features/order/types';
import { setHeaderTitle, resetHeader } from '@/features/ui';

const StatusBadge = ({ color, label }: { color: string; label: string }) => {
    let colors = '';
    let Icon = null;
    let iconColor = '';
    let isAnimated = false;

    switch (color) {
        case 'blue':
            colors = 'bg-blue-500/[0.08] dark:bg-blue-500/[0.08] text-blue-600 dark:text-blue-400 border-blue-500/20';
            Icon = Loader2;
            isAnimated = true;
            iconColor = 'text-blue-600 dark:text-blue-400';
            break;
        case 'green':
            colors = 'bg-emerald-500/[0.08] dark:bg-emerald-500/[0.08] text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
            Icon = CheckCircle2;
            iconColor = 'text-emerald-600 dark:text-emerald-400';
            break;
        case 'red':
            colors = 'bg-red-500/[0.08] dark:bg-red-500/[0.08] text-red-600 dark:text-red-400 border-red-500/20';
            Icon = XCircle;
            iconColor = 'text-red-600 dark:text-red-400';
            break;
        case 'yellow':
        case 'orange':
            colors = 'bg-amber-500/[0.08] dark:bg-amber-500/[0.08] text-amber-600 dark:text-amber-400 border-amber-500/20';
            Icon = AlertCircle;
            iconColor = 'text-amber-600 dark:text-amber-400';
            break;
        default:
            colors = 'bg-black/5 text-app-surface-onLight dark:bg-white/5 dark:text-white border-black/10 dark:border-white/10';
            Icon = Clock;
            iconColor = 'text-app-surface-onLight dark:text-white/70';
    }

    return (
        <span className={cn(
            "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] border",
            colors
        )}>
            {Icon && <Icon className={cn("w-3.5 h-3.5", iconColor, isAnimated && "animate-spin")} />}
            {label}
        </span>
    );
};

const OrderSkeleton = () => (
    <div className="py-5 px-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/[0.04] dark:border-white/[0.04] animate-pulse">
        <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-black/5 dark:bg-white/5 flex-shrink-0" />
            <div className="flex flex-col gap-2 pt-1">
                <div className="h-4 w-32 bg-black/5 dark:bg-white/5 rounded" />
                <div className="h-3 w-48 bg-black/5 dark:bg-white/5 rounded" />
            </div>
        </div>
        <div className="flex flex-col gap-2 items-start sm:items-end mt-2 sm:mt-0">
            <div className="flex gap-2 items-center">
                <div className="h-6 w-12 bg-black/5 dark:bg-white/5 rounded" />
                <div className="h-6 w-20 bg-black/5 dark:bg-white/5 rounded-full" />
            </div>
            <div className="h-4 w-24 bg-black/5 dark:bg-white/5 rounded mt-1" />
        </div>
    </div>
);

const OrdersPage: React.FC = () => {
    usePageTitle("Siparişlerim")
    const dispatch = useAppDispatch();

    useEffect(() => {
        dispatch(setHeaderTitle('Siparişlerim'));
        return () => { dispatch(resetHeader()); };
    }, [dispatch]);

    const { data: response, isLoading, error } = useQuery({
        queryKey: ['orders'],
        queryFn: () => orderService.getOrders(1),
    });

    if (isLoading) {
        return (
            <div className="max-w-5xl flex flex-col pb-12">
                {[1, 2, 3].map((i) => (
                    <OrderSkeleton key={i} />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-5xl flex flex-col items-center justify-center py-24">
                <div className="w-16 h-16 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mb-5 ring-4 ring-red-500/5">
                    <ShoppingBag className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-semibold text-app-surface-onLight dark:text-white mb-2">Siparişler Yüklenemedi</h2>
                <p className="text-[15px] text-app-light-muted dark:text-white/40">Bir hata oluştu, lütfen daha sonra tekrar deneyin.</p>
            </div>
        );
    }

    const orders = response?.orders || [];

    if (orders.length === 0) {
        return (
            <div className="max-w-5xl flex flex-col items-center justify-center py-24">
                <div className="w-16 h-16 rounded-2xl bg-app-primary/10 text-app-primary flex items-center justify-center mb-5 ring-4 ring-app-primary/5">
                    <ShoppingBag className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-semibold text-app-surface-onLight dark:text-white mb-2">Siparişiniz Bulunmuyor</h2>
                <p className="text-[15px] text-app-light-muted dark:text-white/40 text-center max-w-md leading-relaxed">
                    Henüz bir plan satın almadınız. Abonelik sayfasından size uygun planı seçebilirsiniz.
                </p>
            </div>
        );
    }

    return (
        <div className="max-w-5xl flex flex-col pb-12">
            {orders.map((order: Order, i: number) => (
                <div
                    key={order.id}
                    className={cn(
                        "group relative py-5 px-3 transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl",
                        "hover:bg-white/60 dark:hover:bg-white/[0.02]",
                        i !== orders.length - 1 && "border-b border-black/[0.04] dark:border-white/[0.04]"
                    )}
                >
                    <div className="flex items-start gap-4">
                        {/* Plan Icon */}
                        <div className="w-12 h-12 rounded-full bg-app-primary/10 text-app-primary flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
                            <Crown className="w-5 h-5" />
                        </div>

                        <div className="flex flex-col pt-0.5">
                            <div className="flex flex-wrap items-center gap-3 mb-1.5">
                                <h3 className="text-[15px] font-bold text-app-surface-onLight dark:text-white transition-colors">
                                    {order.subscription_plan?.name || 'Abonelik Planı'}
                                </h3>
                                <span className="text-[11px] font-mono font-bold text-app-light-muted/40 dark:text-white/30 hidden sm:block">
                                    #{order.order_number}
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 text-[12px] font-medium text-app-light-muted dark:text-white/50">
                                <span className="flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5 opacity-70" />
                                    {format(new Date(order.created_at), 'd MMMM yyyy, HH:mm', { locale: tr })}
                                </span>
                                {order.subscription_plan?.duration_formatted && (
                                    <>
                                        <span className="hidden sm:block w-1 h-1 rounded-full bg-black/10 dark:bg-white/10" />
                                        <span className="flex items-center gap-1.5">
                                            <Clock className="w-3.5 h-3.5 opacity-70" />
                                            {order.subscription_plan.duration_formatted}
                                        </span>
                                    </>
                                )}
                                <span className="sm:hidden text-app-light-muted/40 dark:text-white/30 font-mono text-[10px]">
                                    #{order.order_number}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Price & Action */}
                    <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center mt-3 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-0 border-app-light-border dark:border-white/5 gap-2">
                        <div className="flex items-center gap-4">
                            <div className="flex items-baseline gap-1">
                                <span className="text-[13px] font-bold text-app-light-muted dark:text-white/40">₺</span>
                                <span className="text-[17px] font-bold text-app-surface-onLight dark:text-white">
                                    {order.subscription_plan?.price}
                                </span>
                            </div>
                            <StatusBadge color={order.status_color} label={order.status_label} />
                        </div>

                        {order.has_receipt && order.receipt_url ? (
                            <a
                                href={safeHttpsUrl(order.receipt_url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 mt-0 text-[12px] font-bold text-app-primary opacity-80 hover:opacity-100 transition-all"
                            >
                                <FileText className="w-3.5 h-3.5" />
                                Dekontu Görüntüle
                            </a>
                        ) : null}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default OrdersPage;
