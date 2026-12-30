export interface SubscriptionPlan {
    id: number;
    name: string;
    price: number;
    duration_formatted?: string;
    duration_unit?: string;
    duration_value?: number;
    max_tenants: number;
    max_files: number;
    /** 0 or below = unlimited. */
    max_properties: number;
    /** Flats whose dues can be tracked; 0 or below = unlimited. */
    max_dues_flats: number;
    can_generate_reports: boolean;
    can_export_data: boolean;
    can_receive_notifications: boolean;
    show_ads: boolean;
}

export interface CurrentSubscription {
    id: number;
    plan_id: number;
    plan_name: string;
    status: 'active' | 'inactive';
    expires_at?: string;
    starts_at?: string;
    max_tenants: number;
    max_files: number;
    can_generate_reports: boolean;
    can_export_data: boolean;
    show_ads: boolean;
    features?: Record<string, any>;
    quotas?: Record<string, any>;
}

// DTO from API might have different casing, but assuming it returns snake_case
// based on mobile's fromJson maps.
export interface SubscriptionResponse {
    success: boolean;
    data: SubscriptionPlan[];
}

export interface CurrentSubscriptionResponse {
    success: boolean;
    data: CurrentSubscription | null;
}
