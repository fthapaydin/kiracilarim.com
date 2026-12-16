export interface User {
    id: number;
    user_id?: number;
    name: string;
    surname: string;
    email: string;
    phone: string;
    token?: string;
    /** Java API: active module (LANDLORD, TENANT, DUES). */
    user_type?: string;
    /** Java API: enabled modules; the dues pages need DUES. */
    modules?: string[];
    /** False for a Google account without a password: setting one needs no current password. */
    has_password?: boolean;
    subscription_plan?: {
        id: number;
        name: string;
        slug: string;
    } | null;
    quotas?: {
        tenants: { used: number; remaining: number; unlimited: boolean };
        files: { used: number; remaining: number; unlimited: boolean };
    };
    features?: {
        can_generate_reports: boolean;
        can_receive_notifications: boolean;
        show_ads: boolean;
        can_export_data: boolean;
        can_backup_data: boolean;
    };
}

export interface AppConfig {
    subscription: {
        has_active_subscription: boolean;
        active_subscription: {
            id: number;
            name: string;
            starts_at: string;
            expires_at: string;
            is_active: boolean;
        } | null;
        is_on_free_plan: boolean;
        action_need: boolean;
    };
    unread_notifications_count: number;
}

export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
    config: AppConfig | null;
}
