/**
 * Helpers for the Java API (kira-takip-java-api).
 *
 * The Java API wraps every answer in ResultDto { success, message, data } and
 * uses camelCase. The pages of this app were written against the old Laravel
 * API (snake_case, tenant_* names), so the services translate here and the
 * pages keep their types.
 */
import type { User } from '@/features/auth/types';
import type { Payment, TenantDetail, TenantFile } from '@/types/tenant';
import type { SubscriptionPlan } from '@/features/subscription/types';

export interface ResultDto<T> {
    success: boolean;
    message?: string | null;
    data: T;
}

/** Spring Data page, serialized with PageSerializationMode.VIA_DTO. */
export interface JavaPage<T> {
    content: T[];
    page?: { size: number; number: number; totalElements: number; totalPages: number };
    // Older (direct) Page serialization, kept for safety.
    totalElements?: number;
    totalPages?: number;
    number?: number;
    size?: number;
}

/** Returns ResultDto.data, or throws an Error carrying the API's message. */
export function unwrap<T>(body: ResultDto<T>): T {
    if (body && body.success === false) {
        throw new Error(body.message || 'İşlem başarısız oldu.');
    }
    return body?.data as T;
}

export function pageInfo(p: JavaPage<unknown>) {
    const size = p.page?.size ?? p.size ?? p.content.length;
    const number = p.page?.number ?? p.number ?? 0;
    const totalElements = p.page?.totalElements ?? p.totalElements ?? p.content.length;
    const totalPages = p.page?.totalPages ?? p.totalPages ?? 1;
    return { size, number, totalElements, totalPages };
}

// ─── Java DTOs (only the fields the web uses) ───────────────────────────────

export interface JavaSubscriptionPlan {
    id: number;
    name: string;
    price?: number | null;
    duration?: number | null;
    durationUnit?: 'day' | 'month' | 'year' | null;
    maxTenant?: number | null;
    maxFile?: number | null;
    maxProperties?: number | null;
    maxDuesFlats?: number | null;
    hasReportAccess?: boolean | null;
    hasNotificationAccess?: boolean | null;
    showAds?: boolean | null;
    hasExportDataAccess?: boolean | null;
    hasBackupDataAccess?: boolean | null;
    features?: string | null;
    isActive?: boolean | null;
}

export interface JavaUser {
    id: number;
    name: string;
    surname: string;
    email: string;
    phone?: string | null;
    isAdmin?: boolean;
    userType?: string | null;
    subscriptionPlan?: JavaSubscriptionPlan | null;
    subscriptionStartsAt?: string | null;
    subscriptionExpiresAt?: string | null;
    tenantCount?: number | null;
    archivedTenantCount?: number | null;
    /** Enabled modules: LANDLORD, TENANT, DUES. */
    modules?: string[] | null;
    maxModules?: number | null;
    /** False for an account created with Google that has no password yet. */
    hasPassword?: boolean | null;
}

export interface JavaPayment {
    id: number;
    month: number;
    amount: number | null;
    isPaid: boolean | null;
    paymentDate: string | null;
    paidAmount: number | null;
    claim?: {
        status: 'PENDING' | 'REJECTED';
        amount: number;
        paidOn: string;
        note: string | null;
        rejectReason?: string | null;
        receiptUrl: string | null;
    } | null;
}

export interface JavaFile {
    id: string;
    name: string;
    size: number;
    type: string;
    url: string;
    category?: string;
    createdAt?: string | null;
    tenantVisible?: boolean;
}

export interface JavaProperty {
    id: number;
    name: string;
    address?: string | null;
    apartmentCount?: number | null;
    apartments?: JavaApartment[] | null;
}

export interface JavaApartment {
    id: number;
    doorNumber?: string | null;
    floor?: string | null;
    roomCount?: string | null;
    property?: JavaProperty | null;
    isOccupied?: boolean | null;
    tenantId?: number | null;
    tenantName?: string | null;
}

export interface JavaTenant {
    id: number;
    name: string;
    surname: string;
    contractDuration: number;
    apartment?: JavaApartment | null;
    address?: string | null;
    phone?: string | null;
    rentAmount: number;
    depositAmount?: number | null;
    startDate: string;
    isArchived?: boolean | null;
    isLocked?: boolean | null;
    description?: string | null;
    type: number;
    paymentMethod?: string | null;
    payments?: JavaPayment[];
    files?: JavaFile[];
    tenantUserLinked?: boolean | null;
}

