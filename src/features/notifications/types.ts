export interface NotificationTenant {
    id: number;
    name: string;
    surname: string;
    full_name: string;
}

export interface Notification {
    id: number;
    type: string;
    category: 'payment' | 'support' | 'system' | string;
    title: string;
    message: string;
    sent_at: string;
    deep_link?: string;
    tenant?: NotificationTenant;
    created_at: string;
    is_read: boolean;
}

export interface NotificationsResponse {
    payload: Notification[];
    status: string;
}
