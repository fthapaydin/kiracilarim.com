import apiClient from '@/lib/api-client';
import { SubscriptionPlan, CurrentSubscription } from './types';

export const subscriptionService = {
    getPlans: async (): Promise<SubscriptionPlan[]> => {
        const response = await apiClient.get('/subscription/plans');
        
        // Handle { plans: [...] } based on provided API response
        if (response.data?.plans && Array.isArray(response.data.plans)) {
            return response.data.plans;
        }
        // Fallbacks for other possible wrappers
        if (response.data && Array.isArray(response.data.data)) {
            return response.data.data;
        }
        if (Array.isArray(response.data)) {
            return response.data;
        }
        return [];
    },

    getCurrentSubscription: async (): Promise<CurrentSubscription | null> => {
        try {
            const response = await apiClient.get('/subscription/current');
            const data = response.data?.data || response.data;
            
            // Handle new API structure "subscription_details" similar to mobile app
            if (data?.subscription_details) {
                const details = data.subscription_details;
                // Merge plan info if needed, assuming the backend returns it in a usable format
                return {
                    id: details.id || 0,
                    plan_id: details.plan?.id || data.current_plan?.id || 0,
                    plan_name: details.plan?.name || data.current_plan?.name || '',
                    status: details.is_active ? 'active' : 'inactive',
                    expires_at: details.expires_at,
                    starts_at: details.starts_at,
                    max_tenants: data.current_plan?.max_tenants ?? data.quotas?.tenants?.limit ?? 0,
                    max_files: data.current_plan?.max_files ?? data.quotas?.files?.limit ?? 0,
                    can_generate_reports: data.features?.can_generate_reports ?? data.current_plan?.can_generate_reports ?? false,
                    can_export_data: data.features?.can_export_data ?? data.current_plan?.can_export_data ?? false,
                    show_ads: data.features?.show_ads ?? data.current_plan?.show_ads ?? true,
                    features: data.current_plan?.features || {},
                    quotas: data.quotas || {}
                } as CurrentSubscription;
            }

            // Fallback for older or simpler structure
            if (data?.id || data?.plan_id) {
                 return data as CurrentSubscription;
            }

            return null;
        } catch (error: any) {
            // 404 or missing subscription might just mean no active subscription
            if (error.response?.status === 404) {
                return null;
            }
            throw error;
        }
    },

    getPlanDetails: async (id: number | string): Promise<SubscriptionPlan | null> => {
        const response = await apiClient.get(`/subscription/plans/${id}`);
        const data = response.data;
        return data.plan || data.payload || data.data || data;
    }
};
