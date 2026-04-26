import { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { IoCloseOutline } from 'react-icons/io5';

import { cn } from '@/lib/utils';
import { Payment } from '../types';
import { formatNumericInput, parseNumericInput } from '@/utils/format';

interface PaymentUpdateModalProps {
    payment: Payment;
    onClose: () => void;
    onUpdate: (isPaid: boolean, amount: number) => void;
    isLoading: boolean;
}

// ─── Header ───────────────────────────────────────────────────────────────────
const PanelHeader = ({ month, onClose }: { month: number; onClose: () => void }) => (
    <div className="flex items-start justify-between mb-8">
        <div>
            <p className="text-[10px] font-medium uppercase tracking-widest text-app-light-muted dark:text-white/30 mb-1">
                Ödeme Güncelleme
            </p>
            <h3 className="text-xl font-medium text-app-surface-onLight dark:text-white">
                {month}. Taksit Dönemi
            </h3>
        </div>
        <button
            onClick={onClose}
            className="p-2 mt-1 rounded-xl text-app-light-muted hover:text-app-primary hover:bg-app-light-variant dark:hover:bg-white/5 transition-all cursor-pointer"
        >
            <IoCloseOutline className="w-5 h-5" />
        </button>
    </div>
);

// ─── Status Toggle ─────────────────────────────────────────────────────────────
interface StatusToggleProps {
    isPaid: boolean;
    onSetPaid: () => void;
    onSetUnpaid: () => void;
}

const StatusToggle = ({ isPaid, onSetPaid, onSetUnpaid }: StatusToggleProps) => (
    <div className="space-y-2">
        <label className="text-[10px] font-medium uppercase tracking-widest text-app-light-muted dark:text-white/20 ml-1">
            Ödeme Durumu
        </label>
        <div className="mt-2 flex p-1 bg-app-light-variant dark:bg-white/5 rounded-2xl border border-app-light-border dark:border-white/5">
            <button
                onClick={onSetPaid}
                className={cn(
                    'cursor-pointer flex-1 py-3 text-xs font-medium rounded-xl transition-all',
                    isPaid
                        ? 'bg-emerald-400 text-white shadow-lg shadow-emerald-400/20'
                        : 'text-app-light-muted dark:text-white/40'
                )}
            >
                Ödendi
            </button>
            <button
                onClick={onSetUnpaid}
                className={cn(
                    'cursor-pointer flex-1 py-3 text-xs font-medium rounded-xl transition-all',
                    !isPaid
                        ? 'bg-red-400 text-white shadow-lg shadow-red-400/20'
                        : 'text-app-light-muted dark:text-white/40'
                )}
            >
                Ödenmedi
            </button>
        </div>
    </div>
);

// ─── Amount Input ──────────────────────────────────────────────────────────────
interface AmountInputProps {
    value: string;
    onChange: (v: string) => void;
}

const AmountInput = ({ value, onChange }: AmountInputProps) => (
    <div className="space-y-2">
        <label className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase tracking-widest ml-1">
            Tahsil Edilen Tutar
        </label>
        <div className="mt-2 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-app-light-muted dark:text-white/20 font-medium">
                ₺
            </span>
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(formatNumericInput(e.target.value))}
                className="w-full bg-app-light-variant dark:bg-white/5 border border-app-light-border dark:border-white/5 rounded-2xl py-4 pl-10 pr-4 text-sm outline-none focus:border-app-primary transition-all text-app-surface-onLight dark:text-white font-medium"
            />
        </div>
    </div>
);

// ─── Inner Panel Content (shared between desktop & mobile) ────────────────────
interface PanelContentProps {
    isPaid: boolean;
    paidAmount: string;
    month: number;
    onClose: () => void;
    onSetPaid: () => void;
    onSetUnpaid: () => void;
    onAmountChange: (v: string) => void;
    onSubmit: () => void;
    isLoading: boolean;
}

