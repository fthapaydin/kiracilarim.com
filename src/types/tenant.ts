export interface Payment {
    id: number;
    tenant_id: number;
    month: number;
    month_name: string;
    amount: number | string;
    is_paid: boolean | number;
    paid_amount: number | string;
    payment_date: string | null;
    created_at?: string;
    updated_at?: string;
}

export interface Tenant {
    id: number;
    type: number;
    tenant_name: string;
    tenant_surname: string;
    tenant_address: string | null;
    tenant_phone: string | null;
    tenant_email?: string | null;
    rent_amount: number | string;
    deposit_amount: number | string;
    start_date: string;
    contract_duration: number;
    description?: string | null;
    is_archived: boolean | number;
    locked: boolean | number;
    created_at?: string;
    updated_at?: string;
    payments?: Payment[];
    files?: unknown[];
}

export interface TenantDetail extends Tenant {
    payments: Payment[];
}
