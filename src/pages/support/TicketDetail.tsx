import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supportService } from '@/features/support/service';
import { useAppDispatch } from '@/hooks';
import { setHeaderTitle, setShowBackButton, setHeaderLoading, resetHeader } from '@/features/ui';
import {
    ChevronLeft,
    Send,
    CheckCircle2,
    XCircle,
    Loader2,
    AlertCircle,
    Clock,
    User,
    ShieldCheck,
    MessageSquare,
    Info
} from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Ticket, TicketMessage } from '@/features/support/types';
import { PATHS } from '@/routes/paths';

const CATEGORY_MAP: Record<string, string> = {
    technical: 'Teknik Destek',
    billing: 'Fatura & Ödeme',
    general: 'Genel Soru',
    feature_request: 'Özellik İsteği'
};

const PRIORITY_MAP: Record<string, string> = {
    low: 'Düşük',
    normal: 'Normal',
    high: 'Yüksek'
};

const StatusBadge = ({ status }: { status: string }) => {
    let colorClass = '';
    let label = '';

    switch (status) {
        case 'open':
            colorClass = 'text-amber-500 bg-amber-500';
            label = 'Açık';
            break;
        case 'in_progress':
        case 'customer-reply':
            colorClass = 'text-app-primary bg-app-primary';
            label = status === 'in_progress' ? 'İşlemde' : 'Müşteri Yanıtı';
            break;
        case 'answered':
            colorClass = 'text-emerald-500 bg-emerald-500';
            label = 'Yanıtlandı';
            break;
        case 'closed':
            colorClass = 'text-app-light-muted bg-app-light-muted dark:text-white/40 dark:bg-white/40';
            label = 'Kapandı';
            break;
        default:
            colorClass = 'text-app-light-muted bg-app-light-muted dark:text-white/40 dark:bg-white/40';
            label = status;
    }

    const textColor = colorClass.split(' ').filter(c => c.startsWith('text-')).join(' ');
    const bgColor = colorClass.split(' ').filter(c => c.startsWith('bg-')).join(' ');

    return (
        <div className={cn("flex items-center gap-2", textColor)}>
            <div className={cn("w-1.5 h-1.5 rounded-full", bgColor)} />
            <span className="font-medium text-[13px]">{label}</span>
        </div>
    );
};

import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

const MessageSkeleton = () => (
    <div className="flex-1 overflow-y-auto space-y-6 px-4 sm:px-10 py-8 scrollbar-hide">
        {[1, 2, 3, 4].map((i) => {
            const isUser = i % 2 === 0;
            return (
                <div key={i} className={cn("flex gap-3 max-w-[85%] sm:max-w-[75%]", isUser ? "ml-auto flex-row-reverse" : "mr-auto flex-row")}>
                    <div className="flex flex-col justify-end pb-1">
                        <div className="w-7 h-7 rounded-full bg-black/[0.04] dark:bg-white/[0.04] animate-pulse" />
                    </div>
                    <div className={cn("flex flex-col min-w-0 max-w-full", isUser ? "items-end" : "items-start")}>
                        <div className="w-20 h-2.5 bg-black/[0.04] dark:bg-white/[0.04] rounded-full mb-2 animate-pulse" />
                        <div className={cn(
                            "w-64 sm:w-96 h-16 bg-black/[0.03] dark:bg-white/[0.03] animate-pulse",
                            "rounded-2xl",
                            isUser ? "rounded-br-sm" : "rounded-bl-sm"
                        )} />
                    </div>
                </div>
            );
        })}
    </div>
);

const TicketDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const queryClient = useQueryClient();
    const [portalTarget, setPortalTarget] = useState<Element | null>(null);
    const [message, setMessage] = useState('');
    const scrollRef = useRef<HTMLDivElement>(null);


    const { data, isLoading } = useQuery({
        queryKey: ['ticket', id],
        queryFn: () => supportService.getTicketById(Number(id)),
        enabled: !!id,
    });
    const ticket = data?.data;


    const replyMutation = useMutation({
        mutationFn: (msg: string) => supportService.replyTicket(Number(id), msg),
        onSuccess: () => {
            setMessage('');
            queryClient.invalidateQueries({ queryKey: ['ticket', id] });
        }
    });

    const closeMutation = useMutation({
        mutationFn: () => supportService.closeTicket(Number(id)),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ticket', id] });
        }
    });

    useEffect(() => {
        if (ticket) {
            dispatch(setHeaderTitle(ticket.ticket_number));
            dispatch(setShowBackButton(true));
        } else {
            dispatch(setHeaderTitle('Talep Detayı'));
        }
        dispatch(setHeaderLoading(isLoading));
        return () => { dispatch(resetHeader()); };
    }, [isLoading, dispatch, ticket]);

    useEffect(() => {
        setPortalTarget(document.getElementById('right-sidebar-portal'));
    }, []);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [data]);


    if (isLoading) return (
        <div className="w-full flex flex-col h-[calc(100vh-100px)]">
            <MessageSkeleton />
            {portalTarget && createPortal(
                <aside className={cn(
                    "w-[300px] flex-shrink-0 h-full overflow-y-auto flex flex-col",
                    "bg-white dark:bg-[#0F1117]",
                    "border-l border-black/[0.08] dark:border-white/[0.08]",
                    "pt-6 px-3"
                )}>
                    <div className="animate-pulse space-y-4">
                        <div className="h-3 w-24 rounded bg-black/5 dark:bg-white/5 mx-3 mb-4" />
                        <div className="px-2 space-y-1 mb-6">
                            <div className="h-[46px] w-full rounded-full bg-black/5 dark:bg-white/5" />
                            <div className="h-[46px] w-full rounded-full bg-black/5 dark:bg-white/5" />
                            <div className="h-[46px] w-full rounded-full bg-black/5 dark:bg-white/5" />
                            <div className="h-[46px] w-full rounded-full bg-black/5 dark:bg-white/5" />
                        </div>
                        <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 mb-4" />
                        <div className="h-3 w-16 rounded bg-black/5 dark:bg-white/5 mx-3 mb-3" />
                        <div className="px-2">
                            <div className="h-[46px] w-full rounded-full bg-black/5 dark:bg-white/5" />
                        </div>
                    </div>
                </aside>,
                portalTarget
            )}
        </div>
    );

    if (!ticket) return <div className="p-8 text-center text-app-light-muted">Talep bulunamadı.</div>;

    const handleSend = () => {
        if (!message.trim() || replyMutation.isPending) return;
        replyMutation.mutate(message);
    };

    return (
        <div className="w-full flex flex-col h-[calc(100vh-100px)]">
            {/* Chat Content Area - Full Screen Style */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <div
                    ref={scrollRef}
                    className="flex-1 overflow-y-auto space-y-2 px-4 sm:px-10 py-8 scrollbar-hide"
                >
                    <AnimatePresence mode="popLayout">
                        {ticket.messages?.map((msg: TicketMessage, idx: number) => {
                            const isAdmin = msg.is_admin_reply;
                            const nextMsg = ticket.messages?.[idx + 1];
                            const isLastInGroup = !nextMsg || nextMsg.is_admin_reply !== isAdmin;
                            const prevMsg = ticket.messages?.[idx - 1];
                            const isFirstInGroup = !prevMsg || prevMsg.is_admin_reply !== isAdmin;

                            return (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    transition={{ duration: 0.3 }}
                                    className={cn(
                                        "flex gap-3 max-w-[85%] sm:max-w-[75%]",
                                        isAdmin ? "mr-auto flex-row" : "ml-auto flex-row-reverse",
                                        isLastInGroup ? "mb-6" : "mb-1"
                                    )}
                                >
                                    {/* Avatar Column */}
                                    <div className="flex flex-col justify-end pb-1">
                                        {isLastInGroup ? (
                                            <div className={cn(
                                                "w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold border transition-transform duration-500 hover:scale-105",
                                                isAdmin
                                                    ? "bg-black/[0.03] dark:bg-white/[0.03] text-app-light-muted border-black/[0.06] dark:border-white/[0.06]"
                                                    : "bg-app-primary/10 text-app-primary border-transparent"
                                            )}>
                                                {isAdmin ? <ShieldCheck className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                                            </div>
                                        ) : (
                                            <div className="w-7" />
                                        )}
                                    </div>

                                    {/* Bubble Column */}
                                    <div className={cn(
                                        "flex flex-col min-w-0 max-w-full",
                                        isAdmin ? "items-start" : "items-end"
                                    )}>
                                        {isFirstInGroup && (
                                            <span className={cn(
                                                "text-[10px] font-bold uppercase mb-1.5 px-1 opacity-50 tracking-wide",
                                                isAdmin ? "text-app-light-muted" : "text-app-primary"
                                            )}>
                                                {isAdmin ? "Destek Ekibi" : "Siz"}
                                            </span>
                                        )}

                                        <div className={cn(
                                            "relative py-3 px-4.5 text-[14.5px] leading-relaxed transition-all duration-300",
                                            isAdmin
                                                ? "bg-black/[0.03] dark:bg-white/[0.03] text-app-surface-onLight dark:text-white/90 border border-black/[0.04] dark:border-white/[0.04]"
                                                : "bg-app-primary text-white shadow-[0_4px_14px_rgba(var(--app-primary-rgb),0.25)]",
                                            isAdmin
                                                ? cn(
                                                    "rounded-2xl",
                                                    isFirstInGroup ? "rounded-tl-sm" : "rounded-tl-sm",
                                                    !isLastInGroup && "rounded-bl-sm"
                                                )
                                                : cn(
                                                    "rounded-2xl",
                                                    isFirstInGroup ? "rounded-tr-sm" : "rounded-tr-sm",
                                                    !isLastInGroup && "rounded-br-sm"
                                                )
                                        )}>
                                            {msg.message}
                                        </div>

                                        {isLastInGroup && (
                                            <span className="mt-1.5 px-2 text-[10px] font-medium text-app-light-muted/40 dark:text-white/20">
                                                {format(new Date(msg.created_at), 'HH:mm', { locale: tr })}
                                            </span>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>

                {/* Floating Input Area */}
                <div className="px-4 sm:px-10 pb-8 pt-4">
                    {ticket.status !== 'closed' ? (
                        <div className="relative flex items-end gap-3 bg-white dark:bg-[#161922] p-2 pr-2.5 pl-5 rounded-[28px] border border-black/[0.06] dark:border-white/[0.06] shadow-sm transition-all focus-within:border-app-primary/40 focus-within:shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
                            <textarea
                                className="flex-1 bg-transparent outline-none text-[15px] py-3 resize-none max-h-32 min-h-[44px] placeholder:text-app-light-muted/40 dark:placeholder:text-white/20 text-app-surface-onLight dark:text-white"
                                placeholder="Cevabınızı yazın..."
                                rows={1}
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSend();
                                    }
                                }}
                            />
                            <button
                                onClick={handleSend}
                                disabled={!message.trim() || replyMutation.isPending}
                                className={cn(
                                    "shrink-0 w-11 h-11 mb-0.5 rounded-full flex items-center justify-center transition-all duration-300",
                                    message.trim()
                                        ? "bg-app-primary text-white shadow-md shadow-app-primary/20 hover:scale-105 active:scale-95"
                                        : "bg-black/[0.03] dark:bg-white/[0.03] text-app-light-muted/30 cursor-not-allowed"
                                )}
                            >
                                {replyMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 -ml-0.5" />}
                            </button>
                        </div>
                    ) : (
                        <div className="p-4 text-center bg-black/[0.02] dark:bg-white/[0.02] rounded-[24px] border border-black/[0.06] dark:border-white/[0.06]">
                            <p className="text-[12px] text-app-light-muted/50 dark:text-white/30">Bu talebin süreci tamamlanmıştır.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Right Sidebar Portal */}
            {portalTarget && createPortal(
                <aside className={cn(
                    "w-[300px] flex-shrink-0 h-full overflow-y-auto flex flex-col transition-all duration-500",
                    "bg-white dark:bg-[#0F1117]",
                    "border-l border-black/[0.08] dark:border-white/[0.08]",
                    "pt-6 px-3"
                )}>
                    <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3">Talep Bilgileri</p>

                    <div className="px-2 mb-4 space-y-1">
                        <div className="flex items-start gap-3.5 px-4 py-3 rounded-full text-[15px] text-app-surface-onLight dark:text-white hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors">
                            <div className="pt-0.5">
                                <MessageSquare className="w-[22px] h-[22px] flex-shrink-0 text-app-light-muted/80" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[11px] text-app-light-muted/80 dark:text-white/40 uppercase font-bold tracking-wider mb-0.5">Konu</span>
                                <span className="font-medium text-[14px] leading-snug">{ticket.subject}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-app-surface-onLight dark:text-white hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors">
                            <AlertCircle className="w-[22px] h-[22px] flex-shrink-0 text-app-light-muted/80" />
                            <div className="flex-1 flex items-center justify-between">
                                <span className="font-normal text-[15px]">Durum</span>
                                <StatusBadge status={ticket.status} />
                            </div>
                        </div>

                        <div className="flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-app-surface-onLight dark:text-white hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors">
                            <MessageSquare className="w-[22px] h-[22px] flex-shrink-0 text-app-light-muted/80" />
                            <div className="flex-1 flex items-center justify-between">
                                <span className="font-normal text-[15px]">Kategori</span>
                                <span className="font-bold text-[13px]">{CATEGORY_MAP[ticket.category] || ticket.category}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-app-surface-onLight dark:text-white hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors">
                            <Clock className="w-[22px] h-[22px] flex-shrink-0 text-app-light-muted/80" />
                            <div className="flex-1 flex items-center justify-between">
                                <span className="font-normal text-[15px]">Öncelik</span>
                                <div className="flex items-center gap-2">
                                    <div className={cn(
                                        "w-1.5 h-1.5 rounded-full",
                                        ticket.priority === 'high' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]' :
                                            ticket.priority === 'normal' ? 'bg-app-primary' : 'bg-emerald-500'
                                    )} />
                                    <span className="font-bold uppercase tracking-wider text-[11px]">{PRIORITY_MAP[ticket.priority] || ticket.priority}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {ticket.status !== 'closed' && (
                        <>
                            <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 mb-3" />
                            <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3">İşlemler</p>
                            <div className="px-2 space-y-1">
                                <button
                                    onClick={() => closeMutation.mutate()}
                                    disabled={closeMutation.isPending}
                                    className="cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-red-500 hover:bg-red-500/[0.06] transition-all duration-200 text-left"
                                >
                                    {closeMutation.isPending ? <Loader2 className="w-[22px] h-[22px] animate-spin flex-shrink-0" /> : <XCircle className="w-[22px] h-[22px] flex-shrink-0" />}
                                    <span className="font-normal">Talebi Kapat</span>
                                </button>
                            </div>
                        </>
                    )}

                    <div className="mt-auto p-4">
                        <div className="bg-app-primary/[0.03] rounded-[24px] p-5 border border-app-primary/10">
                            <div className="flex items-center gap-2 mb-2">
                                <Info className="w-4 h-4 text-app-primary/60" />
                                <span className="text-[11px] font-bold text-app-primary/80 uppercase tracking-wider">Bilgi</span>
                            </div>
                            <p className="text-[11px] leading-relaxed text-app-light-muted/60 dark:text-white/30 font-medium">
                                Ekibimizle bu ekran üzerinden iletişime geçebilirsiniz. Talebiniz sonuçlandığında sistem üzerinden bildirim alacaksınız.
                            </p>
                        </div>
                    </div>
                </aside>,
                portalTarget
            )}
        </div>
    );
};

export default TicketDetailPage;
