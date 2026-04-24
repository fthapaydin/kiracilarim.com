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
        // Handle payload or data key based on mobile app logic
        const data = response.data;
        if (data.tenants) return data.tenants;
        if (data.payload) return data.payload;
        if (data.data) return data.data;
        return data;
    }
};
