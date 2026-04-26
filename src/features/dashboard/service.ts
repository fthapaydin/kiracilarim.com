import apiClient from "../../lib/api-client";

export const dashboardService = {
    getStats: async () => {
        const response = await apiClient.get('/user/stats', {
            params: { version: 'v2' }
        });
        return response.data;
    },

    getTenants: async () => {
        const response = await apiClient.get('/tenant/all');
        const data = response.data;
        if (data.tenants) return data.tenants;
        if (data.payload) return data.payload;
        if (data.data) return data.data;
        return data;
    },

    getTenantDetails: async (id: number | string) => {
        const response = await apiClient.get(`/tenant/${id}`);
        const data = response.data;
        return data.payload || data.data || data;
    },

    updatePaymentStatus: async (id: number | string, isPaid: boolean, paidAmount?: number, paymentDate?: string) => {
        const response = await apiClient.put(`/payment/${id}`, {
            is_paid: isPaid,
            paid_amount: paidAmount,
            payment_date: paymentDate
        });
        return response.data;
    }
};
