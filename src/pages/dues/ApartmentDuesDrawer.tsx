// One apartment's dues. Spec: docs/specs/panel-mulk-gider-aidat.md §4.3
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Crown, Loader2, MessageCircle, Receipt } from 'lucide-react';
import { cn, formatPhoneNumber } from '@/lib/utils';
import { formatCurrency, formatNumericInput, parseNumericInput } from '@/utils/format';
import { useToast } from '@/components/Toast';
import { EmptyState, Field, FormDrawer, PrimaryButton, SecondaryButton, apiError, inputBase, mutedText } from '@/components/shared/PanelKit';
import { DuesApartment, duesService, unitName } from '@/features/dues/service';
import { duesReceipt, duesReminderText, monthLabel } from '@/features/dues/messages';
import { ReceiptSheet } from '@/components/ReceiptSheet';
import { openWhatsApp } from '@/lib/whatsapp';
import { useAppSelector } from '@/hooks';
import { PATHS } from '@/routes/paths';

const SHORT = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

/** Months a new amount can start from: up to a year back (not before dues began) and a year ahead. */
function effectiveOptions(a: DuesApartment) {
    const now = new Date();
    const current = now.getFullYear() * 12 + now.getMonth();
    const start = a.startYear && a.startMonth ? a.startYear * 12 + a.startMonth - 1 : current;
    const from = Math.min(current, Math.max(start, current - 12));
    return Array.from({ length: current + 12 - from + 1 }, (_, i) => {
        const year = Math.floor((from + i) / 12), month = (from + i) % 12 + 1;
        return { value: `${year}-${month}`, label: monthLabel(year, month) + (from + i === current ? ' (bu ay)' : '') };
    });
}
const thisMonth = () => { const n = new Date(); return `${n.getFullYear()}-${n.getMonth() + 1}`; };

