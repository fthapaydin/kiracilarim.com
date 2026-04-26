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
    let colors = '';
    let label = '';
    let Icon = null;

    switch (status) {
        case 'open':
            colors = 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
            label = 'Açık';
            Icon = Clock;
            break;
        case 'in_progress':
        case 'customer-reply':
            colors = 'bg-app-primary/10 text-app-primary border-app-primary/20';
            label = status === 'in_progress' ? 'İşlemde' : 'Müşteri Yanıtı';
            Icon = MessageSquare;
            break;
        case 'answered':
            colors = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
            label = 'Yanıtlandı';
            Icon = CheckCircle2;
            break;
        case 'closed':
            colors = 'bg-black/5 dark:bg-white/5 text-app-light-muted dark:text-white/30 border-black/5 dark:border-white/5';
            label = 'Kapandı';
            Icon = XCircle;
            break;
        default:
            colors = 'bg-black/5 dark:bg-white/5 text-app-light-muted dark:text-white/30 border-black/5 dark:border-white/5';
            label = status;
            Icon = AlertCircle;
    }

    return (
        <div className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-bold uppercase transition-all duration-300",
            colors
        )}>
            {Icon && <Icon className="w-3.5 h-3.5" />}
            {label}
        </div>
    );
};

import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

const MessageSkeleton = () => (
    <div className="flex-1 overflow-y-auto space-y-10 px-4 sm:px-10 py-8 scrollbar-hide animate-pulse">
        {[1, 2, 3].map((i) => (
            <div key={i} className={cn("flex flex-col max-w-[70%]", i % 2 === 0 ? "ml-auto items-end" : "mr-auto items-start")}>
                <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-xl bg-black/[0.05] dark:bg-white/[0.05]" />
                    <div className="w-20 h-3 bg-black/[0.05] dark:bg-white/[0.05] rounded-full" />
                </div>
                <div className="w-full h-20 bg-black/[0.05] dark:bg-white/[0.05] rounded-[24px]" />
            </div>
        ))}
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
                                        "flex flex-col max-w-[85%] sm:max-w-[70%]",
                                        isAdmin ? "mr-auto items-start" : "ml-auto items-end",
                                        isLastInGroup ? "mb-6" : "mb-0.5"
                                    )}
                                >
                                    {isFirstInGroup && (
                                        <div className={cn(
                                            "flex items-center gap-2 mb-1.5 px-1",
                                            !isAdmin && "flex-row-reverse"
                                        )}>
                                            <div className={cn(
                                                "w-6 h-6 rounded-lg flex items-center justify-center border text-[10px]",
                                                isAdmin
                                                    ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                                    : "bg-app-primary/10 text-app-primary border-app-primary/20"
                                            )}>
                                                {isAdmin ? <ShieldCheck className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                                            </div>
                                            <span className={cn(
                                                "text-[10px] font-bold uppercase tracking-widest",
                                                isAdmin ? "text-emerald-500" : "text-app-light-muted/40"
                                            )}>
                                                {isAdmin ? "Destek Ekibi" : "Siz"}
                                            </span>
                                        </div>
                                    )}

                                    <div className={cn(
                                        "p-4 px-5 text-[15px] leading-relaxed transition-all duration-300",
                                        isAdmin
                                            ? "bg-white dark:bg-[#1A1D27] text-app-surface-onLight dark:text-white/90 border border-black/[0.06] dark:border-white/[0.06] shadow-sm"
                                            : "bg-gradient-to-br from-app-primary to-app-primary/90 text-white shadow-lg shadow-app-primary/10",
                                        // Messenger style border radius
                                        isAdmin
                                            ? cn(
                                                "rounded-[20px]",
                                                isFirstInGroup ? "rounded-tl-none" : "rounded-tl-[4px]",
                                                !isLastInGroup && "rounded-bl-[4px]"
                                            )
                                            : cn(
                                                "rounded-[20px]",
                                                isFirstInGroup ? "rounded-tr-none" : "rounded-tr-[4px]",
                                                !isLastInGroup && "rounded-br-[4px]"
                                            )
                                    )}>
                                        {msg.message}
                                    </div>

                                    {isLastInGroup && (
                                        <span className="mt-1.5 px-2 text-[9px] font-bold text-app-light-muted/30 dark:text-white/10 uppercase tracking-[0.15em]">
                                            {format(new Date(msg.created_at), 'HH:mm', { locale: tr })}
                                        </span>
                                    )}
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>

                {/* Floating Input Area */}
                <div className="px-4 sm:px-10 pb-8 pt-4">
                    {ticket.status !== 'closed' ? (
                        <div className="relative flex items-center group">
                            <div className="absolute inset-0 bg-app-primary/5 blur-2xl rounded-full opacity-0 group-focus-within:opacity-100 transition-opacity duration-700" />
                            <textarea
                                className="relative z-10 flex-1 bg-white dark:bg-[#1A1D27] border border-black/[0.08] dark:border-white/[0.08] rounded-[28px] outline-none text-[15px] py-4.5 px-7 pr-20 resize-none max-h-40 min-h-[60px] placeholder:text-app-light-muted/30 dark:placeholder:text-white/10 focus:border-app-primary/40 focus:shadow-[0_10px_40px_rgba(0,0,0,0.04)] transition-all duration-500"
                                placeholder="Cevabınızı buraya yazın..."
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
                                    "absolute right-2.5 z-20 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500",
                                    message.trim()
                                        ? "bg-app-primary text-white shadow-lg shadow-app-primary/30 hover:scale-105 active:scale-95"
                                        : "bg-black/[0.03] dark:bg-white/[0.03] text-app-light-muted/20 cursor-not-allowed"
                                )}
                            >
                                {replyMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                            </button>
                        </div>
                    ) : (
                        <div className="relative z-10 p-5 text-center bg-black/[0.02] dark:bg-white/[0.02] rounded-3xl border border-dashed border-black/[0.1] dark:border-white/[0.1]">
                            <p className="text-[11px] font-bold text-app-light-muted/50 dark:text-white/20 uppercase tracking-[0.2em]">BU DESTEK TALEBİ ARŞİVE KALDIRILMIŞTIR</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Right Sidebar Portal */}
            {portalTarget && createPortal(
                <aside className={cn(
                    "w-[300px] flex-shrink-0 h-full overflow-y-auto flex flex-col",
                    "bg-white dark:bg-[#0F1117]",
                    "border-l border-black/[0.08] dark:border-white/[0.08]",
                    "pt-6 px-3"
                )}>
                    <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3">Talep Bilgileri</p>

                    <div className="px-3 mb-6 space-y-4">
                        <div className="bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.05] dark:border-white/[0.05] rounded-2xl p-4 space-y-3">
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] text-app-light-muted/60 dark:text-white/20 uppercase font-bold">Konu</span>
                                <h3 className="text-[15px] font-bold text-app-surface-onLight dark:text-white">{ticket.subject}</h3>
                            </div>
                            <div className="h-px bg-black/[0.05] dark:border-white/[0.05]" />
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] text-app-light-muted font-medium">Durum</span>
                                <StatusBadge status={ticket.status} />
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] text-app-light-muted font-medium">Kategori</span>
                                <span className="text-[11px] font-bold text-app-surface-onLight dark:text-white">{CATEGORY_MAP[ticket.category] || ticket.category}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] text-app-light-muted font-medium">Öncelik</span>
                                <div className="flex items-center gap-1.5">
                                    <div className={cn(
                                        "w-1.5 h-1.5 rounded-full",
                                        ticket.priority === 'high' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]' :
                                            ticket.priority === 'normal' ? 'bg-app-primary' : 'bg-emerald-500'
                                    )} />
                                    <span className="text-[11px] font-bold text-app-surface-onLight dark:text-white">{PRIORITY_MAP[ticket.priority] || ticket.priority}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 mb-4" />

                    <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3">İşlemler</p>
                    <div className="px-2 space-y-1">
                        {ticket.status !== 'closed' && (
                            <button
                                onClick={() => closeMutation.mutate()}
                                disabled={closeMutation.isPending}
                                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] text-red-500 hover:bg-red-500/5 transition-all duration-200 text-left group"
                            >
                                <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                                    {closeMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                                </div>
                                <span className="font-bold uppercase tracking-wider">Talebi Kapat</span>
                            </button>
                        )}
                        <button
                            onClick={() => navigate(PATHS.SUPPORT)}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] text-app-light-muted hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 text-left group"
                        >
                            <div className="w-8 h-8 rounded-lg bg-black/5 dark:bg-white/5 flex items-center justify-center group-hover:scale-105 transition-transform">
                                <ChevronLeft className="w-4 h-4" />
                            </div>
                            <span className="font-bold uppercase tracking-wider">Listeye Dön</span>
                        </button>
                    </div>

                    <div className="mt-auto p-4 mb-4">
                        <div className="bg-app-primary/5 rounded-2xl p-4 border border-app-primary/10">
                            <div className="flex items-center gap-2 mb-2">
                                <Info className="w-3.5 h-3.5 text-app-primary" />
                                <span className="text-[11px] font-bold text-app-primary uppercase">Bilgi</span>
                            </div>
                            <p className="text-[11px] leading-relaxed text-app-light-muted/70 dark:text-white/40">
                                Bu talep üzerinden ekibimizle doğrudan iletişime geçebilir, ek bilgi ekleyebilirsiniz.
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