// ─── Mappers to the web's (Laravel-era) shapes ─────────────────────────────

const DURATION_LABEL: Record<string, string> = { day: 'Gün', month: 'Ay', year: 'Yıl' };

export function toWebPlan(p: JavaSubscriptionPlan): SubscriptionPlan {
    const unit = p.durationUnit ?? 'month';
    const value = p.duration ?? 1;
    return {
        id: p.id,
        name: p.name,
        price: Number(p.price ?? 0),
        duration_unit: unit,
        duration_value: value,
        duration_formatted: `${value} ${DURATION_LABEL[unit] ?? unit}`,
        // -1 / null means "unlimited" in the Java API
        max_tenants: p.maxTenant ?? -1,
        max_files: p.maxFile ?? -1,
        max_properties: p.maxProperties ?? -1,
        max_dues_flats: p.maxDuesFlats ?? -1,
        can_generate_reports: !!p.hasReportAccess,
        can_export_data: !!p.hasExportDataAccess,
        can_receive_notifications: !!p.hasNotificationAccess,
        show_ads: p.showAds ?? true,
    };
}

export function toWebUser(u: JavaUser): User {
    const plan = u.subscriptionPlan;
    return {
        id: u.id,
        user_id: u.id,
        name: u.name,
        surname: u.surname,
        email: u.email,
        phone: u.phone ?? '',
        user_type: u.userType ?? 'LANDLORD',
        modules: u.modules ?? [u.userType ?? 'LANDLORD'],
        has_password: u.hasPassword !== false,
        subscription_plan: plan
            ? { id: plan.id, name: plan.name, slug: String(plan.id) }
            : null,
        features: plan
            ? {
                can_generate_reports: !!plan.hasReportAccess,
                can_receive_notifications: !!plan.hasNotificationAccess,
                show_ads: plan.showAds ?? true,
                can_export_data: !!plan.hasExportDataAccess,
                can_backup_data: !!plan.hasBackupDataAccess,
            }
            : undefined,
    };
}

export function toWebPayment(p: JavaPayment): Payment {
    return {
        payment_id: p.id,
        month: p.month,
        amount: p.amount ?? 0,
        is_paid: !!p.isPaid,
        paid_amount: p.paidAmount ?? 0,
        payment_date: p.paymentDate,
        claim: p.claim && {
            status: p.claim.status,
            amount: p.claim.amount,
            paid_on: p.claim.paidOn,
            note: p.claim.note,
            reject_reason: p.claim.rejectReason ?? null,
            receipt_url: p.claim.receiptUrl?.startsWith('https://') ? p.claim.receiptUrl : null,
        },
    };
}

export function toWebFile(f: JavaFile): TenantFile {
    return {
        file_id: f.id,
        accessible_url: f.url,
        file_name: f.name,
        file_size: f.size,
        file_type: f.type,
        created_at: f.createdAt ?? '',
        tenant_visible: f.tenantVisible === true,
    };
}

/** "Mülk adı · Kat 2 · No 5" style label for an apartment. */
export function apartmentLabel(a?: JavaApartment | null): string {
    if (!a) return '';
    const parts = [a.property?.name || a.property?.address || 'Mülk'];
    if (a.floor && a.floor !== '-') parts.push(`Kat ${a.floor}`);
    if (a.doorNumber && a.doorNumber !== '-') parts.push(`No ${a.doorNumber}`);
    return parts.join(' · ');
}

export function toWebTenant(t: JavaTenant): TenantDetail {
    const address = t.apartment?.property?.address || apartmentLabel(t.apartment) || t.address || null;
    return {
        tenant_id: t.id,
        type: t.type,
        tenant_name: t.name,
        tenant_surname: t.surname,
        tenant_address: address,
        tenant_phone: t.phone ?? null,
        rent_amount: t.rentAmount,
        deposit_amount: t.depositAmount ?? 0,
        start_date: t.startDate,
        contract_duration: t.contractDuration,
        description: t.description ?? null,
        is_archived: !!t.isArchived,
        locked: !!t.isLocked,
        payments: (t.payments ?? []).map(toWebPayment),
        files: (t.files ?? []).map(toWebFile),
        account_linked: t.tenantUserLinked === true,
        apartment_id: t.apartment?.id ?? null,
        property_id: t.apartment?.property?.id ?? null,
        property_name: t.apartment?.property?.name || t.apartment?.property?.address || null,
    };
}
