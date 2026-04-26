import { useAppDispatch } from '@/hooks';
import { addToast, removeToast } from '@/features/ui';
import { useCallback } from 'react';
import { ToastType } from './Toast';

export const useToast = () => {
    const dispatch = useAppDispatch();

    const showToast = useCallback((message: string, type: ToastType = 'error') => {
        const id = Math.random().toString(36).substring(2, 9);
        dispatch(addToast({ id, message, type }));

        // Auto remove
        setTimeout(() => {
            dispatch(removeToast(id));
        }, 5000);
    }, [dispatch]);

    return { showToast };
};
