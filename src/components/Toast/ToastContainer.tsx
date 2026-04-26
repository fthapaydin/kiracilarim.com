import React from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { removeToast } from '@/features/ui';
import { Toast } from './Toast';
import { AnimatePresence } from 'framer-motion';

export const ToastContainer: React.FC = () => {
    const toasts = useAppSelector(state => state.ui.toasts);
    const dispatch = useAppDispatch();

    return (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[300] flex flex-col gap-2 pointer-events-none w-full max-w-md px-4">
            <AnimatePresence>
                {toasts?.map(toast => (
                    <Toast
                        key={toast.id}
                        message={toast.message}
                        type={toast.type}
                        onClose={() => dispatch(removeToast(toast.id))}
                    />
                ))}
            </AnimatePresence>
        </div>
    );
};
