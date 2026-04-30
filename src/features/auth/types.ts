export interface User {
    id: number;
    user_id?: number;
    name: string;
    surname: string;
    email: string;
    phone: string;
    token?: string;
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

export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
}
