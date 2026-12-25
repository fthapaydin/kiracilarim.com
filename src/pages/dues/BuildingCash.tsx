// Building cash box and one-off collections (Aidatlar page, "Kasa" and "Ek toplama" views).
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { HandCoins, MessageCircle, Plus, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';
import { openWhatsApp } from '@/lib/whatsapp';
import { formatCurrency, formatDate, formatNumericInput, parseNumericInput, today } from '@/utils/format';
import { useToast } from '@/components/Toast';
import { ConfirmModal } from '@/components/ConfirmModal';
import {
    EmptyState, ErrorBox, Field, FormDrawer, PrimaryButton, RowMenu, SecondaryButton, apiError, cardBase, inputBase, mutedText,
} from '@/components/shared/PanelKit';
import { DuesProperty, unitName } from '@/features/dues/service';
import {
    CashEntry, CollectionShare, DuesCollection, EXPENSE_TYPES, INCOME_TYPES, cashService, collectionReminderText, entryLabel, splitEqually,
} from '@/features/dues/cash';

export function BuildingCash({ view, properties }: { view: 'cash' | 'collections'; properties: DuesProperty[] }) {
    const queryClient = useQueryClient();
    const { showToast } = useToast();
    const [chosen, setChosen] = useState<number | null>(null);
    const property = properties.find(p => p.propertyId === chosen) ?? properties[0];
    const [entryForm, setEntryForm] = useState<{ entry: CashEntry | null; income: boolean } | null>(null);
    const [creating, setCreating] = useState(false);
    const [share, setShare] = useState<{ share: CollectionShare; collection: DuesCollection } | null>(null);
    const [removing, setRemoving] = useState<{ text: string; run: () => Promise<void> } | null>(null);

    const query = useQuery({
        queryKey: ['dues', 'cash', property?.propertyId],
        queryFn: () => cashService.get(property.propertyId),
        enabled: !!property,
    });
    const cash = query.data;

    const action = useMutation({
        mutationFn: (v: { run: () => Promise<void>; done: string }) => v.run(),
        onSuccess: (_d, v) => {
            queryClient.invalidateQueries({ queryKey: ['dues', 'cash'] });
            setEntryForm(null); setCreating(false); setShare(null); setRemoving(null);
            showToast(v.done, 'success');
        },
        onError: (err) => { setRemoving(null); showToast(apiError(err, 'İşlem başarısız oldu.'), 'error'); },
    });
    const run = (fn: () => Promise<void>, done: string) => action.mutate({ run: fn, done });

    if (!property) return null;

    return (
        <div className="space-y-5 px-2">
            {properties.length > 1 && (
                <select aria-label="Bina" value={property.propertyId} onChange={e => setChosen(Number(e.target.value))} className={cn(inputBase, 'max-w-xs')}>
                    {properties.map(p => <option key={p.propertyId} value={p.propertyId}>{p.propertyName}</option>)}
                </select>
            )}
            {query.isError && <ErrorBox text={apiError(query.error, "Kasa yüklenemedi")} onRetry={() => query.refetch()} />}
            {query.isLoading && <div className={cn(cardBase, 'h-40 animate-pulse')} />}

            {cash && view === 'cash' && (
                <>
                    <section className={cn(cardBase, 'p-5')} aria-label="Kasa özeti">
                        <p className={cn('text-[13px]', mutedText)}>Kasadaki para</p>
                        <p data-sr-mask className={cn('mt-1 text-2xl font-medium tabular-nums', cash.balance < 0 && 'text-rose-500')}>{formatCurrency(cash.balance)}</p>
                        <dl className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-4 text-[13px]">
                            {([['Toplanan aidat', cash.duesTotal], ['Ek toplama', cash.collectedTotal], ['Diğer gelir', cash.otherIncomeTotal], ['Gider', cash.expenseTotal]] as const).map(([label, value]) => (
                                <div key={label}>
                                    <dt className={mutedText}>{label}</dt>
                                    <dd data-sr-mask className="mt-0.5 font-medium tabular-nums">{formatCurrency(value)}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className={cn('mt-4 text-[12px]', mutedText)}>
                            Başlangıçtan bugüne tüm kayıtlardan hesaplanır. Uygulamadan önce kasada para varsa "Gelir ekle" ile devreden kasa olarak girin.
                        </p>
                    </section>
                    <div className="flex flex-wrap gap-3">
                        <PrimaryButton onClick={() => setEntryForm({ entry: null, income: false })}><Plus className="w-4 h-4" />Gider ekle</PrimaryButton>
                        <SecondaryButton onClick={() => setEntryForm({ entry: null, income: true })}><Plus className="w-4 h-4" />Gelir ekle</SecondaryButton>
                    </div>
                    {cash.entries.length === 0 ? (
                        <EmptyState icon={Wallet} title="Henüz gider kaydı yok" text="Temizlik, elektrik, asansör gibi bina giderlerini ekleyin; kasada kalan para kendiliğinden hesaplanır." />
                    ) : (
                        <ul className={cn(cardBase, 'divide-y divide-app-light-border dark:divide-white/5')}>
                            {cash.entries.map(e => (
                                <li key={e.id} className="flex items-center gap-4 px-4 py-3">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[14px] font-medium">{entryLabel(e)}</p>
                                        <p data-sr-mask className={cn('text-[12px] mt-0.5 truncate', mutedText)}>{[formatDate(e.date), e.description].filter(Boolean).join(' · ')}</p>
                                    </div>
                                    <span data-sr-mask className={cn('text-[14px] font-medium tabular-nums', e.income && 'text-emerald-600 dark:text-emerald-400')}>
                                        {e.income ? '+' : '−'}{formatCurrency(e.amount)}
                                    </span>
                                    <RowMenu items={[
                                        { label: 'Düzenle', onClick: () => setEntryForm({ entry: e, income: e.income }) },
                                        { label: 'Sil', danger: true, onClick: () => setRemoving({ text: `${entryLabel(e)} (${formatCurrency(e.amount)}) kaydı kasadan çıkarılacak.`, run: () => cashService.removeEntry(e.id) }) },
                                    ]} />
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}

            {cash && view === 'collections' && (
                <>
                    {cash.collections.length > 0 && <PrimaryButton onClick={() => setCreating(true)}><Plus className="w-4 h-4" />Yeni toplama</PrimaryButton>}
                    {cash.collections.length === 0 && (
                        <div className={cardBase}>
                            <EmptyState icon={HandCoins} title="Ek toplama yok" text="Çatı, boya, demirbaş gibi tek seferlik giderler için dairelerden para toplayın. Tutarı eşit bölebilir ya da daire daire girebilirsiniz.">
                                <PrimaryButton onClick={() => setCreating(true)}><Plus className="w-4 h-4" />Yeni toplama</PrimaryButton>
                            </EmptyState>
                        </div>
                    )}
                    {cash.collections.map(c => (
                        <section key={c.id} className={cardBase} aria-label={c.title}>
                            <div className="p-4 flex items-start gap-3">
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-[15px] font-medium">{c.title}</h3>
                                    <p className={cn('text-[13px] mt-0.5', mutedText)}>
                                        <span data-sr-mask>{formatCurrency(c.collected)} / {formatCurrency(c.total)}</span>
                                        {` · ${c.shares.filter(s => s.paidAmount >= s.amount).length}/${c.shares.length} daire ödedi`}
                                        {c.dueDate && ` · Son ödeme ${formatDate(c.dueDate)}`}
                                    </p>
                                    <div className="mt-3 h-2 rounded-full bg-black/[0.06] dark:bg-white/[0.06] overflow-hidden">
                                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${c.total ? Math.min(100, (c.collected / c.total) * 100) : 0}%` }} />
                                    </div>
                                </div>
                                <RowMenu items={[{ label: 'Kaldır', danger: true, onClick: () => setRemoving({ text: `"${c.title}" toplaması kaldırılacak.`, run: () => cashService.removeCollection(c.id) }) }]} />
                            </div>
                            <ul className="border-t border-app-light-border dark:border-white/5 divide-y divide-app-light-border dark:divide-white/5">
                                {c.shares.map(s => {
                                    const paid = s.paidAmount >= s.amount;
                                    return (
                                        <li key={s.id}>
                                            <button onClick={() => setShare({ share: s, collection: c })} className="cursor-pointer w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                                                <span data-sr-mask className="flex-1 min-w-0 truncate text-[14px]">{unitName(s.doorNumber)}{s.residentName && ` · ${s.residentName}`}</span>
                                                <span data-sr-mask className="text-[13px] tabular-nums">{s.paidAmount > 0 && !paid ? `${formatCurrency(s.paidAmount)} / ` : ''}{formatCurrency(s.amount)}</span>
                                                <span className={cn('px-2.5 py-1 rounded-full text-[12px]', paid ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400')}>
                                                    {paid ? 'Ödendi' : s.paidAmount > 0 ? 'Kısmi' : 'Bekliyor'}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    ))}
                </>
            )}

            {entryForm && (
                <EntryForm key={entryForm.entry?.id ?? String(entryForm.income)} {...entryForm} pending={action.isPending} onClose={() => setEntryForm(null)}
                    onSave={input => run(() => cashService.saveEntry(property.propertyId, entryForm.entry?.id ?? null, input), input.income ? 'Gelir kaydedildi.' : 'Gider kaydedildi.')} />
            )}
            {creating && (
                <CollectionForm property={property} pending={action.isPending} onClose={() => setCreating(false)}
                    onSave={input => run(() => cashService.createCollection(property.propertyId, input), 'Toplama oluşturuldu.')} />
            )}
            {share && (
                <ShareDrawer {...share} propertyName={property.propertyName} pending={action.isPending} onClose={() => setShare(null)}
                    onPay={amount => run(() => cashService.payShare(share.share.id, amount), amount > 0 ? 'Ödeme kaydedildi.' : 'Ödeme geri alındı.')} />
            )}
            <ConfirmModal
                isOpen={!!removing} title="Emin misiniz?" message={removing?.text ?? ''} confirmText="Kaldır" isDanger isLoading={action.isPending}
                onClose={() => setRemoving(null)} onConfirm={() => removing && run(removing.run, 'Kaldırıldı.')}
            />
        </div>
    );
}

function EntryForm({ entry, income, pending, onClose, onSave }: {
    entry: CashEntry | null; income: boolean; pending: boolean; onClose: () => void; onSave: (i: Omit<CashEntry, 'id'>) => void;
}) {
    const types = income ? INCOME_TYPES : EXPENSE_TYPES;
    const [category, setCategory] = useState(entry?.category ?? Object.keys(types)[0]);
    const [amount, setAmount] = useState(entry ? formatNumericInput(entry.amount) : '');
    const [date, setDate] = useState(entry?.date ?? today());
    const [description, setDescription] = useState(entry?.description ?? '');
    const [error, setError] = useState('');
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const value = Number(parseNumericInput(amount));
        if (!(value > 0)) { setError('Tutarı girin.'); return; }
        onSave({ income, category, amount: value, date, description: description.trim() || null });
    };
    return (
        <FormDrawer open title={`${income ? 'Gelir' : 'Gider'} ${entry ? 'düzenle' : 'ekle'}`} formId="cash-entry" pending={pending} onClose={onClose}>
            <form id="cash-entry" onSubmit={submit} className="space-y-4">
                <Field label="Tür">
                    <select aria-label="Tür" value={category} onChange={e => setCategory(e.target.value)} className={inputBase}>
                        {Object.entries(types).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                </Field>
                <Field label="Tutar (₺)" error={error}>
                    <input aria-label="Tutar" inputMode="numeric" maxLength={11} autoFocus value={amount} onChange={e => { setAmount(formatNumericInput(e.target.value)); setError(''); }} className={inputBase} />
                </Field>
                <Field label="Tarih">
                    <input aria-label="Tarih" type="date" required max={today()} value={date} onChange={e => setDate(e.target.value)} className={inputBase} />
                </Field>
                <Field label="Açıklama (isteğe bağlı)">
                    <input aria-label="Açıklama" maxLength={500} value={description} onChange={e => setDescription(e.target.value)} className={inputBase} />
                </Field>
            </form>
        </FormDrawer>
    );
}

function CollectionForm({ property, pending, onClose, onSave }: {
    property: DuesProperty; pending: boolean; onClose: () => void;
    onSave: (i: { title: string; dueDate: string | null; shares: { apartmentId: number; amount: number }[] }) => void;
}) {
    const [title, setTitle] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [total, setTotal] = useState('');
    const [amounts, setAmounts] = useState<Record<number, string>>({});
    const [excluded, setExcluded] = useState<number[]>([]);
    const [error, setError] = useState('');
    const included = property.apartments.filter(a => !excluded.includes(a.apartmentId));
    const sum = included.reduce((s, a) => s + Number(parseNumericInput(amounts[a.apartmentId] ?? '')), 0);

    const split = (value: string, flats: typeof included) => {
        const n = Number(parseNumericInput(value));
        if (!n || !flats.length) return;
        const parts = splitEqually(n, flats.length);
        setAmounts(Object.fromEntries(flats.map((a, i) => [a.apartmentId, formatNumericInput(parts[i])])));
    };
    const toggle = (id: number) => {
        const next = excluded.includes(id) ? excluded.filter(x => x !== id) : [...excluded, id];
        setExcluded(next);
        split(total, property.apartments.filter(a => !next.includes(a.apartmentId)));
    };
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const shares = included.map(a => ({ apartmentId: a.apartmentId, amount: Number(parseNumericInput(amounts[a.apartmentId] ?? '')) }));
        if (!title.trim()) setError('Ne için toplandığını yazın.');
        else if (!shares.length) setError('En az bir daire seçin.');
        else if (shares.some(s => !(s.amount > 0))) setError('Seçili her daire için tutar girin ya da dairenin işaretini kaldırın.');
        else onSave({ title: title.trim(), dueDate: dueDate || null, shares });
    };
    return (
        <FormDrawer open title="Yeni toplama" subtitle={property.propertyName} formId="collection" pending={pending} onClose={onClose}>
            <form id="collection" onSubmit={submit} className="space-y-4">
                <Field label="Ne için?">
                    <input aria-label="Ne için?" autoFocus maxLength={100} placeholder="Çatı onarımı" value={title} onChange={e => { setTitle(e.target.value); setError(''); }} className={inputBase} />
                </Field>
                <Field label="Son ödeme tarihi (isteğe bağlı)">
                    <input aria-label="Son ödeme tarihi" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className={inputBase} />
                </Field>
                <Field label="Toplam tutar (₺), seçili dairelere eşit bölünür">
                    <input aria-label="Toplam tutar" inputMode="numeric" maxLength={11} value={total}
                        onChange={e => { const v = formatNumericInput(e.target.value); setTotal(v); split(v, included); setError(''); }} className={inputBase} />
                </Field>
                <div className="space-y-2">
                    <p className={cn('text-xs font-medium ml-1', mutedText)}>Daireler (tutarları değiştirebilirsiniz)</p>
                    {property.apartments.map(a => {
                        const on = !excluded.includes(a.apartmentId);
                        return (
                            <div key={a.apartmentId} className="flex items-center gap-3">
                                <label className="flex-1 min-w-0 flex items-center gap-2.5 text-[14px] cursor-pointer">
                                    <input type="checkbox" checked={on} onChange={() => toggle(a.apartmentId)} className="w-4 h-4 accent-app-primary" />
                                    <span data-sr-mask className="truncate">{unitName(a.doorNumber)}{a.residentName && ` · ${a.residentName}`}</span>
                                </label>
                                <input aria-label={`${unitName(a.doorNumber)} tutarı`} inputMode="numeric" maxLength={10} disabled={!on} value={on ? amounts[a.apartmentId] ?? '' : ''}
                                    onChange={e => { setAmounts({ ...amounts, [a.apartmentId]: formatNumericInput(e.target.value) }); setTotal(''); setError(''); }}
                                    className={cn(inputBase, 'w-28 py-2 text-right disabled:opacity-40')} />
                            </div>
                        );
                    })}
                </div>
                <p className="text-[14px] font-medium text-right">Toplam {formatCurrency(sum)}</p>
                {error && <p role="alert" className="text-xs text-red-500">{error}</p>}
            </form>
        </FormDrawer>
    );
}

function ShareDrawer({ share: s, collection, propertyName, pending, onClose, onPay }: {
    share: CollectionShare; collection: DuesCollection; propertyName: string; pending: boolean; onClose: () => void; onPay: (total: number) => void;
}) {
    const remaining = s.amount - s.paidAmount;
    const [part, setPart] = useState('');
    const [error, setError] = useState('');
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const value = Number(parseNumericInput(part));
        if (!(value > 0)) setError('Alınan tutarı girin.');
        else if (value > remaining) setError(`En fazla ${formatCurrency(remaining)} girebilirsiniz.`);
        else onPay(s.paidAmount + value);
    };
    return (
        <FormDrawer open titleMask title={[unitName(s.doorNumber), s.residentName].filter(Boolean).join(' · ')} subtitle={collection.title} pending={pending} onClose={onClose}>
            <div className="space-y-3">
                <p data-sr-mask className="text-[14px]">
                    Payı {formatCurrency(s.amount)}{s.paidAmount > 0 && `, alınan ${formatCurrency(s.paidAmount)}${s.paidAt ? ` (${formatDate(s.paidAt)})` : ''}`}
                </p>
                {remaining > 0 && (
                    <>
                        <PrimaryButton className="w-full" disabled={pending} onClick={() => onPay(s.amount)}>{s.paidAmount > 0 ? 'Kalanı da ödendi' : 'Ödendi'} ({formatCurrency(remaining)})</PrimaryButton>
                        <form onSubmit={submit}>
                            <Field label="Kısmi ödeme (₺)" error={error}>
                                <div className="flex gap-2">
                                    <input aria-label="Kısmi ödeme" inputMode="numeric" maxLength={10} value={part} onChange={e => { setPart(formatNumericInput(e.target.value)); setError(''); }} className={inputBase} />
                                    <button type="submit" disabled={pending} className="cursor-pointer px-4 rounded-xl text-sm font-medium border border-app-light-border dark:border-white/10 disabled:opacity-60">Kaydet</button>
                                </div>
                            </Field>
                        </form>
                        <SecondaryButton className="w-full" onClick={() => openWhatsApp(s.residentPhone, collectionReminderText(s, collection, propertyName))}>
                            <MessageCircle className="w-4 h-4" />WhatsApp’tan hatırlat
                        </SecondaryButton>
                    </>
                )}
                {s.paidAmount > 0 && <SecondaryButton className="w-full" disabled={pending} onClick={() => onPay(0)}>Ödemeyi geri al</SecondaryButton>}
            </div>
        </FormDrawer>
    );
}
