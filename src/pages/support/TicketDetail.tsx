import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supportService } from '@/features/support/service';
import { useAppDispatch } from '@/hooks';
import { setHeaderTitle, setHeaderLoading, resetHeader } from '@/features/ui';
import { 
    ChevronLeft, 
    Send, 
    CheckCircle2, 
    XCircle, 
    Loader2, 
    AlertCircle,
    Clock,
    User,
    ShieldCheck
} from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Ticket, TicketMessage } from '@/features/support/types';
import { PATHS } from '@/routes/paths';

const StatusBadge = ({ color, label }: { color: string; label: string }) => {
    let colors = '';
    let Icon = null;
    let iconColor = '';
    let isAnimated = false;

    switch (color) {
        case 'blue':
            colors = 'bg-blue-500/[0.08] text-blue-600 dark:text-blue-400 border-blue-500/20';
            Icon = Loader2;
            isAnimated = true;
            iconColor = 'text-blue-600 dark:text-blue-400';
            break;
        case 'green':
            colors = 'bg-emerald-500/[0.08] text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
            Icon = CheckCircle2;
            iconColor = 'text-emerald-600 dark:text-emerald-400';
            break;
        case 'red':
            colors = 'bg-red-500/[0.08] text-red-600 dark:text-red-400 border-red-500/20';
            Icon = XCircle;
            iconColor = 'text-red-600 dark:text-red-400';
            break;
        case 'yellow':
        case 'orange':
            colors = 'bg-amber-500/[0.08] text-amber-600 dark:text-amber-400 border-amber-500/20';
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
            "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] border font-medium",
            colors
        )}>
            {Icon && <Icon className={cn("w-3.5 h-3.5", iconColor, isAnimated && "animate-spin")} />}
            {label}
        </span>
    );
};

const TicketDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const queryClient = useQueryClient();
    const [message, setMessage] = useState('');
    const scrollRef = useRef<HTMLDivElement>(null);

    const { data, isLoading } = useQuery({
        queryKey: ['ticket', id],
        queryFn: () => supportService.getTicketById(Number(id)),
        enabled: !!id,
    });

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
        dispatch(setHeaderTitle('Talep Detayı'));
        dispatch(setHeaderLoading(isLoading));
        return () => { dispatch(resetHeader()); };
    }, [isLoading, dispatch]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [data]);

    const ticket = data?.data;
    if (isLoading) return <div className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-app-primary" /></div>;
    if (!ticket) return <div className="p-8 text-center text-app-light-muted">Talep bulunamadı.</div>;

    const handleSend = () => {
        if (!message.trim() || replyMutation.isPending) return;
        replyMutation.mutate(message);
    };

    return (
        <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-160px)]">
            {/* Header Card - Enhanced Glassmorphism */}
            <div className="bg-white/70 dark:bg-[#161922]/70 backdrop-blur-xl border border-black/[0.05] dark:border-white/5 rounded-3xl p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl shadow-black/[0.02]">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => navigate(PATHS.SUPPORT)}
                        className="w-10 h-10 flex items-center justify-center rounded-full bg-black/5 dark:bg-white/5 hover:bg-app-primary/10 hover:text-app-primary transition-all duration-300"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h2 className="text-lg font-bold text-app-surface-onLight dark:text-white tracking-tight leading-none">
                                {ticket.subject}
                            </h2>
                            <StatusBadge color={ticket.status_color} label={ticket.status_label} />
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-app-light-muted dark:text-white/20 uppercase tracking-[0.1em] font-bold">
                            <span className="font-mono">#{ticket.ticket_number}</span>
                            <span className="w-1 h-1 rounded-full bg-current opacity-20" />
                            <span>{ticket.category}</span>
                        </div>
                    </div>
                </div>
                {ticket.status !== 'closed' && (
                    <button 
                        onClick={() => closeMutation.mutate()}
                        disabled={closeMutation.isPending}
                        className="text-[11px] font-bold uppercase tracking-widest text-red-500 hover:text-white transition-all px-5 py-2.5 rounded-2xl border border-red-500/20 hover:bg-red-500 shadow-sm active:scale-95 flex items-center gap-2"
                    >
                        {closeMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                        Talebi Kapat
                    </button>
                )}
            </div>

            {/* Chat Area - Refined Bubbles */}
            <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto space-y-8 px-2 py-4 scrollbar-hide"
            >
                {ticket.messages?.map((msg: TicketMessage) => {
                    const isAdmin = msg.is_admin_reply;
                    return (
                        <div 
                            key={msg.id}
                            className={cn(
                                "flex flex-col max-w-[85%] sm:max-w-[75%]",
                                isAdmin ? "mr-auto items-start" : "ml-auto items-end"
                            )}
                        >
                            <div className="flex items-center gap-2 mb-2 px-1">
                                {isAdmin ? (
                                    <>
                                        <div className="w-7 h-7 rounded-lg bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                            <ShieldCheck className="w-4 h-4" />
                                        </div>
                                        <span className="text-[11px] font-bold text-emerald-500 uppercase tracking-widest">Destek Ekibi</span>
                                    </>
                                ) : (
                                    <>
                                        <span className="text-[11px] font-bold text-app-light-muted dark:text-white/30 uppercase tracking-widest">Siz</span>
                                        <div className="w-7 h-7 rounded-lg bg-app-primary text-white flex items-center justify-center shadow-lg shadow-app-primary/20">
                                            <User className="w-4 h-4" />
                                        </div>
                                    </>
                                )}
                            </div>
                            <div className={cn(
                                "p-5 rounded-[24px] text-[15px] leading-relaxed shadow-sm relative group",
                                isAdmin 
                                    ? "bg-white dark:bg-[#1A1D27] text-app-surface-onLight dark:text-white/90 border border-black/[0.05] dark:border-white/[0.05] rounded-tl-none" 
                                    : "bg-app-primary text-white rounded-tr-none"
                            )}>
                                {msg.message}
                                <div className={cn(
                                    "absolute top-0 w-4 h-4",
                                    isAdmin 
                                        ? "-left-1 bg-white dark:bg-[#1A1D27] clip-path-triangle-left" 
                                        : "-right-1 bg-app-primary clip-path-triangle-right"
                                )} />
                            </div>
                            <span className="mt-2 px-2 text-[10px] font-medium text-app-light-muted/40 dark:text-white/10 uppercase tracking-wider">
                                {format(new Date(msg.created_at), 'd MMM, HH:mm', { locale: tr })}
                            </span>
                        </div>
                    );
                })}
            </div>

            {/* Message Input - Enhanced Floating Bar */}
            {ticket.status !== 'closed' ? (
                <div className="mt-6 mb-4 bg-white dark:bg-[#161922] border border-black/[0.08] dark:border-white/[0.08] rounded-[32px] p-2 flex items-center gap-3 shadow-2xl focus-within:ring-2 focus-within:ring-app-primary/20 transition-all duration-300">
                    <textarea 
                        className="flex-1 bg-transparent border-none outline-none text-[15px] py-4 px-5 resize-none max-h-40 min-h-[56px] placeholder:text-app-light-muted/40 dark:placeholder:text-white/10"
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
                            "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 mr-1",
                            message.trim() 
                                ? "bg-app-primary text-white shadow-xl shadow-app-primary/30 hover:scale-105 active:scale-95" 
                                : "bg-black/5 dark:bg-white/5 text-app-light-muted/30 cursor-not-allowed"
                        )}
                    >
                        {replyMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                    </button>
                </div>
            ) : (
                <div className="mt-6 mb-4 p-6 text-center bg-black/[0.02] dark:bg-white/[0.02] rounded-[32px] border border-dashed border-black/[0.08] dark:border-white/[0.08]">
                    <p className="text-sm font-medium text-app-light-muted dark:text-white/20">Bu destek talebi arşive kaldırılmıştır.</p>
                </div>
            )}
        </div>
    );
};

export default TicketDetailPage;
