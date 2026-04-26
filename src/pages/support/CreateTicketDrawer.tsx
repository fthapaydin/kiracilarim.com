import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supportService } from '@/features/support/service';
import {
    X,
    Send,
    AlertCircle,
    Loader2,
    LifeBuoy
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { TicketPriority } from '@/features/support/types';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';

const CATEGORIES = [
    { id: 'technical', label: 'Teknik Destek' },
    { id: 'billing', label: 'Fatura & Ödeme' },
    { id: 'general', label: 'Genel Soru' },
    { id: 'feature_request', label: 'Özellik İsteği' }
];

const PRIORITIES: { value: TicketPriority, label: string }[] = [
    { value: 'low', label: 'Düşük' },
    { value: 'normal', label: 'Normal' },
    { value: 'high', label: 'Yüksek' }
];

interface CreateTicketDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: (ticketId: number) => void;
}

const CreateTicketDrawer: React.FC<CreateTicketDrawerProps> = ({ isOpen, onClose, onSuccess }) => {
    const queryClient = useQueryClient();
    const [subject, setSubject] = useState('');
    const [category, setCategory] = useState(CATEGORIES[0].id);
    const [priority, setPriority] = useState<TicketPriority>('normal');
    const [message, setMessage] = useState('');
    const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);

    const mutation = useMutation({
        mutationFn: () => supportService.createTicket({
            subject,
            category,
            message,
            priority
        }),
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: ['tickets'] });
            resetForm();
            onClose();
            if (onSuccess) onSuccess(response.data.id);
        }
    });

    const resetForm = () => {
        setSubject('');
        setCategory(CATEGORIES[0].id);
        setPriority('normal');
        setMessage('');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!subject || !message || mutation.isPending) return;
        mutation.mutate();
    };

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/40 dark:bg-black/80 backdrop-blur-[4px] z-[998]"
                    />

                    {/* Drawer Content */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white dark:bg-[#11141D] border-l border-black/[0.08] dark:border-white/[0.08] z-[999] shadow-[0_0_50px_rgba(0,0,0,0.3)] flex flex-col"
                    >
                        {/* Header */}
                        <div className="px-6 py-5 border-b border-black/[0.05] dark:border-white/[0.05] flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-app-primary/10 text-app-primary flex items-center justify-center">
                                    <LifeBuoy className="w-4 h-4" />
                                </div>
                                <h2 className="text-base font-bold text-app-surface-onLight dark:text-white tracking-tight">
                                    Yeni Destek Talebi
                                </h2>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                            >
                                <X className="w-5 h-5 text-app-light-muted dark:text-white/40" />
                            </button>
                        </div>

                        {/* Form Body */}
                        <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
                            <form id="create-ticket-form" onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[12px] font-bold text-app-light-muted dark:text-white/20 uppercase tracking-widest ml-1">
                                        Konu
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Kısa bir özet yazın"
                                        className="w-full bg-black/[0.03] dark:bg-white/[0.03] border border-black/[0.05] dark:border-white/[0.05] rounded-2xl py-3.5 px-5 text-sm outline-none focus:border-app-primary/50 transition-colors"
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                    />
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[11px] font-bold text-app-light-muted dark:text-white/20 uppercase ml-1">
                                        Kategori
                                    </label>
                                    <div className="relative">
                                        <button
                                            type="button"
                                            onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                                            className="w-full bg-black/[0.03] dark:bg-white/[0.03] border border-black/[0.05] dark:border-white/[0.05] rounded-2xl py-3.5 px-5 text-sm flex items-center justify-between group focus:border-app-primary/50 transition-all"
                                        >
                                            <span className={cn(
                                                "font-medium",
                                                category ? "text-app-surface-onLight dark:text-white/80" : "text-app-light-muted/40"
                                            )}>
                                                {CATEGORIES.find(c => c.id === category)?.label || 'Kategori Seçin'}
                                            </span>
                                            <ChevronDown className={cn(
                                                "w-4 h-4 text-app-light-muted/40 transition-transform duration-300",
                                                isCategoryDropdownOpen && "rotate-180 text-app-primary"
                                            )} />
                                        </button>

                                        <AnimatePresence>
                                            {isCategoryDropdownOpen && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                                                    className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#1A1D27] border border-black/[0.08] dark:border-white/[0.08] rounded-2xl shadow-2xl z-[80] overflow-hidden p-1.5"
                                                >
                                                    {CATEGORIES.map(cat => (
                                                        <button
                                                            key={cat.id}
                                                            type="button"
                                                            onClick={() => {
                                                                setCategory(cat.id);
                                                                setIsCategoryDropdownOpen(false);
                                                            }}
                                                            className={cn(
                                                                "w-full text-left px-4 py-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-between group",
                                                                category === cat.id
                                                                    ? "bg-app-primary text-white"
                                                                    : "hover:bg-black/5 dark:hover:bg-white/5 text-app-surface-onLight dark:text-white/60"
                                                            )}
                                                        >
                                                            {cat.label}
                                                            {category === cat.id && (
                                                                <div className="w-1.5 h-1.5 bg-white rounded-full" />
                                                            )}
                                                        </button>
                                                    ))}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[11px] font-bold text-app-light-muted dark:text-white/20 uppercase tracking-[0.15em] ml-1">
                                        Öncelik Seviyesi
                                    </label>
                                    <div className="flex gap-2 bg-black/[0.03] dark:bg-white/[0.02] p-1.5 rounded-[20px] border border-black/[0.05] dark:border-white/[0.05]">
                                        {PRIORITIES.map(p => {
                                            const isActive = priority === p.value;
                                            return (
                                                <button
                                                    key={p.value}
                                                    type="button"
                                                    onClick={() => setPriority(p.value)}
                                                    className={cn(
                                                        "flex-1 py-3 rounded-2xl text-[11px] font-bold uppercase tracking-wider transition-all duration-300 relative z-10",
                                                        isActive
                                                            ? "text-app-primary"
                                                            : "text-app-light-muted dark:text-white/30 hover:text-app-surface-onLight dark:hover:text-white/60"
                                                    )}
                                                >
                                                    {isActive && (
                                                        <motion.div
                                                            layoutId="priority-bg"
                                                            className="absolute inset-0 bg-white dark:bg-white/[0.05] rounded-xl shadow-sm -z-10"
                                                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                                        />
                                                    )}
                                                    {p.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[11px] font-bold text-app-light-muted dark:text-white/20 uppercase tracking-[0.15em] ml-1">
                                        Mesajınız
                                    </label>
                                    <div className="relative group">
                                        <textarea
                                            required
                                            placeholder="Lütfen sorununuzu veya önerinizi detaylıca buraya yazın..."
                                            className="w-full bg-black/[0.03] dark:bg-white/[0.03] border border-black/[0.05] dark:border-white/[0.05] rounded-[24px] py-5 px-6 text-[15px] outline-none focus:border-app-primary/50 transition-all min-h-[200px] resize-none leading-relaxed"
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                        />
                                        <div className="absolute bottom-4 right-5 text-[10px] font-mono text-app-light-muted/40">
                                            {message.length} karakter
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>

                        {/* Footer */}
                        <div className="p-6 border-t border-black/[0.05] dark:border-white/[0.05] space-y-4">
                            {mutation.isError && (
                                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-2.5">
                                    <AlertCircle className="w-4 h-4 text-red-500 mt-0.5" />
                                    <p className="text-[11px] text-red-600 dark:text-red-400 font-medium">
                                        Talep oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.
                                    </p>
                                </div>
                            )}
                            <button
                                form="create-ticket-form"
                                type="submit"
                                disabled={!subject || !message || mutation.isPending}
                                className={cn(
                                    "w-full py-4 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 active:scale-[0.98]",
                                    (!subject || !message || mutation.isPending)
                                        ? "bg-black/5 dark:bg-white/5 text-app-light-muted cursor-not-allowed"
                                        : "bg-app-primary text-white shadow-lg shadow-app-primary/20 hover:bg-app-primary/90"
                                )}
                            >
                                {mutation.isPending ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        <Send className="w-4 h-4" />
                                        Talebi Gönder
                                    </>
                                )}
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>,
        document.body
    );
};

export default CreateTicketDrawer;
