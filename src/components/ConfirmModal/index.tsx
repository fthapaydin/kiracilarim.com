import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    isDanger?: boolean;
    isLoading?: boolean;
}

export function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Tamam',
    cancelText = 'İptal',
    isDanger = false,
    isLoading = false
}: ConfirmModalProps) {
    // Prevent body scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={!isLoading ? onClose : undefined}
                        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm m-0"
                    />

                    {/* Modal */}
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
                            className="w-full max-w-md bg-white dark:bg-[#161922] border border-app-light-border dark:border-white/10 rounded-2xl shadow-xl pointer-events-auto overflow-hidden"
                        >
                            <div className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-bold text-app-surface-onLight dark:text-white tracking-tight">
                                        {title}
                                    </h3>
                                    <button
                                        onClick={!isLoading ? onClose : undefined}
                                        disabled={isLoading}
                                        className="cursor-pointer w-8 h-8 rounded-full flex items-center justify-center text-app-light-muted dark:text-white/40 hover:bg-app-light-variant dark:hover:bg-white/5 transition-colors disabled:opacity-50"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                                <p className="text-app-light-muted dark:text-white/60 text-sm leading-relaxed mb-8">
                                    {message}
                                </p>
                                <div className="flex items-center justify-end gap-3">
                                    <button
                                        onClick={onClose}
                                        disabled={isLoading}
                                        className="cursor-pointer px-5 py-2.5 rounded-xl text-sm font-medium text-app-surface-onLight dark:text-white bg-app-light-variant dark:bg-[#1a1d27] border border-app-light-border dark:border-white/5 hover:bg-app-light-elevated dark:hover:bg-white/5 transition-colors disabled:opacity-50"
                                    >
                                        {cancelText}
                                    </button>
                                    <button
                                        onClick={onConfirm}
                                        disabled={isLoading}
                                        className={cn(
                                            "cursor-pointer px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-colors flex items-center gap-2",
                                            isDanger
                                                ? "bg-red-500 hover:bg-red-600 disabled:bg-red-500/50"
                                                : "bg-app-primary hover:bg-app-primary-hover disabled:bg-app-primary/50",
                                            isLoading && "opacity-80 cursor-wait"
                                        )}
                                    >
                                        {isLoading && (
                                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                        )}
                                        {confirmText}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}
