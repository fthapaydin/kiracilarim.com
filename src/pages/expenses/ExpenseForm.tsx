// Gider ekle / Gideri düzenle. Spec: docs/specs/panel-mulk-gider-aidat.md §4.2
import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/Toast';
import { Field, FormDrawer, apiError, inputBase } from '@/components/shared/PanelKit';
import { EXPENSE_CATEGORIES, Expense, expenseService } from '@/features/expense/service';
import type { Property } from '@/features/property/service';
import { formatNumericInput, parseNumericInput } from '@/utils/format';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function ExpenseForm({ open, item, year, properties, onClose, onSaved }: {
    open: boolean; item?: Expense; year: number; properties: Property[]; onClose: () => void; onSaved: () => void;
}) {
    const { showToast } = useToast();
    const [propertyId, setPropertyId] = useState('');
    const [category, setCategory] = useState<string>('AIDAT');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState('');
    const [note, setNote] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (!open) return;
        const today = new Date();
        setPropertyId(String(item?.propertyId ?? properties[0]?.id ?? ''));
        setCategory(item?.category ?? 'AIDAT');
        setAmount(item ? formatNumericInput(Math.round(item.amount)) : '');
        setDate(item?.expenseDate ?? (year === today.getFullYear() ? iso(today) : `${year}-12-31`));
        setNote(item?.description ?? '');
        setError('');
    }, [open, item, year, properties]);

    const mutation = useMutation({
        mutationFn: () => {
            const input = {
                propertyId: Number(propertyId), category,
                amount: Number(parseNumericInput(amount)), expenseDate: date, description: note,
            };
            return item ? expenseService.updateExpense(item.id, input) : expenseService.createExpense(input);
        },
        onSuccess: () => {
            onSaved();
            showToast(item ? 'Gider güncellendi.' : 'Gider eklendi.', 'success');
            onClose();
        },
        onError: (err) => showToast(apiError(err, 'Gider kaydedilemedi.'), 'error'),
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!(Number(parseNumericInput(amount)) > 0)) { setError('Tutar girin'); return; }
        mutation.mutate();
    };

    return (
        <FormDrawer
            open={open} onClose={onClose} pending={mutation.isPending} formId="expense-form"
            title={item ? 'Gideri düzenle' : 'Gider ekle'}
            submitSrName="expense_save"
        >
            <form id="expense-form" onSubmit={submit} className="space-y-5" noValidate>
                <Field label="Mülk">
                    <select className={inputBase} value={propertyId} onChange={e => setPropertyId(e.target.value)}>
                        {properties.map(p => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
                    </select>
                </Field>
                <fieldset className="space-y-1.5">
                    <legend className="text-xs font-medium text-app-light-muted dark:text-white/30 ml-1 mb-1.5">Tür</legend>
                    <div className="flex flex-wrap gap-2">
                        {EXPENSE_CATEGORIES.map(c => (
                            <button
                                key={c.code} type="button" aria-pressed={category === c.code}
                                onClick={() => setCategory(c.code)}
                                className={cn(
                                    'cursor-pointer px-3 py-1.5 rounded-full text-[13px] border transition-colors',
                                    category === c.code
                                        ? 'bg-app-primary/10 border-app-primary/50 text-app-primary'
                                        : 'border-app-light-border dark:border-white/10 text-app-surface-onLight dark:text-white/70'
                                )}
                            >
                                {c.label}
                            </button>
                        ))}
                    </div>
                </fieldset>
                <div className="grid grid-cols-2 gap-3">
                    <Field label="Tutar (₺)" error={error}>
                        <input
                            className={inputBase} inputMode="numeric" value={amount} placeholder="1.500"
                            onChange={e => { setAmount(formatNumericInput(e.target.value)); setError(''); }}
                        />
                    </Field>
                    <Field label="Tarih">
                        <input type="date" className={inputBase} value={date} min="2015-01-01" required onChange={e => setDate(e.target.value)} />
                    </Field>
                </div>
                <Field label="Not (isteğe bağlı)">
                    <textarea className={inputBase} rows={2} maxLength={255} value={note} onChange={e => setNote(e.target.value)} placeholder="Örn. kombi bakımı, 2. kat" />
                </Field>
            </form>
        </FormDrawer>
    );
}
