import { useState } from 'react';
import { Loader2, ReceiptText, X } from 'lucide-react';
import { motion } from 'framer-motion';

import { cn } from '@/lib/utils';
import { Payment } from '../types';
import { ClaimReview } from './ClaimReview';
import { formatAmountInput, formatMoney, parseAmountInput, today } from '@/utils/format';

interface PaymentUpdateModalProps {
    payment: Payment;
    onClose: () => void;
    onUpdate: (isPaid: boolean, amount: number, paymentDate?: string) => void;
    onReceipt: () => void;
    onApproveClaim: () => void;
    onRejectClaim: (reason: string) => void;
    isLoading: boolean;
}

// ─── Header ───────────────────────────────────────────────────────────────────
const PanelHeader = ({ month, onClose }: { month: number; onClose: () => void }) => (
    <div className="flex items-start justify-between mb-8">
        <div>
            <p className="text-[10px] font-medium uppercase text-app-light-muted dark:text-white/30 mb-1">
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
            <X className="w-5 h-5" />
        </button>
    </div>
);

// ─── Status Toggle ─────────────────────────────────────────────────────────────
type PaymentStatus = 'paid' | 'partial' | 'unpaid';

const STATUSES: { value: PaymentStatus; label: string; active: string }[] = [
    { value: 'paid', label: 'Ödendi', active: 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' },
    { value: 'partial', label: 'Kısmi', active: 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' },
    { value: 'unpaid', label: 'Ödenmedi', active: 'bg-red-400 text-white shadow-lg shadow-red-400/20' },
];

const LABEL = 'text-[10px] font-medium uppercase text-app-light-muted dark:text-white/40 ml-1';
const FIELD = 'w-full bg-app-light-variant dark:bg-white/5 border border-app-light-border dark:border-white/5 rounded-2xl py-4 px-4 text-sm outline-none focus:border-app-primary transition-all text-app-surface-onLight dark:text-white font-medium';

// ─── Inner Panel Content (shared between desktop & mobile) ────────────────────
interface PanelContentProps extends PaymentUpdateModalProps {
    status: PaymentStatus;
    setStatus: (s: PaymentStatus) => void;
    amount: string;
    setAmount: (v: string) => void;
    date: string;
    setDate: (v: string) => void;
    reviewing: boolean;
    setReviewing: (v: boolean) => void;
}

const PanelContent = ({
    payment, onClose, onUpdate, onReceipt, isLoading, status, setStatus, amount, setAmount, date, setDate,
    reviewing, setReviewing, onApproveClaim, onRejectClaim,
}: PanelContentProps) => {
    const due = Number(payment.amount) || 0;
    const typed = parseAmountInput(amount);
    const amountError = status !== 'partial' || typed === 0 ? ''
        : typed >= due ? `Kısmi tutar ${formatMoney(due)} altında olmalı. Tamamı alındıysa "Ödendi" seçin.` : '';
    const dateError = status !== 'unpaid' && (!date || date > today()) ? 'Bugün veya daha önceki bir tarih seçin.' : '';
    const hasReceipt = !!payment.is_paid || Number(payment.paid_amount) > 0;
    // Nothing to save while an untouched installment stays unpaid.
    const ready = status === 'unpaid' ? hasReceipt : !amountError && !dateError && (status === 'paid' || typed > 0);

    const submit = () => {
        // The saved amount decides the state on the server: 0 clears the payment,
        // the exact installment amount closes it, anything between is partial.
        if (status === 'unpaid') onUpdate(false, 0);
        else onUpdate(status === 'paid', status === 'paid' ? due : typed, date);
    };

    if (reviewing) {
        return (
            <>
                <PanelHeader month={payment.month} onClose={onClose} />
                <ClaimReview
                    payment={payment}
                    isLoading={isLoading}
                    onApprove={onApproveClaim}
                    onReject={onRejectClaim}
                    onEdit={() => setReviewing(false)}
                />
            </>
        );
    }

    return (
        <>
            <PanelHeader month={payment.month} onClose={onClose} />
            <div className="space-y-5 flex-1">
                <p className="text-sm text-app-light-muted dark:text-white/50">
                    Taksit tutarı: <span className="font-medium text-app-surface-onLight dark:text-white">{formatMoney(due)}</span>
                </p>

                <div>
                    <p className={LABEL}>Ödeme Durumu</p>
                    <div role="group" aria-label="Ödeme durumu" className="mt-2 flex p-1 bg-app-light-variant dark:bg-white/5 rounded-2xl border border-app-light-border dark:border-white/5">
                        {STATUSES.map((s) => (
                            <button
                                key={s.value}
                                type="button"
                                aria-pressed={status === s.value}
                                onClick={() => setStatus(s.value)}
                                className={cn(
                                    'cursor-pointer flex-1 py-3 text-xs font-medium rounded-xl transition-all',
                                    status === s.value ? s.active : 'text-app-light-muted dark:text-white/40'
                                )}
                            >
                                {s.label}
                            </button>
                        ))}
                    </div>
                </div>

                {status === 'partial' && (
                    <label className="block">
                        <span className={LABEL}>Alınan Tutar (₺)</span>
                        <input
                            type="text"
                            inputMode="decimal"
                            placeholder="Örn. 5.000"
                            value={amount}
                            onChange={(e) => setAmount(formatAmountInput(e.target.value))}
                            className={cn(FIELD, 'mt-2', amountError && 'border-red-400 dark:border-red-400')}
                        />
                        <span className={cn('block text-xs mt-2 ml-1', amountError ? 'text-red-500' : 'text-app-light-muted dark:text-white/40')}>
                            {amountError || (typed > 0 ? `Kalan: ${formatMoney(due - typed)}` : 'Kiracıdan aldığınız toplam tutarı yazın.')}
                        </span>
                    </label>
                )}

                {status !== 'unpaid' && (
                    <label className="block">
                        <span className={LABEL}>Tahsilat Tarihi</span>
                        <input
                            type="date"
                            max={today()}
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className={cn(FIELD, 'mt-2 dark:[color-scheme:dark]')}
                        />
                        {dateError && <span className="block text-xs mt-2 ml-1 text-red-500">{dateError}</span>}
                    </label>
                )}

                {status === 'unpaid' && hasReceipt && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 ml-1">
                        Kaydederseniz bu taksitin alınan tutarı ve tarihi silinir.
                    </p>
                )}
            </div>
            <div className="mt-8 space-y-3">
                <button
                    data-sr-name="payment_save"
                    onClick={submit}
                    disabled={isLoading || !ready}
                    className="cursor-pointer w-full py-4 bg-app-primary text-white rounded-2xl text-sm font-medium hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-app-primary/20 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
                >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Kaydet'}
                </button>
                {hasReceipt && (
                    <button
                        type="button"
                        data-sr-name="payment_receipt"
                        onClick={onReceipt}
                        className="cursor-pointer w-full py-3.5 rounded-2xl text-sm font-medium border border-app-light-border dark:border-white/10 text-app-surface-onLight dark:text-white hover:bg-app-light-variant dark:hover:bg-white/5 transition-all flex items-center justify-center gap-2"
                    >
                        <ReceiptText className="w-4 h-4" /> Makbuzu Aç
                    </button>
                )}
            </div>
        </>
    );
};

// ─── Main Component ────────────────────────────────────────────────────────────
// Desktop: right-side drawer starting below the 64px header (no header overlap).
// Mobile: bottom sheet covering the full screen.
export const PaymentUpdateModal = (props: PaymentUpdateModalProps) => {
    const { payment, onClose } = props;
    const paidSoFar = Number(payment.paid_amount) || 0;
    const [status, setStatus] = useState<PaymentStatus>(payment.is_paid ? 'paid' : paidSoFar > 0 ? 'partial' : 'unpaid');
    const [amount, setAmount] = useState(
        !payment.is_paid && paidSoFar > 0 ? formatAmountInput(String(paidSoFar).replace('.', ',')) : ''
    );
    // Until money is received, payment_date is the due date, not a collection date.
    const received = !!payment.is_paid || paidSoFar > 0;
    const [date, setDate] = useState((received && payment.payment_date?.slice(0, 10)) || today());
    const [reviewing, setReviewing] = useState(payment.claim?.status === 'PENDING');
    const content = { ...props, status, setStatus, amount, setAmount, date, setDate, reviewing, setReviewing };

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

                <PanelContent {...content} />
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

                <PanelContent {...content} />
            </motion.div>
        </>
    );
};
