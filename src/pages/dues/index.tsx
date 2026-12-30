// Aidatlar (DUES module). Spec: docs/specs/panel-mulk-gider-aidat.md §4.3
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Building2, ChevronLeft, ChevronRight, CircleAlert, HandCoins, ListFilter, ReceiptText, Rows3, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppSelector, usePageTitle } from '@/hooks';
import { formatCurrency } from '@/utils/format';
import {
    ActionSidebar, EmptyState, ErrorBox, PageHeader, PrimaryButton, SidebarLabel, SidebarTab, apiError, cardBase, mutedText,
} from '@/components/shared/PanelKit';
import { DuesApartment, duesService, unitName } from '@/features/dues/service';
import { monthLabel } from '@/features/dues/messages';
import { useOpenModule } from '@/features/modules/useOpenModule';
import { PATHS } from '@/routes/paths';
import { ApartmentDuesDrawer } from './ApartmentDuesDrawer';
import { BuildingCash } from './BuildingCash';

const VIEWS = [
    { key: 'dues', label: 'Aylık aidat', icon: ReceiptText },
    { key: 'cash', label: 'Bina kasası', icon: Wallet },
    { key: 'collections', label: 'Ek toplama', icon: HandCoins },
] as const;

export default function DuesPage() {
    usePageTitle('Aidatlar');
    const user = useAppSelector(s => s.auth.user);
    const enabled = (user?.modules ?? []).includes('DUES');
    const openModule = useOpenModule();

    const [params, setParams] = useSearchParams();
    const now = new Date();
    const [ym, setYm] = useState({ year: now.getFullYear(), month: now.getMonth() + 1 });
    const [onlyUnpaid, setOnlyUnpaid] = useState(false);
    const [selected, setSelected] = useState<number | null>(null);

    const query = useQuery({
        queryKey: ['dues', ym.year, ym.month],
        queryFn: () => duesService.getOverview(ym.year, ym.month),
        enabled,
    });

    const shift = (d: number) => setYm(({ year, month }) => {
        const m = month + d;
        return m < 1 ? { year: year - 1, month: 12 } : m > 12 ? { year: year + 1, month: 1 } : { year, month: m };
    });

    if (!enabled) {
        return (
            <div className="space-y-8">
                <PageHeader title="Aidatlar" subtitle="Bina ve dairelerin aylık aidat takibi" />
                <div className={cn(cardBase, 'mx-2')}>
                    <EmptyState icon={CircleAlert} title="Aidat modülü hesabınızda açık değil." text="Apartman yöneticisiyseniz dairelerin aidatlarını, borçları ve makbuzları buradan takip edebilirsiniz.">
                        <PrimaryButton onClick={() => openModule.mutate('DUES')} disabled={openModule.isPending}>
                            {openModule.isPending ? 'Açılıyor...' : 'Aidat modülünü aç'}
                        </PrimaryButton>
                    </EmptyState>
                </div>
            </div>
        );
    }

    const data = query.data;
    const properties = data?.properties ?? [];
    const apartmentCount = properties.reduce((s, p) => s + p.apartments.length, 0);
    const isUnpaid = (a: DuesApartment) => (a.unpaidMonths ? a.dueAmount != null : a.monthlyAmount != null && a.monthlyAmount > 0) && !a.paid;
    // Looked up on each render, so the open drawer follows a saved payment.
    const selectedProperty = properties.find(p => p.apartments.some(a => a.apartmentId === selected));
    const selectedApartment = selectedProperty?.apartments.find(a => a.apartmentId === selected);
    const unpaidCount = properties.reduce((s, p) => s + p.apartments.filter(isUnpaid).length, 0);
    const progress = data && data.expectedTotal > 0 ? Math.min(100, Math.round((data.collectedTotal / data.expectedTotal) * 100)) : 0;
    const label = monthLabel(ym.year, ym.month);
    // Cash and collections came to the API together with unpaidMonths.
    const cashSupported = properties.some(p => p.apartments.some(a => a.unpaidMonths));
    const maxFlats = data?.maxFlats ?? null;
    const limitReached = maxFlats != null && (data?.trackedFlats ?? 0) >= maxFlats;
    const view = (cashSupported && VIEWS.find(v => v.key === params.get('view'))?.key) || 'dues';

    return (
        <div className="space-y-8 pb-32">
            <PageHeader title="Aidatlar" subtitle="Aidatlar, bina giderleri ve kasa">
                {view === 'dues' && <div className={cn(cardBase, 'flex items-center gap-1 p-1')}>
                    <button onClick={() => shift(-1)} aria-label="Önceki ay" title="Önceki ay" className="cursor-pointer w-9 h-9 rounded-xl flex items-center justify-center hover:bg-black/[0.05] dark:hover:bg-white/[0.06]">
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="min-w-[120px] text-center text-[15px] font-medium" aria-live="polite">{label}</span>
                    <button onClick={() => shift(1)} aria-label="Sonraki ay" title="Sonraki ay" className="cursor-pointer w-9 h-9 rounded-xl flex items-center justify-center hover:bg-black/[0.05] dark:hover:bg-white/[0.06]">
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>}
            </PageHeader>

            {cashSupported && (
                <nav aria-label="Aidat bölümleri" className="mx-2 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-app-light-border dark:border-white/5">
                    {VIEWS.map(v => (
                        <button
                            key={v.key} aria-current={view === v.key ? 'page' : undefined}
                            onClick={() => setParams(v.key === 'dues' ? {} : { view: v.key }, { replace: true })}
                            className={cn(
                                'cursor-pointer flex items-center gap-2 px-3 sm:px-4 py-2.5 text-[14px] whitespace-nowrap border-b-2',
                                view === v.key ? 'border-app-primary text-app-primary font-medium' : 'border-transparent text-app-light-muted dark:text-white/50 hover:text-app-primary'
                            )}
                        >
                            <v.icon className="hidden sm:block w-4 h-4" />{v.label}
                        </button>
                    ))}
                </nav>
            )}

            {view !== 'dues' && <BuildingCash view={view} properties={properties.filter(p => p.apartments.length > 0)} />}

            {view === 'dues' && <>
            <ActionSidebar>
                {(close) => (
                    <>
                        <SidebarLabel>Filtreleme</SidebarLabel>
                        <div className="px-2 space-y-1">
                            <SidebarTab icon={Rows3} label="Tümü" active={!onlyUnpaid} onClick={() => { setOnlyUnpaid(false); close(); }} />
                            <SidebarTab icon={ListFilter} label={`Ödemeyenler (${unpaidCount})`} active={onlyUnpaid} onClick={() => { setOnlyUnpaid(true); close(); }} />
                        </div>
                    </>
                )}
            </ActionSidebar>

            {query.isError && <ErrorBox text={apiError(query.error, "Aidatlar yüklenemedi")} onRetry={() => query.refetch()} />}

            {query.isLoading && <div className={cn(cardBase, 'mx-2 h-40 animate-pulse')} />}

            {data && (
                <section className={cn(cardBase, 'mx-2 p-5')} aria-label="Bu ay özeti">
                    <p className={cn('text-[12px]', mutedText)}>Bu ay toplanan</p>
                    <p data-sr-mask className="mt-1 text-2xl font-medium tabular-nums">
                        {formatCurrency(data.collectedTotal)} <span className={cn('text-base', mutedText)}>/ {formatCurrency(data.expectedTotal)}</span>
                    </p>
                    <div className="mt-4 h-2 rounded-full bg-black/[0.06] dark:bg-white/[0.06] overflow-hidden" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                    <div className={cn('mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px]', mutedText)}>
                        <span>{data.paidCount} ödedi</span>
                        <span>{data.unpaidCount} bekliyor</span>
                        {data.overdueTotal > 0 && <span data-sr-mask className="text-rose-500">Toplam borç {formatCurrency(data.overdueTotal)}</span>}
                    </div>
                </section>
            )}

            {data && maxFlats != null && (
                <Link to={PATHS.SUBSCRIPTION} className={cn(cardBase, 'mx-2 px-5 py-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[14px]', limitReached && 'border-amber-500/40 dark:border-amber-500/40 bg-amber-500/10 dark:bg-amber-500/10')}>
                    <span>{limitReached ? 'Aidat daire limitiniz doldu' : 'Aidatı takip edilen daire'}: {data.trackedFlats ?? 0} / {maxFlats}</span>
                    <span className="font-medium text-app-primary">{limitReached ? 'Paketi yükselt' : 'Paketler'}</span>
                </Link>
            )}

            {data && apartmentCount === 0 && (
                <div className={cn(cardBase, 'mx-2')}>
                    <EmptyState icon={Building2} title="Önce bina ve dairelerinizi ekleyin" text="Aidatlar, mülklerinizdeki daireler üzerinden takip edilir. Ev sahibi modülündeki mülkleriniz burada da görünür.">
                        <Link to={PATHS.PROPERTIES} className="px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-app-primary hover:bg-app-primary/90">Mülklerime git</Link>
                    </EmptyState>
                </div>
            )}

            {data && apartmentCount > 0 && onlyUnpaid && unpaidCount === 0 && (
                <EmptyState icon={Rows3} title="Bu ay ödemeyen daire yok" text="Tüm aidatlar tahsil edilmiş." />
            )}

            <div className="space-y-5 px-2">
                {properties.map(p => {
                    const rows = onlyUnpaid ? p.apartments.filter(isUnpaid) : p.apartments;
                    if (rows.length === 0) return null;
                    return (
                        <section key={p.propertyId} aria-label={p.propertyName}>
                            <h3 className="text-[15px] font-medium mb-2 px-1">{p.propertyName}</h3>
                            <ul className={cn(cardBase, 'divide-y divide-app-light-border dark:divide-white/5')}>
                                {rows.map(a => {
                                    const tracked = a.monthlyAmount != null && a.monthlyAmount > 0;
                                    const partial = !a.paid && (a.paidAmount ?? 0) > 0;
                                    const owes = !a.unpaidMonths || a.dueAmount != null;
                                    return (
                                        <li key={a.apartmentId}>
                                            <button
                                                onClick={() => setSelected(a.apartmentId)}
                                                className="cursor-pointer w-full flex items-center gap-4 px-4 py-3 text-left hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                                            >
                                                <span className="w-10 h-10 shrink-0 rounded-xl bg-app-primary/10 text-app-primary flex items-center justify-center text-[13px] font-medium">
                                                    {a.doorNumber}
                                                </span>
                                                <span className="flex-1 min-w-0">
                                                    <span data-sr-mask={a.residentName ? '' : undefined} className="block text-[14px] font-medium truncate">{a.residentName || unitName(a.doorNumber)}</span>
                                                    <span data-sr-mask className={cn('block text-[12px] mt-0.5 truncate', a.overdueMonths > 1 ? 'text-rose-500' : mutedText)}>
                                                        {[
                                                            a.residentName && unitName(a.doorNumber),
                                                            tracked && formatCurrency(a.dueAmount ?? a.monthlyAmount!),
                                                            a.overdueMonths > 0 && `${a.overdueMonths} ay ödenmemiş (${formatCurrency(a.overdueAmount)})`,
                                                        ].filter(Boolean).join(' · ')}
                                                    </span>
                                                </span>
                                                <span className={cn(
                                                    'shrink-0 px-2.5 py-1 rounded-full text-[12px]',
                                                    !tracked || (!owes && !a.paid) ? 'bg-black/[0.05] dark:bg-white/[0.06] text-app-light-muted dark:text-white/50'
                                                        : a.paid ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                                            : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                                )}>
                                                    {!tracked ? 'Aidat tanımla' : a.paid ? 'Ödendi' : partial ? 'Kısmi' : owes ? 'Bekliyor' : 'Aidat yok'}
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    );
                })}
            </div>

            <ApartmentDuesDrawer
                open={!!selectedApartment}
                apartment={selectedApartment}
                propertyName={selectedProperty?.propertyName ?? ''}
                year={ym.year}
                month={ym.month}
                limit={limitReached ? maxFlats : null}
                onClose={() => setSelected(null)}
            />
            </>}
        </div>
    );
}
