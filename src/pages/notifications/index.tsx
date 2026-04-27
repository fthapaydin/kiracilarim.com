import { useState, useEffect } from 'react';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '@/features/notifications/service';
import { Notification } from '@/features/notifications/types';
import {
    Bell,
    MessageSquare,
    CreditCard,
    Info,
    Search,
    Check,
    FileText,
    Gift,
    ChevronRight,
    Circle,
    Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { parseISO, formatDistanceToNow } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useInView } from 'react-intersection-observer';

const categoryConfig: Record<string, { icon: any; color: string; bg: string; label: string }> = {
    payment_reminder: { icon: CreditCard, color: "text-emerald-500", bg: "bg-emerald-500/10", label: "Ödemeler" },
    contract_expiry: { icon: FileText, color: "text-amber-500", bg: "bg-amber-500/10", label: "Sözleşme" },
    support: { icon: MessageSquare, color: "text-app-primary", bg: "bg-app-primary/10", label: "Destek" },
    system_notification: { icon: Info, color: "text-blue-500", bg: "bg-blue-500/10", label: "Sistem" },
    celebration: { icon: Gift, color: "text-purple-500", bg: "bg-purple-500/10", label: "Kutlama" },
    default: { icon: Bell, color: "text-app-light-muted", bg: "bg-app-light-muted/10", label: "Diğer" }
};

