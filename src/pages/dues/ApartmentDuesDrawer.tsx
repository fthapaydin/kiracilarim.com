// One apartment's dues. Spec: docs/specs/panel-mulk-gider-aidat.md §4.3
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { cn, formatPhoneNumber } from '@/lib/utils';
import { formatCurrency, formatNumericInput, parseNumericInput } from '@/utils/format';
import { useToast } from '@/components/Toast';
import { Field, FormDrawer, PrimaryButton, SecondaryButton, apiError, inputBase, mutedText } from '@/components/shared/PanelKit';
import { DuesApartment, duesService, unitName } from '@/features/dues/service';

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const SHORT = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

export function ApartmentDuesDrawer({ open, apartment: a, propertyName, year, month, onClose }: {
    open: boolean; apartment?: DuesApartment; propertyName: string; year: number; month: number; onClose: () => void;
}) {
    const queryClient = useQueryClient();
    const { showToast } = useToast();
    const tracked = !!a && a.monthlyAmount != null && a.monthlyAmount > 0;
    const [editing, setEditing] = useState(false);
    const [amount, setAmount] = useState('');
    const [resident, setResident] = useState('');
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (!open || !a) return;
        setEditing(false);
        setAmount(a.monthlyAmount ? formatNumericInput(a.monthlyAmount) : '');
        setResident(a.residentName ?? '');
        setPhone(a.residentPhone ? formatPhoneNumber(a.residentPhone) : '');
        setError('');
    }, [open, a]);

    const history = useQuery({
        queryKey: ['dues', 'history', a?.apartmentId],
        queryFn: () => duesService.getHistory(a!.apartmentId),
        enabled: open && tracked,
    });

    const refresh = () => queryClient.invalidateQueries({ queryKey: ['dues'] });

    const save = useMutation({
        mutationFn: () => duesService.saveApartmentDues(a!.apartmentId, {
            monthlyAmount: Number(parseNumericInput(amount)), residentName: resident, residentPhone: phone,
        }),
        onSuccess: () => { refresh(); showToast('Aidat bilgileri kaydedildi.', 'success'); onClose(); },
        onError: (err) => showToast(apiError(err, 'Aidat bilgileri kaydedilemedi.'), 'error'),
    });

    const mark = useMutation({
        mutationFn: (v: { year: number; month: number; paid: boolean }) => duesService.markMonth(a!.apartmentId, v.year, v.month, v.paid),
        onSuccess: (_d, v) => {
            refresh();
            showToast(v.paid ? 'Ödendi olarak işaretlendi' : 'Ödenmedi olarak işaretlendi', 'success');
        },
        onError: (err) => showToast(apiError(err, 'İşlem başarısız oldu.'), 'error'),
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!(Number(parseNumericInput(amount)) > 0)) { setError('Aylık aidat tutarını girin.'); return; }
        save.mutate();
    };

    const title = a ? (a.residentName ? `${a.residentName} · ${unitName(a.doorNumber)}` : unitName(a.doorNumber)) : '';
    const showForm = !tracked || editing;
    const label = `${MONTHS[month - 1]} ${year}`;

    return (
        <FormDrawer
            open={open} onClose={onClose} title={title} titleMask={!!a?.residentName} subtitle={propertyName}
            formId={showForm ? 'dues-form' : undefined} footer={showForm} submitSrName="dues_save" pending={save.isPending || mark.isPending}
        >
            {a && showForm && (
                <form id="dues-form" onSubmit={submit} className="space-y-4" noValidate>
                    <Field label="Aylık aidat (₺)" error={error}>
                        <input className={inputBase} inputMode="numeric" value={amount} autoFocus
                            onChange={e => { setAmount(formatNumericInput(e.target.value)); setError(''); }} />
                    </Field>
                    <Field label="Oturan / sorumlu kişi (isteğe bağlı)">
                        <input className={inputBase} value={resident} maxLength={120} onChange={e => setResident(e.target.value)} />
                    </Field>
                    <Field label="Telefon (isteğe bağlı)">
                        <input className={inputBase} type="tel" value={phone} maxLength={16} placeholder="0(5XX) XXX XX XX"
                            onChange={e => setPhone(formatPhoneNumber(e.target.value))} />
                    </Field>
                </form>
            )}

            {a && !showForm && (
                <div className="space-y-6">
                    <div className="space-y-3">
                        {a.paid ? (
                            <SecondaryButton data-sr-name="dues_mark_unpaid" className="w-full" disabled={mark.isPending} onClick={() => mark.mutate({ year, month, paid: false }, { onSuccess: onClose })}>
                                {mark.isPending && <Loader2 className="w-4 h-4 animate-spin" />} {label} ödemesini geri al
                            </SecondaryButton>
                        ) : (
                            <PrimaryButton data-sr-name="dues_mark_paid" className="w-full" disabled={mark.isPending} onClick={() => mark.mutate({ year, month, paid: true }, { onSuccess: onClose })}>
                                {mark.isPending && <Loader2 className="w-4 h-4 animate-spin" />} {label} ödendi (<span data-sr-mask>{formatCurrency(a.monthlyAmount!)}</span>)
                            </PrimaryButton>
                        )}
                        <SecondaryButton className="w-full" onClick={() => setEditing(true)}>Aidat bilgilerini düzenle</SecondaryButton>
                    </div>

                    <div>
                        <p className="text-[13px] font-medium mb-1">Son 12 ay</p>
                        <p className={cn('text-[12px] mb-3', mutedText)}>Bir aya dokunarak ödendi / ödenmedi olarak işaretleyebilirsiniz.</p>
                        {history.isLoading && <p className={cn('text-[13px]', mutedText)}>Yükleniyor…</p>}
                        {history.isError && <p className="text-[13px] text-rose-500">Geçmiş yüklenemedi.</p>}
                        <div className="flex flex-wrap gap-2">
                            {(history.data ?? []).map(h => (
                                <button
                                    key={`${h.year}-${h.month}`} type="button" aria-pressed={h.paid}
                                    disabled={mark.isPending}
                                    onClick={() => mark.mutate({ year: h.year, month: h.month, paid: !h.paid })}
                                    className={cn(
                                        'cursor-pointer px-3 py-1.5 rounded-full text-[12px] border transition-colors disabled:opacity-60',
                                        h.paid
                                            ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-400'
                                            : 'border-app-light-border dark:border-white/10 text-app-surface-onLight dark:text-white/70'
                                    )}
                                    title={h.paid ? 'Ödendi' : 'Ödenmedi'}
                                >
                                    {SHORT[h.month - 1]} {String(h.year).slice(2)}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </FormDrawer>
    );
}
