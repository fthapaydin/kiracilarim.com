// Cash box and one-off collections of a building. Same rules as the mobile app (building_cash.dart).
import apiClient from '@/lib/api-client';
import { ResultDto, unwrap } from '@/lib/java-api';
import { formatDate, formatMoney } from '@/utils/format';
import { unitName } from './service';

export interface CashEntry { id: number; income: boolean; category: string; amount: number; date: string; description?: string | null }
export interface CollectionShare {
    id: number; apartmentId: number; doorNumber: string; residentName?: string | null; residentPhone?: string | null;
    amount: number; paidAmount: number; paidAt?: string | null;
}
export interface DuesCollection { id: number; title: string; dueDate?: string | null; total: number; collected: number; shares: CollectionShare[] }
export interface BuildingCash {
    propertyId: number; propertyName: string; balance: number;
    duesTotal: number; collectedTotal: number; otherIncomeTotal: number; expenseTotal: number;
    entries: CashEntry[]; collections: DuesCollection[];
}
export type CashEntryInput = Omit<CashEntry, 'id'>;

export const EXPENSE_TYPES: Record<string, string> = {
    TEMIZLIK: 'Temizlik', ELEKTRIK: 'Elektrik', SU: 'Su', DOGALGAZ: 'Doğal gaz', ASANSOR: 'Asansör', BAKIM_ONARIM: 'Bakım, onarım',
    PERSONEL: 'Görevli, personel', SIGORTA: 'Sigorta', BAHCE: 'Bahçe', GUVENLIK: 'Güvenlik', DIGER: 'Diğer gider',
};
export const INCOME_TYPES: Record<string, string> = {
    DEVIR: 'Devreden kasa', KIRA_GELIRI: 'Ortak alan kirası', DIGER: 'Diğer gelir',
};
export const entryLabel = (e: CashEntry) => (e.income ? INCOME_TYPES : EXPENSE_TYPES)[e.category] ?? 'Diğer';

const B = '/v1/dues-module';
const done = (r: { data: ResultDto<unknown> }) => { unwrap(r.data); };

export const cashService = {
    get: async (propertyId: number): Promise<BuildingCash> =>
        unwrap((await apiClient.get<ResultDto<BuildingCash>>(`${B}/properties/${propertyId}/cash`)).data),
    saveEntry: async (propertyId: number, id: number | null, entry: CashEntryInput) =>
        done(id ? await apiClient.put(`${B}/cash/${id}`, entry) : await apiClient.post(`${B}/properties/${propertyId}/cash`, entry)),
    removeEntry: async (id: number) => done(await apiClient.delete(`${B}/cash/${id}`)),
    createCollection: async (propertyId: number, c: { title: string; dueDate: string | null; shares: { apartmentId: number; amount: number }[] }) =>
        done(await apiClient.post(`${B}/properties/${propertyId}/collections`, c)),
    removeCollection: async (id: number) => done(await apiClient.delete(`${B}/collections/${id}`)),
    payShare: async (id: number, paidAmount: number) => done(await apiClient.put(`${B}/collection-shares/${id}`, { paidAmount })),
};

/** Splits a total into whole liras; the first flats take the odd liras, so the parts add up exactly. */
export function splitEqually(total: number, count: number): number[] {
    const base = Math.floor(total / count), rest = total % count;
    return Array.from({ length: count }, (_, i) => base + (i < rest ? 1 : 0));
}

export function collectionReminderText(s: CollectionShare, c: DuesCollection, propertyName: string) {
    return [
        s.residentName ? `Merhaba ${s.residentName},` : 'Merhaba,',
        `${propertyName} ${unitName(s.doorNumber)} için "${c.title}" ödemesi: ${formatMoney(s.amount - s.paidAmount)}`,
        ...(c.dueDate ? [`Son ödeme tarihi: ${formatDate(c.dueDate)}`] : []),
        '', 'Ödemenizi yaptıysanız bu mesajı dikkate almayın. Teşekkür ederiz.',
    ].join('\n');
}
