// Rent reminder; same wording as the mobile app (rent_reminder.dart).
import { formatIban } from '@/features/iban/service';
import type { TenantDetail } from '@/types/tenant';
import { formatMoney } from '@/utils/format';
import { installmentDueDate, isOverdue } from '@/utils/payments';

/** Installments listed one by one; a longer debt is given as a count. */
const LISTED = 6;

/** Overdue installments, or the next one when nothing is late. Null when all are paid. */
export function rentReminderText(tenant: TenantDetail, iban: string): string | null {
    const unpaid = tenant.payments
        .filter(p => !p.is_paid)
        .map(p => ({ left: Number(p.amount) - Number(p.paid_amount), due: installmentDueDate(tenant.start_date, p.month), late: isOverdue(tenant.start_date, p) }))
        .filter((p): p is { left: number; due: Date; late: boolean } => p.due !== null && p.left > 0)
        .sort((a, b) => a.due.getTime() - b.due.getTime());
    if (unpaid.length === 0) return null;
    const late = unpaid.filter(p => p.late);
    const month = (d: Date) => d.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });

    const lines = [`Merhaba ${tenant.tenant_name},`];
    if (late.length === 0) {
        lines.push(`${month(unpaid[0].due)} kiranızın son ödeme günü ${unpaid[0].due.toLocaleDateString('tr-TR')}. Tutar: ${formatMoney(unpaid[0].left)}`);
    } else {
        lines.push(`Ödenmemiş kira borcunuz: ${formatMoney(late.reduce((sum, p) => sum + p.left, 0))}`);
        if (late.length <= LISTED) lines.push('', ...late.map(p => `• ${month(p.due)}: ${formatMoney(p.left)}`));
        else lines.push(`Ödenmemiş taksit sayısı: ${late.length}`);
    }
    if (iban) lines.push('', `IBAN: ${formatIban(iban)}`);
    lines.push('', 'Ödemenizi yaptıysanız bu mesajı dikkate almayın. Teşekkür ederiz.');
    return lines.join('\n');
}
