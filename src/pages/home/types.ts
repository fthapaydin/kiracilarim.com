export interface StatsResponse {
    summary: {
        total_income: number;
        average_rent: number;
        active_tenants: number;
        collection_rate: number;
        total_deposits: number;
    };
    tenant_overview: {
        active: number;
        total: number;
        archived: number;
        locked: number;
    };
    monthly_income_report: Array<{
        month: string;
        month_name: string;
        total_income: number;
        total_due: number;
        collection_rate: number;
        total_payments: number;
        paid_payments: number;
        overdue_payments: number;
    }>;
    tenant_type_analysis: Array<{
        type: string;
        type_name: string;
        count: string;
        avg_rent: number;
        total_rent_potential: string;
        percentage: number;
    }>;
    payment_status_analysis: {
        paid: { count: number; amount: number };
        pending: { count: number; amount: number };
        overdue: { count: number; amount: number };
    };
    upcoming_payments: Array<{
        id: number;
        tenant_id: number;
        tenant_name: string;
        amount: string;
        payment_date: string;
        days_until_due: number;
    }>;
    financial_metrics: {
        total_due: number;
        total_paid: number;
        outstanding_balance: number;
        monthly_potential_income: number;
    };
}
