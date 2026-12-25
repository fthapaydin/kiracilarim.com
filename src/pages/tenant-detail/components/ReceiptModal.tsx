import { ReceiptRow, ReceiptSheet } from '@/components/ReceiptSheet';
import { formatDate, formatMoney } from '@/utils/format';
import { Payment, TenantDetail } from '../types';

/** Receipt of a saved payment; same number and rows as the mobile app (payment_receipt_service.dart). */
export function ReceiptModal({ tenant, payment, landlordName, onClose }: {
    tenant: TenantDetail; payment: Payment; landlordName: string; onClose: () => void;
}) {
    const [y, m] = tenant.start_date.slice(0, 10).split('-').map(Number);
    const period = new Date(y, m - 1 + payment.month - 1, 1);
    const due = Number(payment.amount) || 0;
    const paid = Number(payment.paid_amount) || due;
    const isPartial = !payment.is_paid && paid < due;
    const year = payment.payment_date ? Number(payment.payment_date.slice(0, 4)) : period.getFullYear();
    const number = `MKB-${year}-${String(tenant.tenant_id).padStart(4, '0')}-${String(payment.month).padStart(2, '0')}`;
    const periodLabel = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' }).format(period);

    const rows: ReceiptRow[] = [
        { label: 'Makbuz No', value: number },
        { label: 'Kiracı', value: `${tenant.tenant_name} ${tenant.tenant_surname}`, mask: true },
    ];
    if (tenant.tenant_address) rows.push({ label: 'Mülk / Daire', value: tenant.tenant_address, mask: true });
    rows.push({ label: 'Dönem', value: `${payment.month}. Taksit (${periodLabel})` });
    rows.push({ label: 'Tahsil Edilen', value: formatMoney(paid) });
    if (isPartial) rows.push({ label: 'Kalan Tutar', value: `${formatMoney(due - paid)} (Toplam Kira: ${formatMoney(due)})` });
    rows.push({ label: 'Durum', value: isPartial ? 'Kısmi Tahsil Edildi' : 'Tahsil Edildi' });
    if (payment.payment_date) rows.push({ label: 'Tahsilat Tarihi', value: formatDate(payment.payment_date) });
    if (landlordName) rows.push({ label: 'Mülk Sahibi', value: landlordName, mask: true });

    return <ReceiptSheet number={number} rows={rows} phone={tenant.tenant_phone} onClose={onClose} />;
}
