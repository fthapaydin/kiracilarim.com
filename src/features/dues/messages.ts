// Texts for the dues reminder and receipt; same wording as the mobile app (dues_messages.dart).
import { formatDate, formatMoney } from '@/utils/format';
import { DuesApartment, unitName } from './service';

export const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const monthLabel = (year: number, month: number) => `${MONTHS[month - 1]} ${year}`;

/** Months listed one by one in a reminder; a longer debt is given as a count. */
const LISTED_MONTHS = 6;

export function duesReminderText(a: DuesApartment, propertyName: string) {
    const months = a.unpaidMonths ?? [];
    const lines = [
        a.residentName ? `Merhaba ${a.residentName},` : 'Merhaba,',
        `${propertyName} ${unitName(a.doorNumber)} için ödenmemiş aidat borcu: ${formatMoney(a.overdueAmount)}`,
    ];
    if (months.length > 0 && months.length <= LISTED_MONTHS) {
        lines.push('', ...months.map(m => `• ${monthLabel(m.year, m.month)}: ${formatMoney(m.remaining)}`));
    } else {
        lines.push(`Ödenmemiş ay sayısı: ${a.overdueMonths}`);
    }
    lines.push('', 'Ödemenizi yaptıysanız bu mesajı dikkate almayın. Teşekkür ederiz.');
    return lines.join('\n');
}

export function duesReceipt(a: DuesApartment, propertyName: string, year: number, month: number, collectedBy: string) {
    const paid = a.paidAmount ?? 0;
    const due = a.dueAmount ?? paid;
    const partial = !a.paid;
    const number = `AID-${year}-${String(month).padStart(2, '0')}-${String(a.apartmentId).padStart(4, '0')}`;
    const rows: { label: string; value: string; mask?: boolean }[] = [{ label: 'Makbuz No', value: number }];
    if (a.residentName) rows.push({ label: 'Daire Sakini', value: a.residentName, mask: true });
    rows.push({ label: 'Bina / Daire', value: `${propertyName} · ${unitName(a.doorNumber)}`, mask: true });
    rows.push({ label: 'Dönem', value: `${monthLabel(year, month)} aidatı` });
    rows.push({ label: 'Tahsil Edilen', value: formatMoney(paid) });
    if (partial) rows.push({ label: 'Kalan Tutar', value: `${formatMoney(due - paid)} (Toplam Aidat: ${formatMoney(due)})` });
    rows.push({ label: 'Durum', value: partial ? 'Kısmi Tahsil Edildi' : 'Tahsil Edildi' });
    if (a.paidAt) rows.push({ label: 'Tahsilat Tarihi', value: formatDate(a.paidAt) });
    if (collectedBy) rows.push({ label: 'Tahsil Eden', value: collectedBy, mask: true });
    return { number, rows };
}
