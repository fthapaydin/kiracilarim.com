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

    createTenant: async (data: object) => {
        const response = await apiClient.post('/tenant', data);
        return response.data;
    },

    updatePaymentStatus: async (id: number | string, isPaid: boolean, paidAmount?: number, paymentDate?: string) => {
        const response = await apiClient.put(`/payment/${id}`, {
            is_paid: isPaid,
            paid_amount: paidAmount,
            payment_date: paymentDate
        });
        return response.data;
    },

    uploadFile: async (tenantId: number | string, file: File) => {
        const formData = new FormData();
        formData.append('tenant_id', tenantId.toString());
        formData.append('files[]', file);

        const response = await apiClient.post('/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    deleteFile: async (fileId: number | string) => {
        const response = await apiClient.delete(`/upload/${fileId}`);
        return response.data;
    },

    updateTenant: async (id: number | string, data: object) => {
        const response = await apiClient.put(`/tenant/${id}`, data);
        return response.data;
    },

    deleteTenant: async (id: number | string) => {
        const response = await apiClient.delete(`/tenant/${id}`);
        return response.data;
    },

    bulkUpdatePayments: async (ids: number[], isPaid: boolean, paidAmount?: number) => {
        const response = await apiClient.post('/payment/bulk-update', {
            ids,
            is_paid: isPaid,
            paid_amount: paidAmount
        });
        return response.data;
    },

    manageTenantLock: async (selected_tenant_ids: number[]) => {
        const response = await apiClient.post('/tenant/manage-lock', {
            selected_tenant_ids
        });
        return response.data;
    }
};
