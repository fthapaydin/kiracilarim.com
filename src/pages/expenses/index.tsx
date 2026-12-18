// Gelir ve giderler. Spec: docs/specs/panel-mulk-gider-aidat.md §4.2
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Plus, Receipt, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePageTitle } from '@/hooks';
import { formatCurrency, formatDate } from '@/utils/format';
import { StatCard, StatCardSkeleton } from '@/components/shared/StatCard';
import { ConfirmModal } from '@/components/ConfirmModal';
import { useToast } from '@/components/Toast';
import {
    ActionSidebar, EmptyState, ErrorBox, PageHeader, PrimaryButton, RowMenu,
    SidebarAction, SidebarLabel, apiError, cardBase, mutedText,
} from '@/components/shared/PanelKit';
import { Expense, categoryLabel, expenseService } from '@/features/expense/service';
import { propertyService } from '@/features/property/service';
import { dashboardService } from '@/features/dashboard/service';
import { PATHS } from '@/routes/paths';
import type { Tenant } from '@/types/tenant';
import { ExpenseForm } from './ExpenseForm';

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const NO_PROPERTY = -1;

interface Totals { name: string; income: number; expense: number }

/** Start date + (month - 1) months, as the mobile app does when a payment has no date. */
function dueDate(start: string, month: number): Date {
    const d = new Date(start);
    d.setMonth(d.getMonth() + month - 1);
    return d;
}

/** Rent received in `year`: a payment counts in the year it was received (same rule as the mobile app). */
function incomeOf(t: Tenant, year: number): number {
    let sum = 0;
    for (const p of t.payments ?? []) {
        const paidAmount = Number(p.paid_amount || 0);
        const paid = paidAmount > 0 ? paidAmount : (p.is_paid ? Number(p.amount || 0) : 0);
        if (!paid) continue;
        const received = p.payment_date ? new Date(p.payment_date) : dueDate(t.start_date, p.month);
        if (received.getFullYear() === year) sum += paid;
    }
    return sum;
}

