import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { supportService } from '@/features/support/service';
import { useAppDispatch } from '@/hooks';
import { setHeaderTitle, setHeaderLoading, resetHeader } from '@/features/ui';
import {
    MessageSquare,
    Plus,
    Search,
    ChevronRight,
    Clock,
    CheckCircle2,
    XCircle,
    Loader2,
    AlertCircle,
    LifeBuoy,
    Info
} from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Ticket } from '@/features/support/types';
import { PATHS } from '@/routes/paths';
import CreateTicketDrawer from './CreateTicketDrawer';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';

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

const TicketSkeleton = () => (
    <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-5 animate-pulse flex items-center justify-between">
        <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-black/5 dark:bg-white/5" />
            <div className="space-y-2">
                <div className="h-4 w-48 bg-black/5 dark:bg-white/5 rounded" />
                <div className="h-3 w-32 bg-black/5 dark:bg-white/5 rounded" />
            </div>
        </div>
        <div className="w-24 h-6 rounded-full bg-black/5 dark:bg-white/5" />
    </div>
);

const SupportPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [portalTarget, setPortalTarget] = useState<Element | null>(null);

    const { data, isLoading } = useQuery({
        queryKey: ['tickets'],
        queryFn: () => supportService.getTickets(),
    });

    useEffect(() => {
        dispatch(setHeaderTitle('Destek'));
        dispatch(setHeaderLoading(isLoading));
        return () => { dispatch(resetHeader()); };
    }, [isLoading, dispatch]);

    useEffect(() => {
        setPortalTarget(document.getElementById('right-sidebar-portal'));
    }, []);

    const tickets = data?.payload || [];
    const filteredTickets = tickets.filter((t: Ticket) =>
        t.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.ticket_number.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const stats = {
        total: tickets.length,
        open: tickets.filter((t: Ticket) => t.status === 'open' || t.status === 'answered' || t.status === 'customer-reply').length,
        closed: tickets.filter((t: Ticket) => t.status === 'closed').length
    };

    return (
        <>
            <div className="w-full space-y-8 pb-20 px-1">
                <CreateTicketDrawer
                    isOpen={isCreateOpen}
                    onClose={() => setIsCreateOpen(false)}
                    onSuccess={(id) => navigate(PATHS.SUPPORT_DETAIL.replace(':id', id.toString()))}
                />

                <div className="grid grid-cols-1 gap-4">
                    {isLoading ? (
                        Array(4).fill(0).map((_, i) => <TicketSkeleton key={i} />)
                    ) : filteredTickets.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-24 bg-app-light-elevated/40 dark:bg-white/[0.01] border border-dashed border-app-light-border dark:border-white/5 rounded-[32px]">
                            <div className="w-20 h-20 rounded-3xl bg-app-primary/5 text-app-primary flex items-center justify-center mb-6 relative">
                                <div className="absolute inset-0 bg-app-primary/10 blur-2xl rounded-full animate-pulse" />
                                <LifeBuoy className="w-10 h-10 relative z-10" />
                            </div>
                            <h2 className="text-2xl font-bold text-app-surface-onLight dark:text-white mb-3">Destek Talebi Bulunmuyor</h2>
                            <p className="text-[15px] text-app-light-muted dark:text-white/40 text-center max-w-sm leading-relaxed px-6">
                                {searchTerm ? 'Arama kriterlerinize uygun talep bulunamadı.' : 'Yaşadığınız sorunlar veya merak ettikleriniz için yeni bir talep oluşturarak ekibimize ulaşabilirsiniz.'}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredTickets.map((ticket: Ticket, idx: number) => (
                                <motion.div
                                    key={ticket.id}
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.04 }}
                                    onClick={() => navigate(PATHS.SUPPORT_DETAIL.replace(':id', ticket.id.toString()))}
                                    className={cn(
                                        "group relative bg-white dark:bg-[#1A1D27] border border-black/[0.08] dark:border-white/[0.08] rounded-2xl overflow-hidden transition-all duration-500 cursor-pointer hover:shadow-[0_20px_50px_rgba(0,0,0,0.06)] dark:hover:shadow-none hover:-translate-y-1",
                                    )}
                                >
                                    {/* Status Indicator Bar */}
                                    <div
                                        className="absolute left-0 top-0 bottom-0 w-1.5 transition-all duration-500 group-hover:w-2"
                                        style={{ backgroundColor: ticket.status_color }}
                                    />

                                    <div className="flex items-center gap-5 p-5 pl-7">
                                        {/* Icon Section */}
                                        <div className="relative w-12 h-12 shrink-0 rounded-xl bg-black/[0.03] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.06] flex items-center justify-center transition-all duration-500 group-hover:bg-app-primary/10 group-hover:border-app-primary/20 group-hover:scale-105">
                                            <MessageSquare className="w-5.5 h-5.5 text-app-light-muted/80 dark:text-white/50 group-hover:text-app-primary transition-colors" />
                                            {/* Pulse effect for active tickets */}
                                            {(ticket.status !== 'closed') && (
                                                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-app-primary rounded-full border-2 border-white dark:border-[#1A1D27] shadow-sm shadow-app-primary/40" />
                                            )}
                                        </div>

                                        {/* Content Section */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3 mb-1.5">
                                                <h3 className="text-[16px] font-medium text-app-surface-onLight dark:text-white truncate transition-colors group-hover:text-app-primary">
                                                    {ticket.subject}
                                                </h3>
                                                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-black/[0.05] dark:bg-white/[0.05] border border-black/[0.05] dark:border-white/[0.05]">
                                                    <span className="text-[9px] font-bold text-app-light-muted/70 dark:text-white/40 uppercase">
                                                        {CATEGORY_MAP[ticket.category] || ticket.category}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4 text-[13px] text-app-light-muted/70 dark:text-white/40">
                                                <span className="font-mono text-[11px] opacity-90 group-hover:text-app-primary transition-colors">#{ticket.ticket_number}</span>
                                                <div className="w-1 h-1 rounded-full bg-current opacity-30" />
                                                <div className="flex items-center gap-1.5">
                                                    <Clock className="w-3.5 h-3.5 opacity-60" />
                                                    <span>{format(new Date(ticket.updated_at), 'd MMM yyyy, HH:mm', { locale: tr })}</span>
                                                </div>
                                                {ticket.priority && (
                                                    <>
                                                        <div className="w-1 h-1 rounded-full bg-current opacity-30" />
                                                        <div className="flex items-center gap-1.5">
                                                            <div className={cn(
                                                                "w-1.5 h-1.5 rounded-full",
                                                                ticket.priority === 'high' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]' :
                                                                    ticket.priority === 'normal' ? 'bg-app-primary shadow-[0_0_8px_rgba(var(--app-primary-rgb),0.4)]' : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                                                            )} />
                                                            <span className="text-[10px]  opacity-100">
                                                                {PRIORITY_MAP[ticket.priority] || ticket.priority}
                                                            </span>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {/* Status & Action */}
                                        <div className="flex items-center gap-6">
                                            <div className="hidden sm:block scale-[0.95] origin-right">
                                                <StatusBadge status={ticket.status} />
                                            </div>
                                            <div className="w-10 h-10 rounded-full bg-black/[0.03] dark:bg-white/[0.03] border border-black/[0.08] dark:border-white/[0.08] flex items-center justify-center transition-all duration-500 group-hover:bg-app-primary group-hover:border-app-primary group-hover:text-white group-hover:shadow-lg group-hover:shadow-app-primary/20">
                                                <ChevronRight className="w-5 h-5 transition-transform duration-500 group-hover:translate-x-0.5" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Subtle Gradient Overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-app-primary/[0.02] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-[1200ms] pointer-events-none" />
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {portalTarget && createPortal(
                <aside className={cn(
                    "w-[300px] flex-shrink-0 h-full overflow-y-auto flex flex-col",
                    "bg-white dark:bg-[#0F1117]",
                    "border-l border-black/[0.08] dark:border-white/[0.08]",
                    "pt-6 px-3"
                )}>
                    <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3">İşlemler</p>

                    <div className="px-2 mb-4 space-y-1">
                        <button
                            onClick={() => setIsCreateOpen(true)}
                            className="cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-app-primary hover:bg-app-primary/5 transition-all duration-200 text-left group"
                        >
                            <div className="w-6 h-6 rounded-lg bg-app-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Plus className="w-3.5 h-3.5" />
                            </div>
                            <span className="font-medium">Yeni Destek Talebi</span>
                        </button>
                    </div>

                    <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 mb-4" />

                    <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3">Hızlı Arama</p>
                    <div className="px-3 mb-6">
                        <div className="relative group">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-app-light-muted/40 group-focus-within:text-app-primary transition-colors" />
                            <input
                                type="text"
                                placeholder="Talep no veya konu..."
                                className="w-full bg-black/[0.03] dark:bg-white/[0.03] border border-black/[0.05] dark:border-white/[0.05] rounded-2xl py-3 pl-10 pr-4 text-sm outline-none focus:border-app-primary/40 transition-all placeholder:text-app-light-muted/40 text-app-surface-onLight dark:text-white/80"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 mb-4" />

                    <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3">Özet Bilgiler</p>
                    <div className="space-y-0.5">
                        {[
                            { label: 'Toplam Talep', value: stats.total, icon: MessageSquare, color: 'text-app-light-muted' },
                            { label: 'Açık Talepler', value: stats.open, icon: Clock, color: 'text-app-primary' },
                            { label: 'Çözülenler', value: stats.closed, icon: CheckCircle2, color: 'text-emerald-500' },
                        ].map((item, idx) => (
                            <div
                                key={idx}
                                className="flex items-center justify-between px-4 py-3 rounded-full hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-all"
                            >
                                <div className="flex items-center gap-3.5">
                                    <item.icon className={cn("w-4 h-4", item.color)} />
                                    <span className="text-[14px] text-app-light-muted font-medium">{item.label}</span>
                                </div>
                                <span className={cn("text-[14px] font-bold", item.color === 'text-app-light-muted' ? 'text-app-surface-onLight dark:text-white' : item.color)}>
                                    {item.value}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-auto p-4 mb-4">
                        <div className="bg-app-primary/5 rounded-2xl p-4 border border-app-primary/10">
                            <div className="flex items-center gap-2 mb-2">
                                <Info className="w-3.5 h-3.5 text-app-primary" />
                                <span className="text-[11px] font-bold text-app-primary uppercase">Bilgi</span>
                            </div>
                            <p className="text-[11px] leading-relaxed text-app-light-muted/70 dark:text-white/40">
                                Ekibimiz taleplerinize ortalama <span className="text-app-primary font-bold">2 saat</span> içerisinde dönüş yapmaktadır.
                            </p>
                        </div>
                    </div>
                </aside>,
                portalTarget
            )}
        </>
    );
};

export default SupportPage;