const PanelContent = ({
    isPaid, paidAmount, month, onClose,
    onSetPaid, onSetUnpaid, onAmountChange, onSubmit, isLoading,
}: PanelContentProps) => (
    <>
        <PanelHeader month={month} onClose={onClose} />
        <div className="space-y-5 flex-1">
            <StatusToggle isPaid={isPaid} onSetPaid={onSetPaid} onSetUnpaid={onSetUnpaid} />
            <AmountInput value={paidAmount} onChange={onAmountChange} />
        </div>
        <button
            onClick={onSubmit}
            disabled={isLoading}
            className="cursor-pointer mt-8 w-full py-4 bg-app-primary text-white rounded-2xl text-sm font-medium hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-app-primary/20 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
        >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Güncelle'}
        </button>
    </>
);

// ─── Main Component ────────────────────────────────────────────────────────────
// Desktop: right-side drawer starting below the 64px header (no header overlap).
// Mobile: bottom sheet covering the full screen.
export const PaymentUpdateModal = ({ payment, onClose, onUpdate, isLoading }: PaymentUpdateModalProps) => {
    const [isPaid, setIsPaid] = useState(!!payment.is_paid);
    const [paidAmount, setPaidAmount] = useState(formatNumericInput(payment.paid_amount));

    const handleSetPaid = () => {
        setIsPaid(true);
        setPaidAmount(formatNumericInput(payment.amount));
    };

    const handleSubmit = () => onUpdate(isPaid, Number(parseNumericInput(paidAmount)));

    return (
        <>
            {/* ── Shared backdrop — starts below the 64px header on desktop ── */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={onClose}
                // On desktop: top-[64px] so it doesn't cover the header.
                // On mobile: inset-0 (full screen) for the bottom sheet.
                className="fixed inset-0 md:top-[64px] z-40 bg-black/40 backdrop-blur-sm m-0"
            />

            {/* ── Desktop: Right Drawer (below header) ── */}
            <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className={cn(
                    'hidden md:flex flex-col m-0',
                    // Starts at 64px (header height), ends at bottom
                    'fixed top-[64px] right-0 bottom-0 z-50',
                    'w-[350px]',
                    'bg-white dark:bg-[#0F1117]',
                    'border-l border-black/[0.08] dark:border-white/[0.08]',
                    'shadow-2xl p-6 overflow-y-auto'
                )}
            >
                {/* Top accent */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-app-primary/0 via-app-primary/60 to-app-primary/0" />

                <PanelContent
                    isPaid={isPaid}
                    paidAmount={paidAmount}
                    month={payment.month}
                    onClose={onClose}
                    onSetPaid={handleSetPaid}
                    onSetUnpaid={() => setIsPaid(false)}
                    onAmountChange={setPaidAmount}
                    onSubmit={handleSubmit}
                    isLoading={isLoading}
                />
            </motion.div>

            {/* ── Mobile: Bottom Sheet ── */}
            <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className={cn(
                    'flex md:hidden flex-col',
                    'fixed bottom-0 left-0 right-0 z-50',
                    'max-h-[90vh] overflow-y-auto',
                    'bg-app-surface-light dark:bg-[#161922]',
                    'border-t border-app-light-border dark:border-white/10',
                    'rounded-t-3xl shadow-2xl p-6 pb-10'
                )}
            >
                {/* Drag handle */}
                <div className="w-10 h-1 bg-app-light-border dark:bg-white/10 rounded-full mx-auto mb-6" />

                <PanelContent
                    isPaid={isPaid}
                    paidAmount={paidAmount}
                    month={payment.month}
                    onClose={onClose}
                    onSetPaid={handleSetPaid}
                    onSetUnpaid={() => setIsPaid(false)}
                    onAmountChange={setPaidAmount}
                    onSubmit={handleSubmit}
                    isLoading={isLoading}
                />
            </motion.div>
        </>
    );
};
