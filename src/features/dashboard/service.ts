import apiClient from "../../lib/api-client";
import {
    JavaApartment,
    JavaPage,
    JavaTenant,
    ResultDto,
    pageInfo,
    toWebTenant,
    unwrap,
} from "../../lib/java-api";
import { today } from "../../utils/format";
import type { StatsResponse } from "../../pages/home/types";
import type { Tenant, TenantDetail } from "../../types/tenant";

/**
 * Body the tenant form sends (old API field names). In the Java API a tenant
 * lives in an apartment, so the form sends either `apartment_id` (an existing
 * apartment) or `address` (a new address: we create a property and an apartment
 * for it first).
 */
export interface TenantFormPayload {
    type?: number;
    name?: string;
    surname?: string;
    phone?: string | null;
    address?: string | null;
    apartment_id?: number | null;
    rent_amount?: number;
    /** First month a changed rent applies to, YYYY-MM-01. */
    rent_effective_from?: string;
    deposit_amount?: number;
    contract_duration?: number;
    start_date?: string;
    description?: string | null;
    is_archived?: boolean | number;
}

/** Java: UserReportResponseDto (dto/report/response/UserReportResponseDto.java) */
interface JavaReport {
    summary?: {
        totalIncome?: number; averageRent?: number; activeTenants?: number;
        collectionRate?: number; totalDeposits?: number;
    };
    tenantOverview?: { active?: number; total?: number; archived?: number; locked?: number };
    monthlyIncome?: Array<{
        month: string; monthName: string; totalIncome: number; totalDue: number;
        collectionRate: number; totalPayments: number; paidPayments: number; overduePayments: number;
    }>;
    tenantTypeAnalysis?: Array<{
        type: string; typeName: string; count: number; avgRent: number;
        totalRentPotential: number; percentage: number;
    }>;
    paymentStatusOverview?: Record<'paid' | 'pending' | 'overdue', { count?: number; amount?: number } | undefined>;
    upcomingPayments?: Array<{
        id: number; tenantId?: number | null; tenantName: string; amount: number;
        paymentDate: string; daysUntilDue: number;
    }>;
    financialMetrics?: {
        totalDue?: number; totalPaid?: number; outstandingBalance?: number; monthlyPotentialIncome?: number;
    };
}

const n = (v: number | null | undefined) => Number(v ?? 0);

const statusDetail = (d?: { count?: number; amount?: number }) => ({ count: n(d?.count), amount: n(d?.amount) });

/** Creates a property + apartment for a free-text address; returns the apartment id. */
async function createApartmentForAddress(address: string): Promise<number> {
    const name = address.length > 60 ? `${address.slice(0, 57)}...` : address;
    const property = unwrap((await apiClient.post<ResultDto<{ id: number }>>('/v1/property', { name, address })).data);
    const apartment = unwrap((await apiClient.post<ResultDto<{ id: number }>>('/v1/apartment', {
        propertyId: property.id,
        doorNumber: '1',
        floor: '-',
        roomCount: '-',
    })).data);
    return apartment.id;
}

/** Maps the form body to Create/UpdateTenantRequest, resolving the apartment. */
async function toTenantRequest(data: TenantFormPayload, requireApartment: boolean) {
    let apartmentId = data.apartment_id ?? undefined;
    if (!apartmentId && data.address && data.address.trim()) {
        apartmentId = await createApartmentForAddress(data.address.trim());
    }
    if (requireApartment && !apartmentId) {
        throw new Error('Lütfen bir daire seçin ya da yeni bir adres girin.');
    }
    const body: Record<string, unknown> = {
        name: data.name,
        surname: data.surname,
        phone: data.phone ?? undefined,
        contractDuration: data.contract_duration,
        rentAmount: data.rent_amount,
        rentEffectiveFrom: data.rent_effective_from,
        depositAmount: data.deposit_amount,
        startDate: data.start_date,
        description: data.description ?? undefined,
        type: data.type,
        apartmentId,
        isArchived: data.is_archived === undefined ? undefined : !!data.is_archived,
    };
    // Only send what was given (UpdateTenantRequest is a partial update).
    Object.keys(body).forEach(k => body[k] === undefined && delete body[k]);
    return body;
}

