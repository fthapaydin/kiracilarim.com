import { Bell, CheckCircle2, MessageSquare, CreditCard, Info, X, Loader2 } from 'lucide-react';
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
            // Handle various deep link formats (kiratakip://, kiranet://)
            let path = notif.deep_link.replace(/^(kiratakip|kiranet):\/\//, '/');

            // Map mobile paths to web paths
            // tickets -> support
            // tenants -> tenant
            path = path.replace(/^\/tickets\//, '/support/');
            path = path.replace(/^\/tenants\//, '/tenant/');

            navigate(path);
            onClose();
        }
    };

    const iconMap: Record<string, React.ReactNode> = {
        payment: <CreditCard className="w-4 h-4 text-amber-500" />,
        support: <MessageSquare className="w-4 h-4 text-app-primary" />,
        system: <Info className="w-4 h-4 text-emerald-500" />
    };

    const bgMap: Record<string, string> = {
        payment: "bg-amber-500/10",
        support: "bg-app-primary/10",
        system: "bg-emerald-500/10"
    };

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
                            "border border-black/[0.08] dark:border-white/[0.1] rounded-[24px]",
                            "shadow-[0_24px_48px_-12px_rgba(0,0,0,0.15)] dark:shadow-[0_24px_48px_-12px_rgba(0,0,0,0.5)]",
                            "flex flex-col overflow-hidden"
                        )}
                    >
                        <div className="p-5 px-6 flex items-center justify-between border-b border-black/[0.04] dark:border-white/[0.04]">
                            <div className="flex items-center gap-3">
                                <h3 className="text-[17px] font-bold text-app-surface-onLight dark:text-white ">Bildirimler</h3>
                                <div className="px-2 py-0.5 rounded-full bg-app-primary/10 text-app-primary text-[10px] font-bold uppercase">
                                    {notifications.filter(n => !n.is_read).length} Yeni
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => markAllReadMutation.mutate()}
                                    disabled={markAllReadMutation.isPending || notifications.every(n => n.is_read)}
                                    className="text-[10px] font-bold text-app-primary uppercase hover:opacity-70 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                    {markAllReadMutation.isPending ? '...' : 'Hepsini Oku'}
                                </button>
                                <button
                                    onClick={onClose}
                                    className="p-1.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors lg:hidden"
                                >
                                    <X className="w-5 h-5 text-app-light-muted" />
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto scrollbar-hide py-2">
                            {isLoading ? (
                                <div className="h-40 flex items-center justify-center">
                                    <Loader2 className="w-6 h-6 text-app-primary animate-spin" />
                                </div>
                            ) : notifications.length > 0 ? (
                                <div className="space-y-0.5 px-1">
                                    {notifications.map((notif) => (
                                        <div
                                            key={notif.id}
                                            onClick={() => handleNotificationClick(notif)}
                                            className={cn(
                                                "relative p-4 px-5 cursor-pointer transition-all duration-300 group rounded-[16px]",
                                                "hover:bg-black/[0.03] dark:hover:bg-white/[0.03]",
                                                !notif.is_read && "bg-app-primary/[0.02] dark:bg-app-primary/[0.01]"
                                            )}
                                        >
                                            {/* Unread Indicator Bar */}
                                            {!notif.is_read && (
                                                <div className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1 h-8 bg-app-primary rounded-full shadow-[0_0_12px_rgba(var(--app-primary-rgb),0.4)]" />
                                            )}

                                            <div className="flex gap-4">
                                                <div className={cn(
                                                    "w-10 h-10 rounded-[14px] flex items-center justify-center flex-shrink-0 transition-transform duration-500 group-hover:scale-105",
                                                    bgMap[notif.category] || bgMap.system
                                                )}>
                                                    {iconMap[notif.category] || iconMap.system}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-3 mb-0.5">
                                                        <h4 className={cn(
                                                            "text-[14px] tracking-tight truncate transition-colors",
                                                            notif.is_read ? "text-app-surface-onLight/70 dark:text-white/60 font-medium" : "text-app-surface-onLight dark:text-white font-bold"
                                                        )}>{notif.title}</h4>
                                                        <span className="text-[10px] font-bold text-app-light-muted/30 dark:text-white/20 whitespace-nowrap uppercase tracking-wider">
                                                            {format(parseISO(notif.sent_at), 'HH:mm', { locale: tr })}
                                                        </span>
                                                    </div>
                                                    <p className={cn(
                                                        "text-[12.5px] leading-relaxed line-clamp-2 transition-colors",
                                                        notif.is_read ? "text-app-light-muted/50 dark:text-white/30" : "text-app-light-muted dark:text-white/50"
                                                    )}>
                                                        {notif.message}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center p-12 text-center opacity-30">
                                    <Bell className="w-12 h-12 mb-4" />
                                    <p className="text-sm font-medium">Hiç bildirim yok</p>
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
                                className="cursor-pointer w-full py-2.5 rounded-xl text-[11px] font-bold text-app-primary/60 hover:text-app-primary uppercase transition-all hover:bg-app-primary/5 text-center"
                            >
                                Tümünü Gör
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
