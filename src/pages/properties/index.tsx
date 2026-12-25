// Mülklerim. Spec: docs/specs/panel-mulk-gider-aidat.md §4.1
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, DoorOpen, DoorClosed, Plus, Search as SearchIcon, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePageTitle } from '@/hooks';
import { StatCard, StatCardSkeleton } from '@/components/shared/StatCard';
import { ConfirmModal } from '@/components/ConfirmModal';
import { useToast } from '@/components/Toast';
import {
    ActionSidebar, EmptyState, ErrorBox, PageHeader, PrimaryButton, RowMenu,
    SidebarAction, SidebarDivider, SidebarLabel, SidebarTab, apiError, cardBase, inputBase, mutedText,
} from '@/components/shared/PanelKit';
import { Apartment, Property, propertyService, shown } from '@/features/property/service';
import { ApartmentForm, PropertyForm } from './forms';

type Filter = 'all' | 'occupied' | 'empty';

type Confirm =
    | { kind: 'property'; item: Property }
    | { kind: 'apartment'; item: Apartment }
    | null;

/** Natural floor order: basement (-1), ground (0, "Zemin", "Giriş"), then 1, 2, ... */
function floorRank(floor?: string | null): number {
    const f = shown(floor).toLowerCase();
    if (!f) return 999;
    if (f.includes('bodrum')) return -1;
    if (f.includes('zemin') || f.includes('giriş') || f.includes('giris')) return 0;
    const n = parseInt(f, 10);
    return isNaN(n) ? 500 : n;
}

const byFloorThenDoor = (a: Apartment, b: Apartment) =>
    floorRank(a.floor) - floorRank(b.floor) ||
    String(a.doorNumber ?? '').localeCompare(String(b.doorNumber ?? ''), 'tr', { numeric: true });

