import { useState } from 'react';
import { ReceiptRow, ReceiptSheet } from '@/components/ReceiptSheet';
import { cn } from '@/lib/utils';
import { formatAmountInput, formatDate, formatMoney, parseAmountInput } from '@/utils/format';
import { PATHS } from '@/routes/paths';
import { color, control, radius, surface, type } from '../landing/design';
import { Heading, TextLink } from '../landing/components/primitives';
import { receiptFaq } from './content';
import { Field, field, ToolPage } from './ToolPage';

const EMPTY = { tenant: '', landlord: '', address: '', period: '', paid: '', due: '', date: '' };
type Values = typeof EMPTY;

function validate(v: Values) {
    const e: Partial<Record<keyof Values, string>> = {};
    if (v.tenant.trim().length < 2) e.tenant = 'Kiracının adını yazın.';
    if (v.landlord.trim().length < 2) e.landlord = 'Mülk sahibinin adını yazın.';
    // Some desktop browsers show the month field as plain text.
    if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(v.period)) e.period = 'Kiranın ait olduğu ayı seçin (örn. 2026-12).';
    if (!v.date) e.date = 'Tahsilat tarihini seçin.';
    const paid = parseAmountInput(v.paid);
    if (!paid) e.paid = 'Alınan tutarı yazın.';
    if (v.due && parseAmountInput(v.due) < paid) e.due = 'Toplam kira, alınan tutardan az olamaz.';
    return e;
}

function toRows(v: Values): ReceiptRow[] {
    const [y, m] = v.period.split('-').map(Number);
    const paid = parseAmountInput(v.paid);
    const left = v.due ? Math.round((parseAmountInput(v.due) - paid) * 100) / 100 : 0;
    const rows: ReceiptRow[] = [{ label: 'Kiracı', value: v.tenant.trim(), mask: true }];
    if (v.address.trim()) rows.push({ label: 'Adres', value: v.address.trim(), mask: true });
    rows.push({ label: 'Dönem', value: new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' }).format(new Date(y, m - 1, 1)) });
    rows.push({ label: 'Tahsil Edilen', value: formatMoney(paid) });
    if (left > 0) rows.push({ label: 'Kalan Tutar', value: formatMoney(left) });
    rows.push({ label: 'Tahsilat Tarihi', value: formatDate(v.date) });
    rows.push({ label: 'Mülk Sahibi', value: v.landlord.trim(), mask: true });
    return rows;
}

function Generator() {
    const [values, setValues] = useState(EMPTY);
    const [submitted, setSubmitted] = useState(false);
    const [open, setOpen] = useState(false);
    const errors = submitted ? validate(values) : {};
    const set = (key: keyof Values, money = false) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = money ? formatAmountInput(e.target.value) : e.target.value;
        setValues((prev) => ({ ...prev, [key]: value }));
    };

    return (
        <form
            noValidate
            onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
                if (Object.keys(validate(values)).length === 0) setOpen(true);
            }}
        >
            <div className="grid sm:grid-cols-2 gap-5">
                <Field label="Kiracının adı soyadı" error={errors.tenant}>
                    <input className={field} maxLength={80} autoComplete="off" value={values.tenant} onChange={set('tenant')} />
                </Field>
                <Field label="Mülk sahibinin adı soyadı" error={errors.landlord}>
                    <input className={field} maxLength={80} autoComplete="off" value={values.landlord} onChange={set('landlord')} />
                </Field>
                <div className="sm:col-span-2">
                    <Field label="Adres (isteğe bağlı)">
                        <input className={field} maxLength={160} autoComplete="off" value={values.address} onChange={set('address')} />
                    </Field>
                </div>
                <Field label="Kiranın ait olduğu ay" error={errors.period}>
                    <input type="month" className={field} placeholder="2026-12" value={values.period} onChange={set('period')} />
                </Field>
                <Field label="Tahsilat tarihi" error={errors.date}>
                    <input type="date" className={field} value={values.date} onChange={set('date')} />
                </Field>
                <Field label="Alınan tutar (₺)" error={errors.paid}>
                    <input inputMode="decimal" className={field} placeholder="Örn. 20.000" value={values.paid} onChange={set('paid', true)} />
                </Field>
                <Field label="Toplam kira (₺, kısmi ödemede)" error={errors.due}>
                    <input inputMode="decimal" className={field} placeholder="İsteğe bağlı" value={values.due} onChange={set('due', true)} />
                </Field>
            </div>
            <button type="submit" className={cn('mt-6 cursor-pointer font-medium hover:brightness-110', control.height, control.focus, radius.control, surface.brand, color.onBrand, type.body)}>
                Makbuzu hazırla
            </button>
            {open && <ReceiptSheet number="Kira Makbuzu" rows={toRows(values)} onClose={() => setOpen(false)} />}
        </form>
    );
}

export default function ReceiptPage() {
    return (
        <ToolPage
            path={PATHS.RECEIPT}
            title="Kira makbuzu oluşturma"
            intro="Bilgileri doldurun, makbuzu PDF olarak kaydedin, yazdırın ya da WhatsApp’tan gönderin. Ücretsizdir, üyelik gerekmez."
            tool={<Generator />}
            faq={receiptFaq}
            cta="Her ay yeniden doldurmayın. Kiranet’te ödemeyi işaretleyin, makbuz hazır gelsin."
        >
            <Heading level={2} className={cn(color.fg, 'mb-2')}>Kira makbuzu ne işe yarar?</Heading>
            <p>Makbuz, kiranın hangi ay için, ne kadar ve hangi tarihte alındığını yazılı hale getirir. “Şu ayı ödemiştim” tartışmasını önler ve iki tarafın kayıtlarının aynı olmasını sağlar.</p>
            <p>Kira parça parça ödeniyorsa toplam kirayı da yazın. Makbuzda kalan tutar ayrıca görünür.</p>
            <p>Makbuzda kalan tutar ve tarih doğruysa kopyasını kiracınıza gönderin, bir kopyasını da saklayın.</p>
            <p>Kira dönemi yenileniyorsa önce yeni tutarı <TextLink to={PATHS.RENT_INCREASE}>kira artışı hesaplama</TextLink> sayfasında bulabilirsiniz.</p>
        </ToolPage>
    );
}
