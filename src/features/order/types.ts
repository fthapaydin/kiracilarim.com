export interface PaymentInfo {
    recipient_name: string;
    recipient_surname: string;
    account_holder: string;
    iban: string;
    bank_name: string;
    iban_formatted: string;
}

export interface SubscriptionPlanSnapshot {
    id: number;
    name: string;
    price: string;
    duration_formatted: string;
}

export interface Order {
    id: number;
    order_number: string;
    status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
    status_label: string;
    status_color: string;
    is_paid: boolean;
    paid_at: string | null;
    has_receipt: boolean;
    receipt_url: string | null;
    notes: string | null;
    subscription_plan: SubscriptionPlanSnapshot;
    created_at: string;
    updated_at: string;
}

export interface OrdersResponse {
    orders: Order[];
    pagination: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}
