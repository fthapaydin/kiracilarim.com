import { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { IoCloseOutline } from "react-icons/io5";

import { cn } from '@/lib/utils';
import { Payment } from '../types';
import { formatNumericInput, parseNumericInput } from '@/utils/format';

interface PaymentUpdateModalProps {
    payment: Payment;
    onClose: () => void;
    onUpdate: (isPaid: boolean, amount: number) => void;
    isLoading: boolean;
}

export const PaymentUpdateModal = ({ payment, onClose, onUpdate, isLoading }: PaymentUpdateModalProps) => {
    const [isPaid, setIsPaid] = useState(!!payment.is_paid);
    const [paidAmount, setPaidAmount] = useState(formatNumericInput(payment.paid_amount));

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-md bg-app-surface-light dark:bg-[#161922] border border-app-light-border dark:border-white/10 rounded-3xl p-8 shadow-2xl"
            >
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h3 className="text-xl font-medium text-app-surface-onLight dark:text-white">{payment.month}. Taksit Dönemi</h3>
                        <p className="text-xs text-app-light-muted dark:text-white/40 mt-1 ">Ödeme Güncelleme</p>
                    </div>
                    <button onClick={onClose} className="p-2 text-app-light-muted hover:text-app-primary transition-colors cursor-pointer">
                        <IoCloseOutline className="w-6 h-6" />
                    </button>
                </div>

                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-medium uppercase tracking-normal text-app-light-muted dark:text-white/20 ml-1">Ödeme Durumu</label>
                        <div className="mt-2 flex p-1 bg-app-light-variant dark:bg-white/5 rounded-2xl border border-app-light-border dark:border-white/5">
                            <button
                                onClick={() => { setIsPaid(true); setPaidAmount(formatNumericInput(payment.amount)); }}
                                className={cn(
                                    "cursor-pointer flex-1 py-3 text-xs font-medium rounded-xl transition-all",
                                    isPaid ? "bg-emerald-400 text-white shadow-lg shadow-emerald-400/20" : "text-app-light-muted dark:text-white/40"
                                )}
                            >Ödendi</button>
                            <button
                                onClick={() => setIsPaid(false)}
                                className={cn(
                                    "cursor-pointer flex-1 py-3 text-xs font-medium rounded-xl transition-all",
                                    !isPaid ? "bg-red-400 text-white shadow-lg shadow-red-400/20" : "text-app-light-muted dark:text-white/40"
                                )}
                            >Ödenmedi</button>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase tracking-normal ml-1">Tahsil Edilen Tutar</label>
                        <div className="mt-2 relative group">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-app-light-muted dark:text-white/20 font-medium">₺</span>
                            <input
                                type="text"
                                value={paidAmount}
                                onChange={(e) => setPaidAmount(formatNumericInput(e.target.value))}
                                className="w-full bg-app-light-variant dark:bg-white/5 border border-app-light-border dark:border-white/5 rounded-2xl py-4 pl-10 pr-4 text-sm outline-none focus:border-app-primary transition-all text-app-surface-onLight dark:text-white font-medium"
                            />
                        </div>
                    </div>

                    <button
                        onClick={() => onUpdate(isPaid, Number(parseNumericInput(paidAmount)))}
                        disabled={isLoading}
                        className="cursor-pointer w-full py-4 bg-app-primary text-white rounded-2xl text-sm font-medium hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-app-primary/20 flex items-center justify-center gap-2"
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Güncelle'}
                    </button>
                </div>
            </motion.div>
        </div>
    );
};