export default function PropertiesPage() {
    usePageTitle('Mülklerim');
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { showToast } = useToast();

    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<Filter>('all');
    const [propertyForm, setPropertyForm] = useState<{ open: boolean; item?: Property }>({ open: false });
    const [apartmentForm, setApartmentForm] = useState<{ open: boolean; item?: Apartment; propertyId?: number }>({ open: false });
    const [confirm, setConfirm] = useState<Confirm>(null);

    const propertiesQuery = useQuery({ queryKey: ['properties'], queryFn: propertyService.getProperties });
    // The apartment list carries the occupancy and tenant name; the property list only the units.
    const apartmentsQuery = useQuery({ queryKey: ['apartments', 'all'], queryFn: propertyService.getApartments });

    const properties = propertiesQuery.data ?? [];
    const apartments = apartmentsQuery.data ?? [];
    const loading = propertiesQuery.isLoading || apartmentsQuery.isLoading;
    const failed = propertiesQuery.isError || apartmentsQuery.isError;

    const unitsByProperty = useMemo(() => {
        const map = new Map<number, Apartment[]>();
        for (const a of apartments) {
            const pid = a.property?.id;
            if (pid == null) continue;
            map.set(pid, [...(map.get(pid) ?? []), a]);
        }
        for (const list of map.values()) list.sort(byFloorThenDoor);
        return map;
    }, [apartments]);

    const occupied = apartments.filter(a => a.isOccupied).length;
    const empty = apartments.length - occupied;

    const q = search.trim().toLocaleLowerCase('tr');
    const has = (v?: string | null) => (v ?? '').toLocaleLowerCase('tr').includes(q);
    const passesFilter = (a: Apartment) => filter === 'all' || (filter === 'occupied' ? !!a.isOccupied : !a.isOccupied);
    const passesSearch = (a: Apartment) => !q || has(a.doorNumber) || has(shown(a.floor)) || has(a.tenantName);

    // A property matching the search shows all its units (still filtered by Dolu / Boş).
    const visible = properties
        .map(p => {
            const units = unitsByProperty.get(p.id) ?? [];
            const propertyHit = !!q && (has(p.name) || has(p.address));
            const shownUnits = units.filter(u => passesFilter(u) && (propertyHit || passesSearch(u)));
            const keep = q ? propertyHit || shownUnits.length > 0 : filter === 'all' || shownUnits.length > 0;
            return { property: p, units, shownUnits, keep };
        })
        .filter(v => v.keep);

    const invalidate = () => {
        queryClient.invalidateQueries({ queryKey: ['properties'] });
        queryClient.invalidateQueries({ queryKey: ['apartments'] });
        queryClient.invalidateQueries({ queryKey: ['dues'] });
    };

    const deleteMutation = useMutation({
        mutationFn: async (c: NonNullable<Confirm>) =>
            c.kind === 'property' ? propertyService.deleteProperty(c.item.id) : propertyService.deleteApartment(c.item.id),
        onSuccess: (_d, c) => {
            invalidate();
            showToast(c.kind === 'property' ? 'Mülk / bina silindi' : 'Daire / dükkan silindi', 'success');
            setConfirm(null);
        },
        onError: (err) => {
            showToast(apiError(err, 'Silme işlemi başarısız oldu'), 'error');
            setConfirm(null);
        },
    });

    const openAddApartment = (propertyId?: number) => setApartmentForm({ open: true, propertyId });

    return (
        <div className="space-y-8 pb-32">
            <PageHeader title="Mülklerim" subtitle="Mülk, bina, daire ve dükkanlarınızı tek yerden yönetin" />

            <ActionSidebar label="Ekle veya ara">
                {(close) => (
                    <>
                        <SidebarLabel>Mülk Yönetimi</SidebarLabel>
                        <div className="px-2 space-y-1">
                            <SidebarAction icon={Plus} label="Mülk Ekle" onClick={() => { setPropertyForm({ open: true }); close(); }} />
                            <SidebarAction icon={Plus} label="Daire Ekle" onClick={() => { openAddApartment(); close(); }} />
                        </div>
                        <SidebarDivider />
                        <SidebarLabel>Filtreleme</SidebarLabel>
                        <div className="px-2 space-y-4">
                            <div className="relative">
                                <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-app-light-muted/50 dark:text-white/20" />
                                <input
                                    type="search" value={search} onChange={e => setSearch(e.target.value)}
                                    placeholder="Mülk, daire veya dükkan ara..." aria-label="Mülk, daire veya dükkan ara"
                                    className={cn(inputBase, 'rounded-full pl-10 text-[13px]')}
                                />
                            </div>
                            <div className="space-y-1">
                                <SidebarTab icon={LayoutGrid} label={`Tümü (${apartments.length})`} active={filter === 'all'} onClick={() => { setFilter('all'); close(); }} />
                                <SidebarTab icon={DoorClosed} label={`Dolu (${occupied})`} active={filter === 'occupied'} onClick={() => { setFilter('occupied'); close(); }} />
                                <SidebarTab icon={DoorOpen} label={`Boş (${empty})`} active={filter === 'empty'} onClick={() => { setFilter('empty'); close(); }} />
                            </div>
                        </div>
                    </>
                )}
            </ActionSidebar>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 px-2">
                {loading ? [0, 1, 2].map(i => <StatCardSkeleton key={i} />) : (
                    <>
                        <StatCard label="Mülk / Bina" value={properties.length} icon={Building2} color="text-app-primary" bg="bg-app-primary/10" />
                        <StatCard label="Dolu Daire" value={occupied} icon={DoorClosed} color="text-emerald-500" bg="bg-emerald-500/10" />
                        <StatCard label="Boş Daire" value={empty} icon={DoorOpen} color="text-amber-500" bg="bg-amber-500/10" />
                    </>
                )}
            </div>

            {failed && (
                <ErrorBox text={apiError(propertiesQuery.error ?? apartmentsQuery.error, "Mülk bilgileri yüklenemedi.")} onRetry={() => { propertiesQuery.refetch(); apartmentsQuery.refetch(); }} />
            )}

            {!loading && !failed && properties.length === 0 && (
                <div className={cn(cardBase, 'mx-2')}>
                    <EmptyState icon={Building2} title="Henüz Mülk veya Bina Eklenmedi" text="Kayıtlı mülklerinizi ve dairelerinizi buradan tek bir noktadan yönetebilirsiniz.">
                        <PrimaryButton onClick={() => setPropertyForm({ open: true })}>İlk Mülkünüzü Ekleyin</PrimaryButton>
                    </EmptyState>
                </div>
            )}

            {!loading && !failed && properties.length > 0 && visible.length === 0 && (
                <EmptyState icon={SearchIcon} title="Aramanıza uygun sonuç bulunamadı" text={q ? `"${search.trim()}" araması için kayıtlı mülk veya daire bulunamadı.` : undefined} />
            )}

            <div className="space-y-5 px-2">
                {visible.map(({ property: p, units, shownUnits }) => {
                    const full = units.filter(u => u.isOccupied).length;
                    return (
                        <section key={p.id} className={cn(cardBase, 'p-5')} aria-label={p.name}>
                            <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                    <h3 className="text-lg font-medium text-app-surface-onLight dark:text-white truncate">{p.name}</h3>
                                    <p data-sr-mask={p.address ? '' : undefined} className={cn('text-[13px] mt-0.5', mutedText)}>{p.address || 'Adres belirtilmemiş'}</p>
                                    <p className={cn('text-[13px] mt-2', mutedText)}>
                                        {units.length} Daire · {full} Dolu • {units.length - full} Boş
                                    </p>
                                </div>
                                <RowMenu items={[
                                    { label: 'Daire Ekle', onClick: () => openAddApartment(p.id) },
                                    { label: 'Düzenle', onClick: () => setPropertyForm({ open: true, item: p }) },
                                    { label: 'Sil', danger: true, onClick: () => setConfirm({ kind: 'property', item: p }) },
                                ]} />
                            </div>

                            {units.length === 0 ? (
                                <div className={cn('mt-4 text-[13px] flex flex-wrap items-center gap-3', mutedText)}>
                                    Bu mülkte henüz kayıtlı daire bulunmuyor.
                                    <button onClick={() => openAddApartment(p.id)} className="cursor-pointer text-app-primary hover:underline underline-offset-4">Daire Ekle</button>
                                </div>
                            ) : (
                                <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                                    {shownUnits.map(u => (
                                        <li
                                            key={u.id}
                                            className={cn(
                                                'rounded-xl border p-3.5 flex items-start justify-between gap-3',
                                                u.isOccupied
                                                    ? 'border-emerald-500/25 bg-emerald-500/[0.04]'
                                                    : 'border-dashed border-app-light-border dark:border-white/10'
                                            )}
                                        >
                                            <button
                                                type="button"
                                                disabled={!u.isOccupied || !u.tenantId}
                                                onClick={() => u.tenantId && navigate(`/tenant/${u.tenantId}`)}
                                                className={cn('min-w-0 text-left flex-1', u.isOccupied && u.tenantId ? 'cursor-pointer' : 'cursor-default')}
                                            >
                                                <p className="text-[15px] font-medium text-app-surface-onLight dark:text-white">No: {u.doorNumber}</p>
                                                <p className={cn('text-[12px] mt-0.5', mutedText)}>
                                                    {[shown(u.floor) && `Kat ${shown(u.floor)}`, shown(u.roomCount)].filter(Boolean).join(' · ') || ' '}
                                                </p>
                                                <p className={cn('text-[13px] mt-2 truncate', u.isOccupied ? 'text-emerald-600 dark:text-emerald-400' : mutedText)}>
                                                    {u.isOccupied ? <>Dolu · <span data-sr-mask>{u.tenantName ?? ''}</span></> : 'Boş'}
                                                </p>
                                            </button>
                                            <RowMenu items={[
                                                ...(u.isOccupied && u.tenantId ? [{ label: 'Kiracı Detayı', onClick: () => navigate(`/tenant/${u.tenantId}`) }] : []),
                                                { label: 'Düzenle', onClick: () => setApartmentForm({ open: true, item: u, propertyId: p.id }) },
                                                { label: 'Sil', danger: true, onClick: () => setConfirm({ kind: 'apartment', item: u }) },
                                            ]} />
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    );
                })}
            </div>

            <PropertyForm
                open={propertyForm.open}
                item={propertyForm.item}
                onClose={() => setPropertyForm({ open: false })}
                onSaved={invalidate}
            />
            <ApartmentForm
                open={apartmentForm.open}
                item={apartmentForm.item}
                propertyId={apartmentForm.propertyId}
                properties={properties}
                onAddProperty={() => { setApartmentForm({ open: false }); setPropertyForm({ open: true }); }}
                onClose={() => setApartmentForm({ open: false })}
                onSaved={invalidate}
            />
            <ConfirmModal
                isOpen={!!confirm}
                onClose={() => !deleteMutation.isPending && setConfirm(null)}
                onConfirm={() => confirm && deleteMutation.mutate(confirm)}
                isLoading={deleteMutation.isPending}
                isDanger
                confirmText="Sil"
                title={confirm?.kind === 'property' ? 'Mülk / Binayı Sil' : 'Daire / Dükkanı Sil'}
                message={
                    confirm?.kind === 'property'
                        ? `${confirm.item.name} isimli mülk/bina ve bağlı tüm daire/dükkanlar kalıcı olarak silinecektir. Emin misiniz?`
                        : confirm
                            ? `${confirm.item.doorNumber} numaralı daire/dükkan kalıcı olarak silinecektir. Emin misiniz?`
                            : ''
                }
            />
        </div>
    );
}
