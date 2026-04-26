export interface PaymentInfo {
    recipient_name: string;
    recipient_surname: string;
    account_holder: string;
    iban: string;
    bank_name: string;
    iban_formatted: string;
}

export interface Order {
    order_id: number;
    plan_id: number;
    plan_name: string;
    amount: number;
    status: 'pending' | 'completed' | 'failed' | 'cancelled';
    receipt_url?: string;
    notes?: string;
    created_at: string;
}
