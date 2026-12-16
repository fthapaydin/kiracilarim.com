// Spec: docs/specs/panel-mulk-gider-aidat.md §4.2, §6
import apiClient from '@/lib/api-client';
import { ResultDto, unwrap } from '@/lib/java-api';

export const EXPENSE_CATEGORIES = [
    { code: 'AIDAT', label: 'Aidat' },
    { code: 'BAKIM_ONARIM', label: 'Bakım / onarım' },
    { code: 'EMLAK_VERGISI', label: 'Emlak vergisi' },
    { code: 'SIGORTA', label: 'Sigorta / DASK' },
    { code: 'FATURA', label: 'Fatura' },
    { code: 'YONETIM', label: 'Yönetim / komisyon' },
    { code: 'DIGER', label: 'Diğer' },
] as const;

export const categoryLabel = (code: string) =>
    EXPENSE_CATEGORIES.find(c => c.code === code)?.label ?? code;

export interface Expense {
    id: number;
    propertyId: number;
    propertyName: string;
    category: string;
    amount: number;
    /** yyyy-MM-dd */
    expenseDate: string;
    description?: string | null;
}

export interface ExpenseInput {
    propertyId: number;
    category: string;
    amount: number;
    expenseDate: string;
    description?: string | null;
}

const body = (i: ExpenseInput) => ({ ...i, description: i.description?.trim() || null });

export const expenseService = {
    getExpenses: async (year: number): Promise<Expense[]> =>
        unwrap((await apiClient.get<ResultDto<Expense[]>>('/v1/expenses', { params: { year } })).data) ?? [],

    createExpense: async (i: ExpenseInput) =>
        unwrap((await apiClient.post<ResultDto<Expense>>('/v1/expenses', body(i))).data),

    updateExpense: async (id: number, i: ExpenseInput) =>
        unwrap((await apiClient.put<ResultDto<Expense>>(`/v1/expenses/${id}`, body(i))).data),

    /** Soft delete in the API ("Gider kaldırıldı"). */
    removeExpense: async (id: number) => {
        const r = await apiClient.delete<ResultDto<void>>(`/v1/expenses/${id}`);
        unwrap(r.data);
    },
};
