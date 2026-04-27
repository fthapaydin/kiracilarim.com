import { Bell, CheckCircle2, MessageSquare, CreditCard, Info, X, Loader2, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '@/features/notifications/service';
import { Notification } from '@/features/notifications/types';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

interface NotificationsPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export const NotificationsPanel: React.FC<NotificationsPanelProps> = ({ isOpen, onClose }) => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const { data: notifications = [], isLoading } = useQuery({
        queryKey: ['notifications'],
        queryFn: () => notificationService.getNotifications(),
        enabled: isOpen,
        refetchInterval: 30000 // Refetch every 30 seconds
    });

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
            onClose();
        }
    };

    const iconMap: Record<string, React.ReactNode> = {
        payment: <CreditCard className="w-4 h-4 text-emerald-500" />,
        support: <MessageSquare className="w-4 h-4 text-app-primary" />,
        system: <Info className="w-4 h-4 text-blue-500" />
    };

    const bgMap: Record<string, string> = {
        payment: "bg-emerald-500/10",
        support: "bg-app-primary/10",
        system: "bg-blue-500/10"
    };

    const unreadCount = notifications.filter(n => !n.is_read).length;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 z-40 bg-black/5 dark:bg-black/20 backdrop-blur-sm lg:hidden"
                        onClick={onClose}
                    />

                    <motion.div
                        initial={{ opacity: 0, y: 12, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 12, scale: 0.98 }}
                        transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                        className={cn(
                            "fixed lg:absolute top-[76px] right-4 lg:right-0 z-50 w-[calc(100vw-32px)] sm:w-[400px] h-[calc(100vh-120px)] lg:h-auto max-h-[580px]",
                            "bg-white dark:bg-[#0F1117] shadow-2xl",
                            "border border-black/[0.08] dark:border-white/[0.08] rounded-[24px]",
                            "shadow-[0_24px_48px_-12px_rgba(0,0,0,0.15)] dark:shadow-[0_24px_48px_-12px_rgba(0,0,0,0.5)]",
                            "flex flex-col overflow-hidden"
                        )}
                    >
                        <div className="p-4 px-5 flex items-center justify-between border-b border-black/[0.04] dark:border-white/[0.04] bg-black/[0.01] dark:bg-white/[0.01]">
                            <div className="flex items-center gap-3">
                                <h3 className="text-[14px] font-bold text-app-surface-onLight dark:text-white tracking-wide uppercase">Bildirimler</h3>
                                {unreadCount > 0 && (
                                    <span className="flex h-5 items-center justify-center rounded-full bg-app-primary/10 px-2 text-[10px] font-bold text-app-primary">
                                        {unreadCount} Yeni
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => markAllReadMutation.mutate()}
                                    disabled={markAllReadMutation.isPending || unreadCount === 0}
                                    className="text-[11px] font-bold text-app-light-muted/60 dark:text-white/40 hover:text-app-primary dark:hover:text-app-primary transition-colors disabled:opacity-30 disabled:cursor-not-allowed uppercase tracking-wider"
                                >
                                    Hepsini Oku
                                </button>
                                <button
                                    onClick={onClose}
                                    className="p-1.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors lg:hidden"
                                >
                                    <X className="w-4 h-4 text-app-light-muted" />
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto scrollbar-hide">
                            {isLoading ? (
                                <div className="h-40 flex items-center justify-center">
                                    <Loader2 className="w-6 h-6 text-app-primary animate-spin" />
                                </div>
                            ) : notifications.length > 0 ? (
                                <div className="flex flex-col">
                                    {notifications.map((notif, idx) => (
                                        <div
                                            key={notif.id}
                                            onClick={() => handleNotificationClick(notif)}
                                            className={cn(
                                                "relative p-4 cursor-pointer transition-all duration-300 group",
                                                "hover:bg-black/[0.02] dark:hover:bg-white/[0.02]",
                                                idx !== notifications.length - 1 && "border-b border-black/[0.03] dark:border-white/[0.03]"
                                            )}
                                        >
                                            <div className="flex gap-4">
                                                <div className="relative mt-0.5">
                                                    <div className={cn(
                                                        "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-transform duration-500 group-hover:scale-105",
                                                        bgMap[notif.category] || bgMap.system
                                                    )}>
                                                        {iconMap[notif.category] || iconMap.system}
                                                    </div>
                                                    {!notif.is_read && (
                                                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-app-primary rounded-full border-2 border-white dark:border-[#0F1117]" />
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-3 mb-1">
                                                        <h4 className={cn(
                                                            "text-[14px] leading-snug line-clamp-2 transition-colors",
                                                            notif.is_read ? "text-app-surface-onLight/70 dark:text-white/60 font-medium" : "text-app-surface-onLight dark:text-white font-bold"
                                                        )}>
                                                            {notif.title}
                                                        </h4>
                                                        <span className="text-[10px] font-bold text-app-light-muted/40 dark:text-white/20 whitespace-nowrap uppercase tracking-wider mt-0.5">
                                                            {format(parseISO(notif.sent_at), 'HH:mm', { locale: tr })}
                                                        </span>
                                                    </div>
                                                    <p className={cn(
                                                        "text-[12.5px] leading-relaxed line-clamp-2 transition-colors",
                                                        notif.is_read ? "text-app-light-muted/50 dark:text-white/30" : "text-app-light-muted dark:text-white/60 font-medium"
                                                    )}>
                                                        {notif.message}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="h-48 flex flex-col items-center justify-center p-8 text-center">
                                    <Bell className="w-10 h-10 mb-3 text-app-light-muted/20" />
                                    <p className="text-[13px] font-medium text-app-light-muted/60 dark:text-white/40">Hiç bildiriminiz yok</p>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="p-3 bg-black/[0.01] dark:bg-white/[0.01] border-t border-black/[0.04] dark:border-white/[0.04]">
                            <button 
                                onClick={() => {
                                    navigate('/notifications');
                                    onClose();
                                }}
                                className="cursor-pointer w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[12px] font-bold text-app-surface-onLight dark:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-all"
                            >
                                Tümünü Gör
                                <ChevronRight className="w-4 h-4 opacity-50" />
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
