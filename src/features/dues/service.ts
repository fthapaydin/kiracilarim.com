// Spec: docs/specs/panel-mulk-gider-aidat.md §4.3, §6. Needs the DUES module.
import apiClient from '@/lib/api-client';
import { ResultDto, unwrap } from '@/lib/java-api';

export interface DuesApartment {
    apartmentId: number;
    doorNumber: string;
    floor?: string | null;
    residentName?: string | null;
    residentPhone?: string | null;
    /** null = dues not tracked for this apartment */
    monthlyAmount?: number | null;
    startYear?: number | null;
    startMonth?: number | null;
    paid: boolean;
    paidAmount?: number | null;
    paidAt?: string | null;
    overdueMonths: number;
    overdueAmount: number;
    /** Dues of the selected month; monthlyAmount is today's. */
    dueAmount?: number | null;
    /** Months behind overdueMonths, oldest first. Missing on API versions without part payments. */
    unpaidMonths?: { year: number; month: number; remaining: number }[];
    /** Dues already set to change later. */
    nextAmount?: number | null;
    nextYear?: number | null;
    nextMonth?: number | null;
}

export interface DuesProperty {
    propertyId: number;
    propertyName: string;
    address?: string | null;
    apartments: DuesApartment[];
}

export interface DuesOverview {
    year: number;
    month: number;
    expectedTotal: number;
    collectedTotal: number;
    paidCount: number;
    unpaidCount: number;
    overdueTotal: number;
    properties: DuesProperty[];
    /** Flats with dues, counted against maxFlats. */
    trackedFlats?: number;
    /** Flats the plan allows; empty = unlimited (or an older API). */
    maxFlats?: number | null;
}

export interface DuesHistoryItem { year: number; month: number; amount?: number | null; paid: boolean; paidAt?: string | null; dueAmount?: number | null; paidAmount?: number | null }

export interface ApartmentDuesInput {
    monthlyAmount: number;
    residentName?: string;
    residentPhone?: string;
    /** First month a changed amount applies to; this month when left out. */
    effectiveYear?: number;
    effectiveMonth?: number;
}

export const duesService = {
    getOverview: async (year: number, month: number): Promise<DuesOverview> =>
        unwrap((await apiClient.get<ResultDto<DuesOverview>>('/v1/dues-module/overview', { params: { year, month } })).data),

    saveApartmentDues: async (apartmentId: number, i: ApartmentDuesInput) => {
        const r = await apiClient.put<ResultDto<void>>(`/v1/dues-module/apartments/${apartmentId}`, {
            monthlyAmount: i.monthlyAmount,
            residentName: i.residentName?.trim() || null,
            residentPhone: i.residentPhone?.trim() || null,
            effectiveYear: i.effectiveYear,
            effectiveMonth: i.effectiveMonth,
        });
        unwrap(r.data);
    },

    /** Marks a month paid or unpaid; nothing is deleted. amount = total collected for the month, the full dues by default. */
    markMonth: async (apartmentId: number, year: number, month: number, paid: boolean, amount?: number) => {
        const r = await apiClient.put<ResultDto<void>>(`/v1/dues-module/apartments/${apartmentId}/months/${year}/${month}`, { paid, amount });
        unwrap(r.data);
    },

    getHistory: async (apartmentId: number): Promise<DuesHistoryItem[]> =>
        unwrap((await apiClient.get<ResultDto<DuesHistoryItem[]>>(`/v1/dues-module/apartments/${apartmentId}/history`)).data) ?? [],
};

/** "Daire 5" for a plain number, the door label as is otherwise ("Dükkan 1"). */
export const unitName = (door: string) => (/^\d/.test(door) ? `Daire ${door}` : door);