export function ApartmentDuesDrawer({ open, apartment: a, propertyName, year, month, limit, onClose }: {
    open: boolean; apartment?: DuesApartment; propertyName: string; year: number; month: number; onClose: () => void;
    /** The plan's flat limit once it is full, else null. */
    limit?: number | null;
}) {
    const queryClient = useQueryClient();
    const { showToast } = useToast();
    const tracked = !!a && a.monthlyAmount != null && a.monthlyAmount > 0;
    const [editing, setEditing] = useState(false);
    const [amount, setAmount] = useState('');
    const [resident, setResident] = useState('');
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');
    const [effective, setEffective] = useState(thisMonth);
    const [partAmount, setPartAmount] = useState<string | null>(null); // null = field closed
    const [partError, setPartError] = useState('');
    const [showReceipt, setShowReceipt] = useState(false);
    const user = useAppSelector(s => s.auth.user);
    // Older API versions would record a part payment as a full one.
    const partSupported = !!a?.unpaidMonths;
    const due = a ? (partSupported ? a.dueAmount : a.monthlyAmount) ?? 0 : 0;
    const collected = a?.paidAmount ?? 0;
    const remaining = a?.paid ? 0 : due - collected;

    useEffect(() => {
        if (!open || !a) return;
        setEditing(false);
        setAmount(a.monthlyAmount ? formatNumericInput(a.monthlyAmount) : '');
        setResident(a.residentName ?? '');
        setPhone(a.residentPhone ? formatPhoneNumber(a.residentPhone) : '');
        setError('');
        setEffective(thisMonth());
        setPartAmount(null);
        setShowReceipt(false);
        // The apartment object is new after every refresh; only another apartment resets the form.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, a?.apartmentId]);

    const history = useQuery({
        queryKey: ['dues', 'history', a?.apartmentId],
        queryFn: () => duesService.getHistory(a!.apartmentId),
        enabled: open && tracked,
    });

    const amountChanged = tracked && partSupported && Number(parseNumericInput(amount)) !== a?.monthlyAmount;

    const refresh = () => queryClient.invalidateQueries({ queryKey: ['dues'] });

    const save = useMutation({
        mutationFn: () => duesService.saveApartmentDues(a!.apartmentId, {
            monthlyAmount: Number(parseNumericInput(amount)), residentName: resident, residentPhone: phone,
            ...(amountChanged && { effectiveYear: Number(effective.split('-')[0]), effectiveMonth: Number(effective.split('-')[1]) }),
        }),
        onSuccess: () => { refresh(); showToast('Aidat bilgileri kaydedildi.', 'success'); onClose(); },
        onError: (err) => showToast(apiError(err, 'Aidat bilgileri kaydedilemedi.'), 'error'),
    });

    const mark = useMutation({
        mutationFn: (v: { year: number; month: number; paid: boolean; amount?: number }) => duesService.markMonth(a!.apartmentId, v.year, v.month, v.paid, v.amount),
        onSuccess: (_d, v) => {
            refresh();
            setPartAmount(null);
            showToast(v.amount != null ? 'Ödeme kaydedildi' : v.paid ? 'Ödendi olarak işaretlendi' : 'Ödenmedi olarak işaretlendi', 'success');
        },
        onError: (err) => showToast(apiError(err, 'İşlem başarısız oldu.'), 'error'),
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!(Number(parseNumericInput(amount)) > 0)) { setError('Aylık aidat tutarını girin.'); return; }
        save.mutate();
    };

    const submitPart = (e: React.FormEvent) => {
        e.preventDefault();
        const value = Number(parseNumericInput(partAmount ?? ''));
        if (!(value > 0)) { setPartError('Alınan tutarı girin.'); return; }
        if (value > remaining) { setPartError(`En fazla ${formatCurrency(remaining)} girebilirsiniz.`); return; }
        mark.mutate({ year, month, paid: true, amount: collected + value });
    };

    const title = a ? (a.residentName ? `${a.residentName} · ${unitName(a.doorNumber)}` : unitName(a.doorNumber)) : '';
    // Dues set to start later already count, so they can still be changed.
    const blocked = limit != null && !tracked && !(a && (a.nextAmount ?? 0) > 0);
    const showForm = !blocked && (!tracked || editing);
    const label = monthLabel(year, month);
    const receipt = a && showReceipt ? duesReceipt(a, propertyName, year, month, user ? `${user.name} ${user.surname}`.trim() : '') : null;

    return (
        <>
        <FormDrawer
            open={open} onClose={receipt ? () => setShowReceipt(false) : onClose} title={title} titleMask={!!a?.residentName} subtitle={propertyName}
            formId={showForm ? 'dues-form' : undefined} footer={showForm} submitSrName="dues_save" pending={save.isPending || mark.isPending}
        >
            {a && showForm && (
                <form id="dues-form" onSubmit={submit} className="space-y-4" noValidate>
                    <Field label="Aylık aidat (₺)" error={error}>
                        <input className={inputBase} inputMode="numeric" value={amount} autoFocus
                            onChange={e => { setAmount(formatNumericInput(e.target.value)); setError(''); }} />
                    </Field>
                    {amountChanged && (
                        <Field label="Yeni tutar hangi aydan geçerli?">
                            <select className={cn(inputBase, 'cursor-pointer')} value={effective} onChange={e => setEffective(e.target.value)}>
                                {effectiveOptions(a).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                            <span className={cn('block text-[12px] mt-1.5', mutedText)}>Önceki ayların borcu eski tutarla kalır.</span>
                        </Field>
                    )}
                    <Field label="Oturan / sorumlu kişi (isteğe bağlı)">
                        <input className={inputBase} value={resident} maxLength={120} onChange={e => setResident(e.target.value)} />
                    </Field>
                    <Field label="Telefon (isteğe bağlı)">
                        <input className={inputBase} type="tel" value={phone} maxLength={16} placeholder="0(5XX) XXX XX XX"
                            onChange={e => setPhone(formatPhoneNumber(e.target.value))} />
                    </Field>
                </form>
            )}

            {a && blocked && (
                <EmptyState icon={Crown} title="Aidat daire limitiniz doldu" text={`Paketinizle en fazla ${limit} dairenin aidatını takip edebilirsiniz. Tam Paket'te daire sınırı yok. Aidatını girdiğiniz daireler çalışmaya devam eder.`}>
                    <Link to={PATHS.SUBSCRIPTION} className="px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-app-primary hover:bg-app-primary/90">Paketleri gör</Link>
                </EmptyState>
            )}

            {a && !showForm && !blocked && (
                <div className="space-y-6">
                    <div className="space-y-3">
                        {collected > 0 && !a.paid && (
                            <p data-sr-mask className="text-[13px] text-amber-600 dark:text-amber-400">
                                {label}: {formatCurrency(collected)} alındı, {formatCurrency(remaining)} kaldı.
                            </p>
                        )}
                        {a.paid || remaining <= 0 ? null : (
                            <PrimaryButton data-sr-name="dues_mark_paid" className="w-full" disabled={mark.isPending} onClick={() => mark.mutate({ year, month, paid: true })}>
                                {mark.isPending && <Loader2 className="w-4 h-4 animate-spin" />} <span>{collected > 0 ? 'Kalanı da ödendi' : `${label} ödendi`} (<span data-sr-mask>{formatCurrency(remaining)}</span>)</span>
                            </PrimaryButton>
                        )}
                        {partSupported && !a.paid && remaining > 0 && (partAmount === null ? (
                            <SecondaryButton data-sr-name="dues_part_open" className="w-full" disabled={mark.isPending} onClick={() => { setPartAmount(''); setPartError(''); }}>Kısmi ödeme gir</SecondaryButton>
                        ) : (
                            <form onSubmit={submitPart} noValidate className="space-y-3">
                                <Field label="Şimdi alınan tutar (₺)" error={partError}>
                                    <input className={inputBase} inputMode="numeric" value={partAmount} autoFocus
                                        onChange={e => { setPartAmount(formatNumericInput(e.target.value)); setPartError(''); }} />
                                </Field>
                                <div className="flex gap-3">
                                    <SecondaryButton className="flex-1" onClick={() => setPartAmount(null)}>Vazgeç</SecondaryButton>
                                    <PrimaryButton type="submit" data-sr-name="dues_part_save" className="flex-1" disabled={mark.isPending}>Kaydet</PrimaryButton>
                                </div>
                            </form>
                        ))}
                        {a.overdueAmount > 0 && (
                            <SecondaryButton data-sr-name="dues_remind" className="w-full" onClick={() => openWhatsApp(a.residentPhone, duesReminderText(a, propertyName))}>
                                <MessageCircle className="w-4 h-4" /> <span>WhatsApp’tan hatırlat (<span data-sr-mask>{formatCurrency(a.overdueAmount)}</span>)</span>
                            </SecondaryButton>
                        )}
                        {collected > 0 && (
                            <SecondaryButton data-sr-name="dues_receipt" className="w-full" onClick={() => setShowReceipt(true)}>
                                <Receipt className="w-4 h-4" /> Makbuz
                            </SecondaryButton>
                        )}
                        {collected > 0 && (
                            <SecondaryButton data-sr-name="dues_mark_unpaid" className="w-full" disabled={mark.isPending} onClick={() => mark.mutate({ year, month, paid: false })}>
                                {label} ödemesini geri al
                            </SecondaryButton>
                        )}
                        <SecondaryButton className="w-full" onClick={() => setEditing(true)}>Aidat bilgilerini düzenle</SecondaryButton>
                        {a.nextAmount != null && a.nextYear != null && a.nextMonth != null && (
                            <p data-sr-mask className={cn('text-[13px]', mutedText)}>
                                {monthLabel(a.nextYear, a.nextMonth)} ayından itibaren aylık {a.nextAmount > 0 ? formatCurrency(a.nextAmount) : 'aidat yok'}.
                            </p>
                        )}
                    </div>

                    <div>
                        <p className="text-[13px] font-medium mb-1">Son 12 ay</p>
                        <p className={cn('text-[12px] mb-3', mutedText)}>Bir aya dokunarak ödendi / ödenmedi olarak işaretleyebilirsiniz.</p>
                        {history.isLoading && <p className={cn('text-[13px]', mutedText)}>Yükleniyor…</p>}
                        {history.isError && <p className="text-[13px] text-rose-500">Geçmiş yüklenemedi.</p>}
                        <div className="flex flex-wrap gap-2">
                            {(history.data ?? []).map(h => {
                                const partial = !h.paid && (h.paidAmount ?? 0) > 0;
                                return (
                                <button
                                    key={`${h.year}-${h.month}`} type="button" aria-pressed={h.paid}
                                    disabled={mark.isPending}
                                    onClick={() => mark.mutate({ year: h.year, month: h.month, paid: !h.paid })}
                                    className={cn(
                                        'cursor-pointer px-3 py-1.5 rounded-full text-[12px] border transition-colors disabled:opacity-60',
                                        h.paid
                                            ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-400'
                                            : partial ? 'bg-amber-500/10 border-amber-500/40 text-amber-700 dark:text-amber-400'
                                            : 'border-app-light-border dark:border-white/10 text-app-surface-onLight dark:text-white/70'
                                    )}
                                    title={h.paid ? 'Ödendi' : partial ? 'Kısmi ödendi' : 'Ödenmedi'}
                                >
                                    {SHORT[h.month - 1]} {String(h.year).slice(2)}
                                </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </FormDrawer>
        {receipt && <ReceiptSheet kind="Aidat" number={receipt.number} rows={receipt.rows} phone={a!.residentPhone} onClose={() => setShowReceipt(false)} />}
        </>
    );
}
