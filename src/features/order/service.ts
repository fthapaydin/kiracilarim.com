import apiClient from '@/lib/api-client';
import { PaymentInfo, Order, OrdersResponse } from './types';

export const orderService = {
    getPaymentInfo: async (): Promise<PaymentInfo> => {
        const response = await apiClient.get('/payment-info');
        const data = response.data;
        
        if (data && data.success && data.payload?.payment_info) {
            return data.payload.payment_info;
        }
        
        throw new Error('Geçersiz ödeme bilgisi formatı');
    },
    getOrders: async (page: number = 1): Promise<OrdersResponse> => {
        const response = await apiClient.get('/orders', {
            params: { page }
        });
        const data = response.data;
        
        if (data && data.success && data.payload) {
            return data.payload;
        }
        
        throw new Error(data.message || 'Siparişler getirilemedi');
    },

    createOrder: async (planId: number, receipt: File, notes?: string): Promise<{ message: string; order: Order }> => {
        const formData = new FormData();
        formData.append('subscription_plan_id', planId.toString());
        formData.append('receipt', receipt);
        
        if (notes?.trim()) {
            formData.append('notes', notes.trim());
        }

        try {
            const response = await apiClient.post('/orders', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            const data = response.data;
            
            if (data && data.success) {
                return {
                    message: data.message || 'Siparişiniz başarıyla oluşturuldu.',
                    order: data.payload?.order || data.data || data.order
                };
            }

            throw new Error(data.message || 'Sipariş oluşturulamadı');
        } catch (error: any) {
            // If it's an axios error with a response, extract the API message
            if (error.response?.data?.message) {
                throw new Error(error.response.data.message);
            }
            throw error;
        }
    }
};
