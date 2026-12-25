/** The tenant's "Ödedim" message; the installment changes only when it is approved. */
export interface PaymentClaim {
    status: 'PENDING' | 'REJECTED';
    amount: number;
    paid_on: string;
    note: string | null;
    reject_reason: string | null;
    receipt_url: string | null;
}

export interface Payment {
    payment_id: number;
    month: number;
    amount: number | string;
    is_paid: boolean | number;
    paid_amount: number | string;
    payment_date: string | null;
    claim?: PaymentClaim | null;
    created_at?: string;
    updated_at?: string;
}

export interface TenantFile {
    file_id: number | string;
    accessible_url: string;
    file_name: string;
    file_size: number;
    file_type: string;
    created_at: string;
    /** The tenant linked to the record sees it. */
    tenant_visible: boolean;
}

export interface Tenant {
    tenant_id: number;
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
    files?: TenantFile[];
    /** The tenant sees this record in their own account. */
    account_linked?: boolean;
    /** Java API: the apartment this tenant lives in (property → apartment → tenant). */
    apartment_id?: number | null;
    /** The property that apartment belongs to; kept on archived tenants too. */
    property_id?: number | null;
    property_name?: string | null;
}

export interface TenantDetail extends Tenant {
    payments: Payment[];
}