async function fetchTenantsByArchiveState(isArchived: boolean): Promise<JavaTenant[]> {
    const size = 200;
    const items: JavaTenant[] = [];
    for (let page = 0; page < 50; page++) {
        const res = unwrap((await apiClient.get<ResultDto<JavaPage<JavaTenant>>>('/v1/tenant', {
            params: { page, size, isArchived, sort: 'id,desc' },
        })).data);
        const batch = res?.content ?? [];
        for (const t of batch) {
            items.push({ ...t, isArchived: t.isArchived ?? isArchived });
        }
        const info = res ? pageInfo(res) : { number: page, totalPages: 1 };
        if (batch.length < size || info.number + 1 >= info.totalPages) {
            break;
        }
    }
    return items;
}

export const dashboardService = {
    getStats: async (): Promise<StatsResponse> => {
        const r = unwrap((await apiClient.get<ResultDto<JavaReport>>('/v1/user/stats')).data) || {};
        return {
            summary: {
                total_income: n(r.summary?.totalIncome),
                average_rent: n(r.summary?.averageRent),
                active_tenants: n(r.summary?.activeTenants),
                collection_rate: n(r.summary?.collectionRate),
                total_deposits: n(r.summary?.totalDeposits),
            },
            tenant_overview: {
                active: n(r.tenantOverview?.active),
                total: n(r.tenantOverview?.total),
                archived: n(r.tenantOverview?.archived),
                locked: n(r.tenantOverview?.locked),
            },
            monthly_income_report: (r.monthlyIncome ?? []).map(m => ({
                month: m.month,
                month_name: m.monthName,
                total_income: n(m.totalIncome),
                total_due: n(m.totalDue),
                collection_rate: n(m.collectionRate),
                total_payments: n(m.totalPayments),
                paid_payments: n(m.paidPayments),
                overdue_payments: n(m.overduePayments),
            })),
            tenant_type_analysis: (r.tenantTypeAnalysis ?? []).map(t => ({
                type: t.type,
                type_name: t.typeName,
                count: String(t.count ?? 0),
                avg_rent: n(t.avgRent),
                total_rent_potential: String(t.totalRentPotential ?? 0),
                percentage: n(t.percentage),
            })),
            payment_status_analysis: {
                paid: statusDetail(r.paymentStatusOverview?.paid),
                pending: statusDetail(r.paymentStatusOverview?.pending),
                overdue: statusDetail(r.paymentStatusOverview?.overdue),
            },
            upcoming_payments: (r.upcomingPayments ?? []).map(p => ({
                id: p.id,
                tenant_id: p.tenantId ?? 0,
                tenant_name: p.tenantName,
                amount: String(p.amount ?? 0),
                payment_date: p.paymentDate,
                days_until_due: n(p.daysUntilDue),
            })),
            financial_metrics: {
                total_due: n(r.financialMetrics?.totalDue),
                total_paid: n(r.financialMetrics?.totalPaid),
                outstanding_balance: n(r.financialMetrics?.outstandingBalance),
                monthly_potential_income: n(r.financialMetrics?.monthlyPotentialIncome),
            },
        };
    },

    /** All tenants of the user, both active and archived across all pages. */
    getTenants: async (): Promise<Tenant[]> => {
        // Java API defaults omitted `isArchived` to active-only, so query both explicitly.
        const [active, archived] = await Promise.all([
            fetchTenantsByArchiveState(false),
            fetchTenantsByArchiveState(true),
        ]);
        const byId = new Map<number, JavaTenant>();
        for (const t of active) byId.set(t.id, t);
        for (const t of archived) byId.set(t.id, { ...t, isArchived: true });
        return [...byId.values()].map(toWebTenant);
    },

    getTenantDetails: async (id: number | string): Promise<TenantDetail> => {
        const tenant = unwrap((await apiClient.get<ResultDto<JavaTenant>>(`/v1/tenant/${id}`)).data);
        return toWebTenant(tenant);
    },

    /** Apartments a tenant can move into (empty ones, plus the tenant's own). */
    getAvailableApartments: async (tenantId?: number | string): Promise<JavaApartment[]> => {
        const list = unwrap((await apiClient.get<ResultDto<JavaApartment[]>>('/v1/apartment/available', {
            params: tenantId ? { tenantId } : undefined,
        })).data);
        return list ?? [];
    },

    createTenant: async (data: TenantFormPayload) => {
        const body = await toTenantRequest(data, true);
        const response = await apiClient.post<ResultDto<JavaTenant>>('/v1/tenant', body);
        return toWebTenant(unwrap(response.data));
    },

    updateTenant: async (id: number | string, data: TenantFormPayload) => {
        const body = await toTenantRequest(data, false);
        const response = await apiClient.put<ResultDto<JavaTenant>>(`/v1/tenant/${id}`, body);
        return toWebTenant(unwrap(response.data));
    },

    /** Ends contract `id` and opens the next one; the tenant's account stays linked. */
    renewTenant: async (id: number | string, data: TenantFormPayload) => {
        const body = await toTenantRequest(data, true);
        return toWebTenant(unwrap((await apiClient.post<ResultDto<JavaTenant>>(`/v1/tenant/${id}/renew`, body)).data));
    },

    /** One-time code the tenant enters in Kiracı modu. */
    createInvite: async (id: number | string) =>
        unwrap((await apiClient.post<ResultDto<{ code: string; expiresAt: string }>>(`/v1/tenant/${id}/invite`)).data),

    unlinkTenant: async (id: number | string) => {
        unwrap((await apiClient.delete<ResultDto<unknown>>(`/v1/tenant/${id}/tenant-link`)).data);
    },

    deleteTenant: async (id: number | string) => {
        const response = await apiClient.delete<ResultDto<void>>(`/v1/tenant/${id}`);
        unwrap(response.data);
        return response.data;
    },

    updatePaymentStatus: async (id: number | string, isPaid: boolean, paidAmount?: number, paymentDate?: string) => {
        const response = await apiClient.put<ResultDto<unknown>>(`/v1/payment/${id}`, {
            isPaid,
            paidAmount,
            paymentDate,
        });
        unwrap(response.data);
        return response.data;
    },

    /** Answers the tenant's "Ödedim" message. */
    approvePaymentClaim: async (id: number) => {
        unwrap((await apiClient.post<ResultDto<unknown>>(`/v1/payment/${id}/claim/approve`)).data);
    },

    rejectPaymentClaim: async (id: number, reason: string) => {
        unwrap((await apiClient.post<ResultDto<unknown>>(`/v1/payment/${id}/claim/reject`, { reason })).data);
    },

    bulkUpdatePayments: async (ids: number[], isPaid: boolean, paidAmount?: number) => {
        const response = await apiClient.post<ResultDto<unknown>>('/v1/payment/bulk-update', {
            ids,
            isPaid,
            paidAmount,
            paymentDate: isPaid ? today() : undefined,
        });
        unwrap(response.data);
        return response.data;
    },

    uploadFile: async (tenantId: number | string, file: File, fileName: string) => {
        const formData = new FormData();
        formData.append('category', 'TENANT');
        formData.append('tenantId', tenantId.toString());
        formData.append('file', file, fileName);

        const response = await apiClient.post<ResultDto<unknown>>('/files', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 60000,
        });
        unwrap(response.data);
        return response.data;
    },

    shareFile: async (fileId: number | string, visible: boolean) => {
        unwrap((await apiClient.put<ResultDto<unknown>>(`/files/${fileId}/tenant-visible`, null, { params: { visible } })).data);
    },

    deleteFile: async (fileId: number | string) => {
        const response = await apiClient.delete<ResultDto<void>>('/files', {
            data: { fileId: String(fileId) },
        });
        unwrap(response.data);
        return response.data;
    },

    manageTenantLock: async (selected_tenant_ids: number[]) => {
        const response = await apiClient.post<ResultDto<void>>('/v1/tenant/manage-lock', {
            selectedTenantIds: selected_tenant_ids,
        });
        unwrap(response.data);
        return response.data;
    },
};