export default function ExpensesPage() {
    usePageTitle('Gelir ve giderler');
    const queryClient = useQueryClient();
    const { showToast } = useToast();
    const thisYear = new Date().getFullYear();
    const [year, setYear] = useState(thisYear);
    const [form, setForm] = useState<{ open: boolean; item?: Expense }>({ open: false });
    const [removing, setRemoving] = useState<Expense | null>(null);

    const expensesQuery = useQuery({ queryKey: ['expenses', year], queryFn: () => expenseService.getExpenses(year) });
    const propertiesQuery = useQuery({ queryKey: ['properties'], queryFn: propertyService.getProperties });
    const apartmentsQuery = useQuery({ queryKey: ['apartments', 'all'], queryFn: propertyService.getApartments });
    const tenantsQuery = useQuery({ queryKey: ['tenants'], queryFn: dashboardService.getTenants });

    const expenses = expensesQuery.data ?? [];
    const properties = propertiesQuery.data ?? [];
    const loading = expensesQuery.isLoading || propertiesQuery.isLoading || tenantsQuery.isLoading || apartmentsQuery.isLoading;

    const byProperty = useMemo(() => {
        const totals = new Map<number, Totals>();
        const row = (id: number, name: string) => {
            if (!totals.has(id)) totals.set(id, { name, income: 0, expense: 0 });
            return totals.get(id)!;
        };
        for (const p of properties) row(p.id, p.name);
        const propertyOfApartment = new Map<number, number>();
        for (const a of apartmentsQuery.data ?? []) if (a.property?.id != null) propertyOfApartment.set(a.id, a.property.id);

        for (const t of (tenantsQuery.data ?? []) as Tenant[]) {
            const income = incomeOf(t, year);
            if (!income) continue;
            const pid = t.apartment_id != null ? propertyOfApartment.get(t.apartment_id) : undefined;
            if (pid != null && totals.has(pid)) row(pid, '').income += income;
            else row(NO_PROPERTY, 'Mülke bağlı olmayan').income += income;
        }
        for (const e of expenses) row(e.propertyId, e.propertyName).expense += Number(e.amount || 0);

        return [...totals.entries()]
            .filter(([, t]) => t.income || t.expense)
            .sort(([, a], [, b]) => (b.income - b.expense) - (a.income - a.expense));
    }, [properties, apartmentsQuery.data, tenantsQuery.data, expenses, year]);

    const income = byProperty.reduce((s, [, t]) => s + t.income, 0);
    const expense = byProperty.reduce((s, [, t]) => s + t.expense, 0);
    const net = income - expense;

    const months = useMemo(() => {
        const groups = new Map<number, Expense[]>();
        for (const e of expenses) {
            const m = new Date(e.expenseDate).getMonth();
            groups.set(m, [...(groups.get(m) ?? []), e]);
        }
        return [...groups.entries()].sort(([a], [b]) => b - a);
    }, [expenses]);

    const removeMutation = useMutation({
        mutationFn: (e: Expense) => expenseService.removeExpense(e.id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['expenses'] });
            showToast('Gider kaldırıldı.', 'success');
            setRemoving(null);
        },
        onError: (err) => { showToast(apiError(err, 'Gider kaldırılamadı.'), 'error'); setRemoving(null); },
    });

    const openAdd = () => {
        if (properties.length === 0) { showToast('Gider eklemek için önce bir mülk ekleyin.', 'error'); return; }
        setForm({ open: true });
    };

    const yearSwitcher = (
        <div className={cn(cardBase, 'flex items-center gap-1 p-1')}>
            <button onClick={() => setYear(y => y - 1)} aria-label="Önceki yıl" className="cursor-pointer w-9 h-9 rounded-xl flex items-center justify-center hover:bg-black/[0.05] dark:hover:bg-white/[0.06]">
                <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="w-14 text-center text-[15px] font-medium tabular-nums" aria-live="polite">{year}</span>
            <button onClick={() => setYear(y => y + 1)} disabled={year >= thisYear} aria-label="Sonraki yıl" className="cursor-pointer w-9 h-9 rounded-xl flex items-center justify-center hover:bg-black/[0.05] dark:hover:bg-white/[0.06] disabled:opacity-30 disabled:cursor-default">
                <ChevronRight className="w-4 h-4" />
            </button>
        </div>
    );

    return (
        <div className="space-y-8 pb-32">
            <PageHeader title="Gelir ve giderler" subtitle="Yıllık tahsilat, giderler ve net kazancınız">
                {yearSwitcher}
            </PageHeader>

            <ActionSidebar>
                {(close) => (
                    <>
                        <SidebarLabel>Giderler</SidebarLabel>
                        <div className="px-2">
                            <SidebarAction icon={Plus} label="Gider ekle" onClick={() => { openAdd(); close(); }} />
                        </div>
                        <p className={cn('text-[12px] px-5 mt-4 leading-relaxed', mutedText)}>
                            Tahsilat, kiracılarınızın o yıl yapılan ödemelerinden hesaplanır.
                        </p>
                    </>
                )}
            </ActionSidebar>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 px-2">
                {loading ? [0, 1, 2].map(i => <StatCardSkeleton key={i} />) : (
                    <>
                        <StatCard label="Tahsilat" value={formatCurrency(income)} icon={TrendingUp} color="text-emerald-500" bg="bg-emerald-500/10" />
                        <StatCard label="Gider" value={formatCurrency(expense)} icon={TrendingDown} color="text-rose-500" bg="bg-rose-500/10" />
                        <StatCard label="Net kazanç" value={formatCurrency(net)} icon={Wallet} color="text-app-primary" bg="bg-app-primary/10" />
                    </>
                )}
            </div>

            {(expensesQuery.isError || tenantsQuery.isError) && (
                <ErrorBox text="Giderler yüklenemedi." onRetry={() => { expensesQuery.refetch(); tenantsQuery.refetch(); }} />
            )}

            {!loading && byProperty.length > 0 && (
                <section className="px-2" aria-labelledby="by-property">
                    <h3 id="by-property" className="text-[15px] font-medium mb-3">Mülk bazında</h3>
                    <ul className={cn(cardBase, 'divide-y divide-app-light-border dark:divide-white/5')}>
                        {byProperty.map(([id, t]) => (
                            <li key={id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                                <div className="min-w-0">
                                    <p className="text-[14px] font-medium truncate">{t.name}</p>
                                    <p className={cn('text-[12px] mt-0.5', mutedText)}>
                                        Tahsilat {formatCurrency(t.income)} · Gider {formatCurrency(t.expense)}
                                    </p>
                                </div>
                                <span className={cn('text-[15px] font-medium tabular-nums', t.income - t.expense < 0 ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400')}>
                                    {formatCurrency(t.income - t.expense)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <section className="px-2" aria-labelledby="expense-list">
                <div className="flex items-center justify-between mb-3">
                    <h3 id="expense-list" className="text-[15px] font-medium">Giderler</h3>
                    {expenses.length > 0 && (
                        <button onClick={openAdd} className="cursor-pointer text-[13px] text-app-primary inline-flex items-center gap-1 hover:underline underline-offset-4">
                            <Plus className="w-3.5 h-3.5" /> Ekle
                        </button>
                    )}
                </div>

                {!loading && !expensesQuery.isError && expenses.length === 0 && (
                    <div className={cardBase}>
                        <EmptyState icon={Receipt} title={`${year} için gider kaydı yok`} text="Aidat, tamir, emlak vergisi, DASK gibi ödemeleri ekleyin; net kazancınız buna göre çıkar.">
                            {properties.length > 0
                                ? <PrimaryButton onClick={openAdd}>İlk gideri ekle</PrimaryButton>
                                : <Link to={PATHS.PROPERTIES} className="text-sm text-app-primary hover:underline underline-offset-4">Gider eklemek için önce bir mülk ekleyin.</Link>}
                        </EmptyState>
                    </div>
                )}

                <div className="space-y-5">
                    {months.map(([m, list]) => (
                        <div key={m}>
                            <div className={cn('flex items-center justify-between text-[12px] px-1 mb-2', mutedText)}>
                                <span>{MONTHS[m]} {year}</span>
                                <span className="tabular-nums">{formatCurrency(list.reduce((s, e) => s + Number(e.amount || 0), 0))}</span>
                            </div>
                            <ul className={cn(cardBase, 'divide-y divide-app-light-border dark:divide-white/5')}>
                                {list.map(e => (
                                    <li key={e.id} className="flex items-center gap-3 px-4 py-3">
                                        <button onClick={() => setForm({ open: true, item: e })} className="cursor-pointer flex-1 min-w-0 text-left">
                                            <p className="text-[14px] font-medium">{categoryLabel(e.category)}</p>
                                            <p className={cn('text-[12px] mt-0.5 truncate', mutedText)}>
                                                {[e.propertyName, formatDate(e.expenseDate), e.description].filter(Boolean).join(' · ')}
                                            </p>
                                        </button>
                                        <span className="text-[14px] font-medium tabular-nums">{formatCurrency(e.amount)}</span>
                                        <RowMenu items={[
                                            { label: 'Düzenle', onClick: () => setForm({ open: true, item: e }) },
                                            { label: 'Kaldır', danger: true, onClick: () => setRemoving(e) },
                                        ]} />
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </section>

            <ExpenseForm
                open={form.open} item={form.item} year={year} properties={properties}
                onClose={() => setForm({ open: false })}
                onSaved={() => queryClient.invalidateQueries({ queryKey: ['expenses'] })}
            />
            <ConfirmModal
                isOpen={!!removing}
                onClose={() => !removeMutation.isPending && setRemoving(null)}
                onConfirm={() => removing && removeMutation.mutate(removing)}
                isLoading={removeMutation.isPending}
                isDanger
                title="Gider kaldırılsın mı?"
                message={removing ? `${categoryLabel(removing.category)} · ${formatCurrency(removing.amount)} artık toplamlara dahil edilmeyecek.` : ''}
                confirmText="Kaldır"
                cancelText="Vazgeç"
            />
        </div>
    );
}
