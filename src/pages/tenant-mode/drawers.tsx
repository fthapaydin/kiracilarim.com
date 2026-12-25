// Forms of tenant mode: "Ödedim", invite code, own home and own dues.
import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { Field, FormDrawer, apiError, inputBase, mutedText } from '@/components/shared/PanelKit';
import { useToast } from '@/components/Toast/useToast';
import { fileProblem } from '@/features/files/documents';
import { MONTHS } from '@/features/dues/messages';
import { Home, PortalDues, tenantPortalService } from '@/features/tenant-portal/service';
import type { Payment } from '@/types/tenant';
import { cn, formatPhoneNumber } from '@/lib/utils';
import { formatAmountInput, formatDate, formatMoney, formatNumericInput, parseAmountInput, parseNumericInput, today } from '@/utils/format';

const RECEIPT_ACCEPT = '.pdf,.jpg,.jpeg,.png,.webp,.heic,.heif';

interface DrawerProps { onClose: () => void; onDone: (homeId?: number) => void }

/** Saves, then tells the user and refreshes the page. */
function useSave(message: string, done: (homeId?: number) => void) {
    const { showToast } = useToast();
    return useMutation({
        mutationFn: (action: () => Promise<number | void>) => action(),
        onSuccess: (id) => { showToast(message, 'success'); done(id || undefined); },
        onError: (err) => showToast(apiError(err, 'İşlem yapılamadı. Lütfen tekrar deneyin.'), 'error'),
    });
}

export function ClaimDrawer({ payment, period, onClose, onDone }: DrawerProps & { payment: Payment; period: string }) {
    const { showToast } = useToast();
    const left = Math.max(0, Number(payment.amount) - Number(payment.paid_amount));
    const [amount, setAmount] = useState(formatAmountInput(String(left).replace('.', ',')));
    const [paidOn, setPaidOn] = useState(today());
    const [note, setNote] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const send = useSave('Ödemeniz ev sahibinize bildirildi.', onDone);
    const cancel = useSave('Ödeme bildirimi geri alındı.', onDone);
    const claim = payment.claim;

    if (claim?.status === 'PENDING') {
        return (
            <FormDrawer open title={`${period} kirası`} subtitle="Onay bekleniyor" onClose={onClose} pending={cancel.isPending} footer={false}>
                <div className="space-y-5 text-sm text-app-surface-onLight dark:text-white">
                    <p>
                        {formatDate(claim.paid_on)} tarihinde {formatMoney(claim.amount)} ödediğinizi bildirdiniz.
                        Ev sahibiniz onaylayınca taksit ödendi görünür.
                    </p>
                    {claim.note && <p className={mutedText}>Notunuz: {claim.note}</p>}
                    {claim.receipt_url && (
                        <a href={claim.receipt_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-app-primary font-medium">
                            <ExternalLink className="w-4 h-4" /> Dekontu aç
                        </a>
                    )}
                    <button
                        type="button" disabled={cancel.isPending}
                        onClick={() => cancel.mutate(() => tenantPortalService.cancelClaim(payment.payment_id))}
                        className="cursor-pointer w-full py-3 rounded-xl text-sm font-medium text-red-500 bg-red-500/10 hover:bg-red-500/15 disabled:opacity-60"
                    >
                        Bildirimi geri al
                    </button>
                </div>
            </FormDrawer>
        );
    }

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const value = parseAmountInput(amount);
        const problem = file && fileProblem(file);
        if (value <= 0) return showToast('Ödediğiniz tutarı girin.', 'error');
        if (value > left + 0.005) return showToast(`Tutar kalan borçtan (${formatMoney(left)}) fazla olamaz.`, 'error');
        if (problem) return showToast(problem, 'error');
        send.mutate(() => tenantPortalService.sendClaim(payment.payment_id, { amount: value, paidOn, note: note.trim(), file }));
    };

    return (
        <FormDrawer open title="Ödedim" subtitle={`${period} kirası, kalan ${formatMoney(left)}`} formId="claim-form" submitLabel="Ev sahibime bildir" pending={send.isPending} onClose={onClose}>
            <form id="claim-form" onSubmit={submit} className="space-y-4">
                {claim?.status === 'REJECTED' && (
                    <p className="p-3 rounded-xl bg-red-500/10 text-red-500 text-sm">
                        Önceki bildiriminiz onaylanmadı.{claim.reject_reason ? ` Açıklama: ${claim.reject_reason}` : ""}
                    </p>
                )}
                <Field label="Ödediğiniz tutar (₺)">
                    <input className={inputBase} inputMode="decimal" value={amount} onChange={e => setAmount(formatAmountInput(e.target.value))} aria-label="Ödediğiniz tutar" />
                </Field>
                <Field label="Ödeme tarihi">
                    <input className={inputBase} type="date" max={today()} value={paidOn} onChange={e => setPaidOn(e.target.value)} required aria-label="Ödeme tarihi" />
                </Field>
                <Field label="Dekont (isteğe bağlı)">
                    <input className={cn(inputBase, 'file:mr-3 file:border-0 file:bg-transparent file:text-app-primary')} type="file" accept={RECEIPT_ACCEPT} onChange={e => setFile(e.target.files?.[0] ?? null)} aria-label="Dekont" />
                    <p className={cn('text-xs ml-1', mutedText)}>PDF veya fotoğraf, en fazla 10 MB</p>
                </Field>
                <Field label="Not (isteğe bağlı)">
                    <textarea className={cn(inputBase, 'resize-none h-20')} maxLength={300} value={note} onChange={e => setNote(e.target.value)} aria-label="Not" />
                </Field>
            </form>
        </FormDrawer>
    );
}