export default function NotificationsPage() {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [filter, setFilter] = useState<string>('all');
    const [portalTarget, setPortalTarget] = useState<Element | null>(null);
    const { ref: loadMoreRef, inView } = useInView();

    useEffect(() => {
        setPortalTarget(document.getElementById('right-sidebar-portal'));
    }, []);

    const { 
        data, 
        fetchNextPage, 
        hasNextPage, 
        isFetchingNextPage, 
        isLoading
    } = useInfiniteQuery({
        queryKey: ['notifications', 'full'],
        queryFn: ({ pageParam = 1 }) => notificationService.getNotifications(pageParam as number),
        getNextPageParam: (lastPage, allPages) => {
            return lastPage.length === 15 ? allPages.length + 1 : undefined;
        },
        initialPageParam: 1,
        refetchInterval: 30000
    });

    useEffect(() => {
        if (inView && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

    const notifications = data?.pages.flat() ?? [];

    const markReadMutation = useMutation({
        mutationFn: (id: number) => notificationService.markAsRead(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        }
    });

    const markAllReadMutation = useMutation({
        mutationFn: () => notificationService.markAllAsRead(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        }
    });

    const handleNotificationClick = (notif: Notification) => {
        if (!notif.is_read) {
            markReadMutation.mutate(notif.id);
        }

        if (notif.deep_link) {
            let path = notif.deep_link.replace(/^(kiratakip|kiranet):\/\//, '/');
            path = path.replace(/^\/tickets\//, '/support/');
            path = path.replace(/^\/tenants\//, '/tenant/');
            navigate(path);
        }
    };

    const filteredNotifications = notifications.filter(n => {
        const matchesFilter = filter === 'all' || n.type === filter || (filter === 'unread' && !n.is_read);
        const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            n.message.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const unreadCount = notifications.filter(n => !n.is_read).length;

    const getRelativeTime = (date: string) => {
        return formatDistanceToNow(parseISO(date), { addSuffix: true, locale: tr });
    };

    return (
        <div className="space-y-6 pb-20">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-app-surface-onLight dark:text-white">Bildirimler</h2>
                    <p className="text-sm text-app-light-muted dark:text-white/40 mt-1">Tüm bildirimlerinizi buradan yönetebilir ve filtreleyebilirsiniz</p>
                </div>

                {unreadCount > 0 && (
                    <button
                        onClick={() => markAllReadMutation.mutate()}
                        disabled={markAllReadMutation.isPending}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-app-primary/10 text-app-primary hover:bg-app-primary/15 transition-all text-[13px] font-bold active:scale-95 disabled:opacity-50 uppercase tracking-wider"
                    >
                        <Check className="w-4 h-4" />
                        Tümünü Oku
                    </button>
                )}
            </div>

            <div className="space-y-4">
                {isLoading ? (
                    <div className="bg-white dark:bg-[#161922] rounded-[24px] border border-black/[0.04] dark:border-white/[0.04] overflow-hidden">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-24 border-b border-black/[0.03] dark:border-white/[0.03] bg-black/[0.01] dark:bg-white/[0.01] animate-pulse" />
                        ))}
                    </div>
                ) : filteredNotifications.length === 0 ? (
                    <div className="py-24 flex flex-col items-center justify-center text-center">
                        <div className="w-20 h-20 rounded-full bg-black/[0.02] dark:bg-white/[0.02] flex items-center justify-center mb-6">
                            <Bell className="w-10 h-10 text-app-light-muted/20" />
                        </div>
                        <h3 className="text-lg font-bold text-app-surface-onLight dark:text-white/80">Bildirim Bulunmuyor</h3>
                        <p className="text-sm text-app-light-muted/40 dark:text-white/20 mt-1 max-w-[280px] mx-auto leading-relaxed">
                            {filter === 'all' ? 'Henüz bir bildirim almadınız.' : 'Bu kategoride bildirim bulunmuyor.'}
                        </p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-[#0F1117] rounded-[24px] border border-black/[0.05] dark:border-white/[0.05] overflow-hidden">
                        {filteredNotifications.map((notif, i) => {
                            let config = categoryConfig[notif.type] || categoryConfig.default;
                            if (notif.title.includes('🎉')) config = categoryConfig.celebration;
                            const Icon = config.icon;

                            return (
                                <motion.div
                                    key={notif.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: i * 0.03 }}
                                    onClick={() => handleNotificationClick(notif)}
                                    className={cn(
                                        "group relative p-5 transition-all duration-300 cursor-pointer flex gap-4",
                                        "hover:bg-black/[0.02] dark:hover:bg-white/[0.02]",
                                        i !== filteredNotifications.length - 1 && "border-b border-black/[0.03] dark:border-white/[0.03]"
                                    )}
                                >
                                    <div className="relative mt-0.5">
                                        <div className={cn(
                                            "w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-transform duration-500 group-hover:scale-105",
                                            config.bg
                                        )}>
                                            <Icon className={cn("w-5 h-5", config.color)} />
                                        </div>
                                        {!notif.is_read && (
                                            <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-app-primary rounded-full border-2 border-white dark:border-[#0F1117] shadow-sm" />
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-3 mb-1.5">
                                            <h4 className={cn(
                                                "text-[15px] leading-snug line-clamp-2",
                                                notif.is_read ? "text-app-surface-onLight/70 dark:text-white/60 font-medium" : "text-app-surface-onLight dark:text-white font-bold"
                                            )}>
                                                {notif.title}
                                            </h4>
                                            <span className="text-[11px] font-bold text-app-light-muted/40 dark:text-white/20 whitespace-nowrap uppercase tracking-wider pt-0.5">
                                                {getRelativeTime(notif.sent_at)}
                                            </span>
                                        </div>
                                        <p className={cn(
                                            "text-[14px] leading-relaxed",
                                            notif.is_read ? "text-app-light-muted/50 dark:text-white/30" : "text-app-light-muted dark:text-white/60 font-medium"
                                        )}>
                                            {notif.message}
                                        </p>

                                        {notif.deep_link && (
                                            <div className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-bold text-app-primary opacity-80 group-hover:opacity-100 group-hover:gap-2 transition-all">
                                                <span>Detayları Gör</span>
                                                <ChevronRight className="w-4 h-4" />
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}

                {/* Infinite Scroll Trigger */}
                {hasNextPage && (
                    <div ref={loadMoreRef} className="py-10 flex justify-center">
                        <Loader2 className="w-6 h-6 text-app-primary animate-spin opacity-40" />
                    </div>
                )}
            </div>

            {/* Right Sidebar via Portal */}
            {portalTarget && createPortal(
                <aside className={cn(
                    "w-[300px] flex-shrink-0 h-full overflow-y-auto flex flex-col",
                    "bg-white dark:bg-[#0F1117]",
                    "border-l border-black/[0.08] dark:border-white/[0.08]",
                    "pt-6 px-3"
                )}>
                    <p className="text-[10px] font-bold text-app-light-muted dark:text-white/20 uppercase px-3 mb-4">Bildirim Filtreleri</p>

                    <div className="px-2 mb-6 space-y-5">
                        {/* Search Input */}
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-app-light-muted/40 dark:text-white/20 group-focus-within:text-app-primary transition-colors" />
                            <input
                                type="text"
                                placeholder="Bildirimlerde ara..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.05] dark:border-white/[0.05] rounded-xl py-2.5 pl-10 pr-4 text-[13px] outline-none focus:border-app-primary/40 transition-all placeholder:text-app-light-muted/40 dark:placeholder:text-white/10"
                            />
                        </div>

                        {/* Filter Sections */}
                        <div className="space-y-1">
                            <button
                                onClick={() => setFilter('all')}
                                className={cn(
                                    "w-full cursor-pointer flex items-center justify-between px-4 py-3 rounded-full text-[14px] transition-all duration-200",
                                    filter === 'all'
                                        ? "bg-app-primary/[0.05] text-app-primary font-medium"
                                        : "text-app-surface-onLight dark:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.06]"
                                )}
                            >
                                <div className="flex items-center gap-3.5">
                                    <div className="relative flex-shrink-0">
                                        <Bell className="w-[22px] h-[22px]" />
                                        {filter === 'all' && (
                                            <motion.div
                                                layoutId="notif-filter-dot"
                                                className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-app-primary rounded-full border-2 border-white dark:border-[#0F1117]"
                                            />
                                        )}
                                    </div>
                                    <span>Tümü</span>
                                </div>
                                <span className={cn(
                                    "text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center",
                                    filter === 'all' ? "bg-app-primary/10 text-app-primary" : "bg-black/[0.06] dark:bg-white/[0.08] text-app-light-muted dark:text-white/40"
                                )}>
                                    {notifications.length}
                                </span>
                            </button>

                            <button
                                onClick={() => setFilter('unread')}
                                className={cn(
                                    "w-full cursor-pointer flex items-center justify-between px-4 py-3 rounded-full text-[14px] transition-all duration-200",
                                    filter === 'unread'
                                        ? "bg-app-primary/[0.05] text-app-primary font-medium"
                                        : "text-app-surface-onLight dark:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.06]"
                                )}
                            >
                                <div className="flex items-center gap-3.5">
                                    <div className="relative flex-shrink-0">
                                        <Circle className={cn("w-[22px] h-[22px] fill-current", filter === 'unread' ? "text-app-primary" : "text-app-primary/20")} />
                                        {filter === 'unread' && (
                                            <motion.div
                                                layoutId="notif-filter-dot"
                                                className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-app-primary rounded-full border-2 border-white dark:border-[#0F1117]"
                                            />
                                        )}
                                    </div>
                                    <span>Okunmamışlar</span>
                                </div>
                                {unreadCount > 0 && (
                                    <span className="px-1.5 py-0.5 rounded-full bg-app-primary text-white text-[10px] font-bold min-w-[18px] text-center">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>
                        </div>

                        <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3" />

                        <div className="space-y-1">
                            <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3">Kategoriler</p>

                            {Object.entries(categoryConfig).filter(([key]) => key !== 'default' && key !== 'celebration').map(([key, config]) => {
                                const count = notifications.filter(n => n.type === key).length;
                                if (count === 0 && key !== 'ticket_reply') return null;

                                const Icon = config.icon;
                                const isActive = filter === key;
                                return (
                                    <button
                                        key={key}
                                        onClick={() => setFilter(key)}
                                        className={cn(
                                            "w-full cursor-pointer flex items-center justify-between px-4 py-3 rounded-full text-[14px] transition-all duration-200",
                                            isActive
                                                ? "bg-app-primary/[0.05] text-app-primary font-medium"
                                                : "text-app-surface-onLight dark:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.06]"
                                        )}
                                    >
                                        <div className="flex items-center gap-3.5">
                                            <div className="relative flex-shrink-0">
                                                <Icon className="w-[22px] h-[22px]" />
                                                {isActive && (
                                                    <motion.div
                                                        layoutId="notif-filter-dot"
                                                        className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-app-primary rounded-full border-2 border-white dark:border-[#0F1117]"
                                                    />
                                                )}
                                            </div>
                                            <span>{config.label}</span>
                                        </div>
                                        {count > 0 && (
                                            <span className={cn(
                                                "text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center",
                                                isActive ? "bg-app-primary/10 text-app-primary" : "bg-black/[0.06] dark:bg-white/[0.08] text-app-light-muted dark:text-white/40"
                                            )}>
                                                {count}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </aside>,
                portalTarget
            )}
        </div>
    );
}
