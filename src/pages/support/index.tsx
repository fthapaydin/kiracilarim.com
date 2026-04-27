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
                        <div className="flex flex-col items-center justify-center py-24">
                            <div className="w-16 h-16 rounded-2xl bg-app-primary/10 text-app-primary flex items-center justify-center mb-5 ring-4 ring-app-primary/5">
                                <LifeBuoy className="w-8 h-8" />
                            </div>
                            <h2 className="text-xl font-semibold text-app-surface-onLight dark:text-white mb-2">Destek Talebi Bulunmuyor</h2>
                            <p className="text-[15px] text-app-light-muted dark:text-white/40 text-center max-w-md leading-relaxed px-6">
                                {searchTerm ? 'Arama kriterlerinize uygun talep bulunamadı.' : 'Yaşadığınız sorunlar veya merak ettikleriniz için yeni bir talep oluşturarak ekibimize ulaşabilirsiniz.'}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {filteredTickets.map((ticket: Ticket) => (
                                <div
                                    key={ticket.id}
                                    onClick={() => navigate(PATHS.SUPPORT_DETAIL.replace(':id', ticket.id.toString()))}
                                    className="group bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl overflow-hidden transition-all hover:border-app-primary/30 dark:hover:border-white/10 shadow-sm dark:shadow-none flex flex-col cursor-pointer"
                                >
                                    {/* Header */}
                                    <div className="px-5 py-3.5 border-b border-app-light-border dark:border-white/5 flex items-center justify-between bg-black/[0.01] dark:bg-white/[0.01]">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-lg bg-black/5 dark:bg-white/5 flex items-center justify-center flex-shrink-0">
                                                <MessageSquare className="w-4 h-4 text-app-light-muted dark:text-white/60" />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] text-app-light-muted dark:text-white/40 mb-1 leading-none">
                                                    Talep Numarası
                                                </span>
                                                <span className="text-sm font-mono text-app-surface-onLight dark:text-white/90 leading-none">
                                                    #{ticket.ticket_number}
                                                </span>
                                            </div>
                                        </div>
                                        <StatusBadge status={ticket.status} />
                                    </div>

                                    {/* Body */}
                                    <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                                        <div className="flex items-start gap-4">
                                            {/* Icon */}
                                            <div className="w-12 h-12 rounded-xl bg-app-primary/10 text-app-primary flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
                                                <LifeBuoy className="w-5 h-5" />
                                            </div>

                                            <div className="flex flex-col pt-0.5">
                                                <div className="flex flex-wrap items-center gap-3 mb-2">
                                                    <h3 className="text-[15px] font-semibold text-app-surface-onLight dark:text-white transition-colors group-hover:text-app-primary">
                                                        {ticket.subject}
                                                    </h3>
                                                    <div className="flex items-center px-2 py-0.5 rounded-md bg-black/[0.04] dark:bg-white/[0.04]">
                                                        <span className="text-[10px] font-medium text-app-light-muted/80 dark:text-white/50 uppercase tracking-wide">
                                                            {CATEGORY_MAP[ticket.category] || ticket.category}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-3 text-xs text-app-light-muted dark:text-white/50">
                                                    <span className="flex items-center gap-1.5">
                                                        <Clock className="w-3.5 h-3.5 opacity-70" />
                                                        {format(new Date(ticket.updated_at), 'd MMMM yyyy, HH:mm', { locale: tr })}
                                                    </span>
                                                    {ticket.priority && (
                                                        <>
                                                            <span className="hidden sm:block w-1 h-1 rounded-full bg-black/10 dark:bg-white/10" />
                                                            <span className="flex items-center gap-1.5">
                                                                <div className={cn(
                                                                    "w-1.5 h-1.5 rounded-full",
                                                                    ticket.priority === 'high' ? 'bg-red-500' :
                                                                        ticket.priority === 'normal' ? 'bg-amber-500' : 'bg-emerald-500'
                                                                )} />
                                                                {PRIORITY_MAP[ticket.priority] || ticket.priority}
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action */}
                                        <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center mt-3 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-0 border-app-light-border dark:border-white/5">
                                            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-app-primary hover:text-app-primary/80 transition-colors">
                                                Talebi Görüntüle
                                                <ChevronRight className="w-3.5 h-3.5" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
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
                            <div className="w-6 h-6 rounded-xl bg-app-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Plus className="w-3.5 h-3.5" />
                            </div>
                            <span className="font-medium">Yeni Destek Talebi</span>
                        </button>
                    </div>

                    <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 mb-4" />

                    <p className="text-[10px] font-bold text-app-light-muted dark:text-white/20 uppercase px-3 mb-3">Hızlı Arama</p>
                    <div className="px-2 mb-6">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-app-light-muted/40 dark:text-white/20 group-focus-within:text-app-primary transition-colors" />
                            <input
                                type="text"
                                placeholder="Talep no veya konu..."
                                className="w-full bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.05] dark:border-white/[0.05] rounded-full py-2.5 pl-10 pr-4 text-[13px] outline-none focus:border-app-primary/40 focus:bg-white dark:focus:bg-[#161922] transition-all placeholder:text-app-light-muted/40 dark:placeholder:text-white/20 text-app-surface-onLight dark:text-white shadow-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 mb-4" />

                    <p className="text-[10px] font-bold text-app-light-muted dark:text-white/20 uppercase px-3 mb-3">Özet Bilgiler</p>
                    <div className="px-2 mb-6 space-y-1">
                        {[
                            { label: 'Toplam Talep', value: stats.total, icon: MessageSquare, colorClass: 'text-app-light-muted dark:text-white/60', bgClass: 'bg-black/5 dark:bg-white/5' },
                            { label: 'Açık Talepler', value: stats.open, icon: Clock, colorClass: 'text-app-primary', bgClass: 'bg-app-primary/10' },
                            { label: 'Çözülenler', value: stats.closed, icon: CheckCircle2, colorClass: 'text-emerald-500', bgClass: 'bg-emerald-500/10' },
                        ].map((item, idx) => (
                            <div
                                key={idx}
                                className="flex items-center justify-between px-3 py-2.5 rounded-2xl hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-all"
                            >
                                <div className="flex items-center gap-3.5">
                                    <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center transition-transform", item.bgClass)}>
                                        <item.icon className={cn("w-4 h-4", item.colorClass)} />
                                    </div>
                                    <span className="text-[14px] text-app-surface-onLight/90 dark:text-white/90 font-medium">{item.label}</span>
                                </div>
                                <span className={cn("text-[15px] font-bold", item.colorClass === 'text-app-light-muted dark:text-white/60' ? 'text-app-surface-onLight dark:text-white' : item.colorClass)}>
                                    {item.value}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-auto p-3 mb-4">
                        <div className="bg-gradient-to-br from-app-primary/10 to-app-primary/5 rounded-3xl p-5 border border-app-primary/10 relative overflow-hidden group">
                            <div className="absolute -top-4 -right-4 p-4 opacity-5 group-hover:opacity-10 transition-opacity duration-500">
                                <LifeBuoy className="w-24 h-24 text-app-primary" />
                            </div>
                            <div className="relative z-10">
                                <div className="flex items-center gap-2.5 mb-3">
                                    <div className="w-6 h-6 rounded-full bg-app-primary/20 flex items-center justify-center">
                                        <Info className="w-3 h-3 text-app-primary" />
                                    </div>
                                    <span className="text-[11px] font-bold text-app-primary uppercase tracking-wider">Bilgi</span>
                                </div>
                                <p className="text-[12px] leading-relaxed text-app-surface-onLight/80 dark:text-white/70">
                                    Ekibimiz taleplerinize ortalama <span className="text-app-primary font-bold">2 saat</span> içerisinde dönüş yapmaktadır.
                                </p>
                            </div>
                        </div>
                    </div>
                </aside>,
                portalTarget
            )}
        </>
    );
};

export default SupportPage;