export function LinkDrawer({ onClose, onDone }: DrawerProps) {
    const [code, setCode] = useState('');
    const link = useSave('Ev sahibinizin kaydı hesabınıza bağlandı.', onDone);
    return (
        <FormDrawer open title="Davet koduyla bağlan" formId="link-form" submitLabel="Bağlan" pending={link.isPending} onClose={onClose}>
            <form id="link-form" className="space-y-4" onSubmit={e => { e.preventDefault(); link.mutate(() => tenantPortalService.link(code)); }}>
                <Field label="Davet kodu">
                    <input
                        className={cn(inputBase, 'uppercase tracking-widest')} value={code} onChange={e => setCode(e.target.value)}
                        placeholder="ABCD-EFGH" maxLength={12} required autoComplete="off" aria-label="Davet kodu"
                    />
                </Field>
                <p className={cn('text-sm', mutedText)}>
                    Kodu ev sahibiniz kendi panelinden oluşturur. 7 gün geçerlidir ve bir kez kullanılır.
                </p>
            </form>
        </FormDrawer>
    );
}

export function AddHomeDrawer({ onClose, onDone }: DrawerProps) {
    const { showToast } = useToast();
    const [f, setF] = useState({
        name: '', address: '', doorNumber: '', floor: '', roomCount: '', rent: '', deposit: '', dues: '',
        startDate: today(), duration: '12', landlordName: '', landlordPhone: '', landlordIban: '',
    });
    const add = useSave('Kiraladığınız ev eklendi.', onDone);
    const num = (v: string) => Number(parseNumericInput(v || '0'));
    const field = (key: keyof typeof f, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, format = (v: string) => v) => (
        <Field label={label}>
            <input className={inputBase} value={f[key]} onChange={e => setF({ ...f, [key]: format(e.target.value) })} aria-label={label} {...props} />
        </Field>
    );
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (num(f.rent) <= 0) return showToast('Aylık kirayı girin.', 'error');
        add.mutate(() => tenantPortalService.addHome({
            property: { name: f.name, address: f.address, doorNumber: f.doorNumber, floor: f.floor, roomCount: f.roomCount },
            rentAmount: num(f.rent), depositAmount: num(f.deposit), duesAmount: num(f.dues),
            startDate: f.startDate, contractDuration: Number(f.duration) || 12,
            landlordName: f.landlordName, landlordPhone: f.landlordPhone, landlordIban: f.landlordIban,
        }));
    };
    return (
        <FormDrawer open title="Kiraladığım evi ekle" subtitle="Takibi kendiniz yaparsınız" formId="home-form" pending={add.isPending} onClose={onClose}>
            <form id="home-form" onSubmit={submit} className="space-y-4">
                {field('name', 'Bina / ev adı', { required: true, maxLength: 150, placeholder: 'Örn: Çınar Apartmanı' })}
                {field('address', 'Adres', { maxLength: 500 })}
                <div className="grid grid-cols-3 gap-3">
                    {field('doorNumber', 'Kapı no', { maxLength: 50 })}
                    {field('floor', 'Kat', { maxLength: 50 })}
                    {field('roomCount', 'Oda', { maxLength: 50, placeholder: '2+1' })}
                </div>
                <div className="grid grid-cols-2 gap-3">
                    {field('rent', 'Aylık kira (₺)', { required: true, inputMode: 'numeric' }, formatNumericInput)}
                    {field('dues', 'Aylık aidat (₺)', { inputMode: 'numeric' }, formatNumericInput)}
                    {field('deposit', 'Depozito (₺)', { inputMode: 'numeric' }, formatNumericInput)}
                    {field('duration', 'Süre (ay)', { type: 'number', min: 1, max: 240, required: true })}
                </div>
                {field('startDate', 'Sözleşme başlangıcı', { type: 'date', required: true })}
                {field('landlordName', 'Ev sahibinin adı', { maxLength: 100 })}
                {field('landlordPhone', 'Ev sahibinin telefonu', { type: 'tel', maxLength: 16 }, formatPhoneNumber)}
                {field('landlordIban', 'Ev sahibinin IBAN\'ı', { maxLength: 34, placeholder: 'TR..' }, v => v.toUpperCase())}
            </form>
        </FormDrawer>
    );
}

