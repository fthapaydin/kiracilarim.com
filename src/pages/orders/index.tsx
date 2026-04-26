import React, { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { orderService } from '@/features/order/service';
import { useAppDispatch } from '@/hooks';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { FileText, ShoppingBag, Receipt, Crown, Calendar, Clock, Loader2, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Order } from '@/features/order/types';
import { setHeaderTitle } from '@/features/ui';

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
    <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl overflow-hidden animate-pulse flex flex-col">
        {/* Header Skeleton */}
        <div className="px-5 py-3.5 border-b border-app-light-border dark:border-white/5 flex items-center justify-between bg-black/[0.01] dark:bg-white/[0.01]">
            <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-black/5 dark:bg-white/5 flex-shrink-0" />
                <div className="flex flex-col gap-1.5">
                    <div className="h-2 w-20 bg-black/5 dark:bg-white/5 rounded" />
                    <div className="h-3 w-32 bg-black/5 dark:bg-white/5 rounded" />
                </div>
            </div>
            <div className="w-20 h-5 rounded-full bg-black/5 dark:bg-white/5" />
        </div>

        {/* Body Skeleton */}
        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-black/5 dark:bg-white/5 flex-shrink-0" />
                <div className="flex flex-col gap-2 pt-1">
                    <div className="h-4 w-32 bg-black/5 dark:bg-white/5 rounded" />
                    <div className="h-3 w-48 bg-black/5 dark:bg-white/5 rounded" />
                </div>
            </div>
            <div className="flex flex-col gap-2 items-start sm:items-end mt-2 sm:mt-0">
                <div className="h-6 w-20 bg-black/5 dark:bg-white/5 rounded" />
                <div className="h-4 w-24 bg-black/5 dark:bg-white/5 rounded mt-2 sm:mt-1" />
            </div>
        </div>
    </div>
);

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
                <h2 className="text-xl font-semibold text-app-surface-onLight dark:text-white mb-2 tracking-tight">Siparişler Yüklenemedi</h2>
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
                    className="group bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl overflow-hidden transition-all hover:border-app-primary/30 dark:hover:border-white/10 shadow-sm dark:shadow-none flex flex-col"
                >
                    {/* Header */}
                    <div className="px-5 py-3.5 border-b border-app-light-border dark:border-white/5 flex items-center justify-between bg-black/[0.01] dark:bg-white/[0.01]">
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-black/5 dark:bg-white/5 flex items-center justify-center flex-shrink-0">
                                <Receipt className="w-4 h-4 text-app-light-muted dark:text-white/60" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] text-app-light-muted dark:text-white/40 mb-1 leading-none">
                                    Sipariş Numarası
                                </span>
                                <span className="text-sm font-mono text-app-surface-onLight dark:text-white/90 leading-none">
                                    #{order.order_number}
                                </span>
                            </div>
                        </div>
                        <StatusBadge color={order.status_color} label={order.status_label} />
                    </div>

                    {/* Body */}
                    <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                        <div className="flex items-start gap-4">
                            {/* Plan Icon */}
                            <div className="w-12 h-12 rounded-xl bg-app-primary/10 text-app-primary flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
                                <Crown className="w-5 h-5" />
                            </div>

                            <div className="flex flex-col pt-0.5">
                                <h3 className="text-[15px] font-semibold text-app-surface-onLight dark:text-white mb-2">
                                    {order.subscription_plan?.name || 'Abonelik Planı'}
                                </h3>
                                <div className="flex flex-wrap items-center gap-3 text-xs text-app-light-muted dark:text-white/50">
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
                                </div>
                            </div>
                        </div>

                        {/* Price & Action */}
                        <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center mt-3 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-0 border-app-light-border dark:border-white/5">
                            <div className="flex items-baseline gap-1">
                                <span className="text-sm font-medium text-app-light-muted dark:text-white/40">₺</span>
                                <span className="text-xl font-bold text-app-surface-onLight dark:text-white tracking-tight">
                                    {order.subscription_plan?.price}
                                </span>
                            </div>

                            {order.has_receipt && order.receipt_url ? (
                                <a
                                    href={order.receipt_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 mt-0 sm:mt-2 text-xs font-medium text-app-primary hover:text-app-primary/80 transition-colors"
                                >
                                    <FileText className="w-3.5 h-3.5" />
                                    Dekontu Görüntüle
                                </a>
                            ) : (
                                <div className="mt-0 sm:mt-2 h-[20px]" />
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default OrdersPage;
