import apiClient from '@/lib/api-client';
import { JavaPayment, JavaTenant, ResultDto, toWebPayment, toWebTenant, unwrap } from '@/lib/java-api';
import type { Payment, TenantDetail } from '@/types/tenant';

/** One month of dues. `id` is null when the building keeps them (read-only). */
export interface PortalDues {
    id: number | null;
    year: number;
    month: number;
    amount: number;
    isPaid: boolean;
    paidAmount?: number | null;
    paymentDate?: string | null;
}

export interface Home extends TenantDetail {
    /** The tenant added this home themselves and may edit it. */
    own: boolean;
    title: string;
    doorNumber: string | null;
    monthlyDues: number | null;
}

export interface Landlord { name: string; phone: string; iban: string }

export interface PortalData {
    homes: Home[];
    /** The chosen home; null when there is none. */
    current: { home: Home; landlord: Landlord; payments: Payment[]; dues: PortalDues[] } | null;
}

export interface NewHomeInput {
    property: { name: string; address: string; doorNumber: string; floor: string; roomCount: string };
    rentAmount: number;
    depositAmount: number;
    duesAmount: number;
    startDate: string;
    contractDuration: number;
    landlordName: string;
    landlordPhone: string;
    landlordIban: string;
}

export interface DuesInput { id: number | null; year: number; month: number; amount: number; isPaid: boolean; paymentDate: string | null }

type PortalTenant = JavaTenant & { selfManaged?: boolean; monthlyDues?: number | null };

interface PortalResponse {
    tenancies?: PortalTenant[];
    info?: {
        tenant: PortalTenant;
        landlord?: { name?: string; surname?: string; phone?: string | null; iban?: string | null } | null;
    } | null;
    payments?: JavaPayment[];
    dues?: PortalDues[];
}

const toHome = (t: PortalTenant): Home => ({
    ...toWebTenant(t),
    own: t.selfManaged === true,
    title: t.apartment?.property?.name || 'Kiraladığım ev',
    doorNumber: t.apartment?.doorNumber && t.apartment.doorNumber !== '-' ? t.apartment.doorNumber : null,
    monthlyDues: t.monthlyDues ?? null,
});

/** Landlord details the tenant typed in; the API keeps them in the description. */
export function landlordFromDescription(text: string | null | undefined): Landlord {
    const part = (label: string) =>
        (text ?? '').split('|').map(s => s.trim()).find(s => s.startsWith(`${label}:`))?.slice(label.length + 1).trim() ?? '';
    return { name: part('Mülk Sahibi') || part('Ev Sahibi'), phone: part('Tel'), iban: part('IBAN') };
}

const BASE = '/v1/tenant-portal';

export const tenantPortalService = {
    get: async (homeId?: number): Promise<PortalData> => {
        const r = unwrap((await apiClient.get<ResultDto<PortalResponse>>(`${BASE}/dashboard`, {
            params: homeId ? { tenantId: homeId } : undefined,
        })).data);
        const l = r.info?.landlord;
        const home = r.info ? toHome(r.info.tenant) : null;
        return {
            homes: (r.tenancies ?? []).map(toHome),
            current: home && {
                home,
                // On an own record the "landlord" the API sends is the tenant themselves.
                landlord: home.own
                    ? landlordFromDescription(home.description)
                    : { name: `${l?.name ?? ''} ${l?.surname ?? ''}`.trim(), phone: l?.phone ?? '', iban: l?.iban ?? '' },
                payments: (r.payments ?? []).map(toWebPayment).sort((a, b) => a.month - b.month),
                dues: [...(r.dues ?? [])].sort((a, b) => a.year - b.year || a.month - b.month),
            },
        };
    },

    link: async (code: string): Promise<number> =>
        unwrap((await apiClient.post<ResultDto<{ id: number }>>(`${BASE}/link`, { code })).data).id,

    addHome: async (input: NewHomeInput): Promise<number> =>
        unwrap((await apiClient.post<ResultDto<{ id: number }>>(`${BASE}/tenancy`, input)).data).id,

    remove: async (homeId: number) => {
        unwrap((await apiClient.delete<ResultDto<unknown>>(`${BASE}/tenancy/${homeId}`)).data);
    },

    sendClaim: async (paymentId: number, claim: { amount: number; paidOn: string; note: string; file: File | null }) => {
        const form = new FormData();
        form.append('amount', String(claim.amount));
        form.append('paidOn', claim.paidOn);
        if (claim.note) form.append('note', claim.note);
        if (claim.file) form.append('file', claim.file);
        unwrap((await apiClient.post<ResultDto<unknown>>(`${BASE}/payments/${paymentId}/claim`, form, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 60000,
        })).data);
    },

    cancelClaim: async (paymentId: number) => {
        unwrap((await apiClient.delete<ResultDto<unknown>>(`${BASE}/payments/${paymentId}/claim`)).data);
    },

    saveDues: async (homeId: number, d: DuesInput) => {
        const { id, ...rest } = d;
        const body = { ...rest, paidAmount: d.isPaid ? d.amount : 0 };
        const response = id
            ? await apiClient.put<ResultDto<unknown>>(`${BASE}/dues/${id}`, body)
            : await apiClient.post<ResultDto<unknown>>(`${BASE}/dues`, body, { params: { tenantId: homeId } });
        unwrap(response.data);
    },
};
