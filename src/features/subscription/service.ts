import apiClient from '@/lib/api-client';
import { JavaSubscriptionPlan, ResultDto, toWebPlan, unwrap } from '@/lib/java-api';
import { SubscriptionPlan, CurrentSubscription } from './types';

/** Java: UserSubscriptionDto (dto/admin/subscription/UserSubscriptionDto.java) */
interface JavaUserSubscription {
    id: number;
    subscriptionPlan?: JavaSubscriptionPlan | null;
    startsAt?: string | null;
    expiresAt?: string | null;
    isActive?: boolean | null;
    usedTenants?: number | null;
    usedFiles?: number | null;
}

const fetchPlans = async (includeInactive = false): Promise<SubscriptionPlan[]> => {
    const response = await apiClient.get<ResultDto<JavaSubscriptionPlan[]>>('/v1/user/subscription/plans');
    return (unwrap(response.data) ?? [])
        .filter(p => includeInactive || p.isActive !== false)
        .map(toWebPlan);
};

export const subscriptionService = {
    getPlans: () => fetchPlans(),

    getCurrentSubscription: async (): Promise<CurrentSubscription | null> => {
        try {
            const response = await apiClient.get<ResultDto<JavaUserSubscription | null>>('/v1/user/subscription/current');
            const sub = unwrap(response.data);
            if (!sub || !sub.subscriptionPlan) {
                return null;
            }
            const plan = toWebPlan(sub.subscriptionPlan);
            const quota = (used: number | null | undefined, limit: number) => ({
                used: used ?? 0,
                limit,
                remaining: limit < 0 ? -1 : Math.max(limit - (used ?? 0), 0),
                unlimited: limit < 0,
            });
            return {
                id: sub.id,
                plan_id: plan.id,
                plan_name: plan.name,
                status: sub.isActive ? 'active' : 'inactive',
                expires_at: sub.expiresAt ?? undefined,
                starts_at: sub.startsAt ?? undefined,
                max_tenants: plan.max_tenants,
                max_files: plan.max_files,
                can_generate_reports: plan.can_generate_reports,
                can_export_data: plan.can_export_data,
                show_ads: plan.show_ads,
                features: {},
                quotas: {
                    tenants: quota(sub.usedTenants, plan.max_tenants),
                    files: quota(sub.usedFiles, plan.max_files),
                },
            };
        } catch (error: any) {
            // 404 or missing subscription just means no active subscription
            if (error.response?.status === 404) {
                return null;
            }
            throw error;
        }
    },

    /** The Java API has no single-plan endpoint: pick it from the plan list. */
    getPlanDetails: async (id: number | string): Promise<SubscriptionPlan | null> => {
        // The user's own plan may no longer be on sale, so look among all plans.
        const plans = await fetchPlans(true);
        return plans.find(p => String(p.id) === String(id)) ?? null;
    }
};