export function DuesDrawer({ home, dues, onClose, onDone }: DrawerProps & { home: Home; dues: PortalDues | null }) {
    const { showToast } = useToast();
    const [y, m] = today().split('-').map(Number);
    const [year, setYear] = useState(dues?.year ?? y);
    const [month, setMonth] = useState(dues?.month ?? m);
    const [amount, setAmount] = useState(formatAmountInput(String(dues?.amount ?? home.monthlyDues ?? '').replace('.', ',')));
    const [isPaid, setIsPaid] = useState(dues?.isPaid ?? false);
    const save = useSave('Aidat kaydedildi.', onDone);
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const value = parseAmountInput(amount);
        if (value <= 0) return showToast('Aidat tutarını girin.', 'error');
        save.mutate(() => tenantPortalService.saveDues(home.tenant_id, {
            id: dues?.id ?? null, year, month, amount: value, isPaid,
            paymentDate: isPaid ? dues?.paymentDate ?? today() : null,
        }));
    };
    return (
        <FormDrawer open title={dues ? 'Aidatı düzenle' : 'Aidat ekle'} formId="own-dues-form" pending={save.isPending} onClose={onClose}>
            <form id="own-dues-form" onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                    <Field label="Ay">
                        <select className={inputBase} value={month} onChange={e => setMonth(Number(e.target.value))} aria-label="Ay">
                            {MONTHS.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
                        </select>
                    </Field>
                    <Field label="Yıl">
                        <input className={inputBase} type="number" min={2000} max={2100} value={year} onChange={e => setYear(Number(e.target.value))} aria-label="Yıl" />
                    </Field>
                </div>
                <Field label="Tutar (₺)">
                    <input className={inputBase} inputMode="decimal" value={amount} onChange={e => setAmount(formatAmountInput(e.target.value))} aria-label="Tutar" />
                </Field>
                <label className="flex items-center gap-3 text-sm text-app-surface-onLight dark:text-white cursor-pointer">
                    <input type="checkbox" checked={isPaid} onChange={e => setIsPaid(e.target.checked)} className="w-4 h-4" /> Ödendi
                </label>
            </form>
        </FormDrawer>
    );
}
