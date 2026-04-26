import React from 'react';
import { motion } from 'framer-motion';
import { X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ToastType = 'success' | 'error';

interface ToastProps {
    message: string;
    type: ToastType;
    onClose: () => void;
}

export function Toast({ message, type, onClose }: ToastProps) {
    const isError = type === 'error';
    const Icon = isError ? AlertCircle : CheckCircle2;

    return (
        <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
            className={cn(
                "pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border min-w-[300px] max-w-md",
                isError 
                    ? "bg-red-500/10 border-red-500/20 text-red-500 dark:bg-red-500/20 dark:border-red-500/30" 
                    : "bg-emerald-500/10 border-emerald-500/20 text-emerald-500 dark:bg-emerald-500/20 dark:border-emerald-500/30"
            )}
        >
            <Icon className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium flex-1">{message}</p>
            <button
                onClick={onClose}
                className={cn(
                    "p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors",
                    isError ? "text-red-500" : "text-emerald-500"
                )}
            >
                <X className="w-4 h-4" />
            </button>
        </motion.div>
    );
}
