import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users2,
    Plus,
    Archive,
    Search as SearchIcon,
    Building2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { overdueInstallments } from '@/utils/payments';
import { dashboardService } from '@/features/dashboard/service';
import { Tenant } from './types';
import { TenantCard } from './components/TenantCard';
import { TenantFormModal } from '@/components/shared/TenantFormModal';
import {
    ActionSidebar,
    SidebarAction,
    SidebarDivider,
    SidebarLabel,
} from '@/components/shared/PanelKit';
import { useQuery } from '@tanstack/react-query';
import { TenantCardSkeleton } from './components/TenantCardSkeleton';
import { usePageTitle } from '@/hooks';

const isTenantArchived = (t: Tenant) => t.is_archived === true || t.is_archived === 1;

const NO_PROPERTY = 'Mülke bağlı olmayan';

interface PropertyGroup {
    key: string;
    name: string;
    tenants: Tenant[];
}

/** Groups tenants by property, A→Z, with tenants that have no property last. */
function groupByProperty(list: Tenant[]): PropertyGroup[] {
    const groups = new Map<string, PropertyGroup>();
    for (const t of list) {
        const key = t.property_id != null ? `p${t.property_id}` : 'none';
        let g = groups.get(key);
        if (!g) {
            g = { key, name: t.property_id != null ? (t.property_name || 'Mülk') : NO_PROPERTY, tenants: [] };
            groups.set(key, g);
        }
        g.tenants.push(t);
    }
    return [...groups.values()].sort((a, b) => {
        if (a.key === 'none') return 1;
        if (b.key === 'none') return -1;
        return a.name.localeCompare(b.name, 'tr');
    });
}

export default function TenantsPage() {
    usePageTitle("Kiracılarım");
    const [searchQuery, setSearchQuery] = useState('');
    const [debt, setDebt] = useState<'all' | 'late' | 'clear'>('all');
    const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const {
        data: tenants = [],
        isLoading: loading,
        error: fetchError
    } = useQuery({
        queryKey: ['tenants'],
        queryFn: async () => {
            return dashboardService.getTenants();
        }
    });

    const error = fetchError ? 'Kiracılar yüklenirken bir hata oluştu.' : null;

    const { activeCount, archivedCount, filteredTenants } = useMemo(() => {
        const list = tenants as Tenant[];
        let active = 0;
        let archived = 0;
        for (const t of list) {
            if (isTenantArchived(t)) archived++;
            else active++;
        }

        const q = searchQuery.trim().toLocaleLowerCase('tr');
        // 0532…, +90 532… and 532… are the same number.
        const digits = /^[\d\s()+-]+$/.test(q) ? q.replace(/\D/g, '').replace(/^(90|0)/, '') : '';
        const filtered = list.filter(tenant => {
            const archivedFlag = isTenantArchived(tenant);
            const matchesTab = activeTab === 'active' ? !archivedFlag : archivedFlag;
            if (!matchesTab) return false;
            if (!archivedFlag && debt !== 'all' && (overdueInstallments(tenant.start_date, tenant.payments) > 0) !== (debt === 'late')) return false;
            if (!q) return true;
            if (digits.length >= 3 && (tenant.tenant_phone || '').replace(/\D/g, '').includes(digits)) return true;

            const name = (tenant.tenant_name || '').toLocaleLowerCase('tr');
            const surname = (tenant.tenant_surname || '').toLocaleLowerCase('tr');
            const fullName = `${name} ${surname}`.trim();
            const address = (tenant.tenant_address || '').toLocaleLowerCase('tr');
            const property = (tenant.property_name || '').toLocaleLowerCase('tr');
            return (
                name.includes(q) ||
                surname.includes(q) ||
                fullName.includes(q) ||
                address.includes(q) ||
                property.includes(q)
            );
        });

        return { activeCount: active, archivedCount: archived, filteredTenants: filtered };
    }, [tenants, activeTab, searchQuery, debt]);

    const archivedGroups = useMemo(
        () => (activeTab === 'archived' ? groupByProperty(filteredTenants) : []),
        [activeTab, filteredTenants]
    );

    const emptyMessage = searchQuery.trim()
        ? `"${searchQuery.trim()}" aramasına uygun kiracı bulunamadı`
        : activeTab === 'active' && debt !== 'all' && activeCount > 0
            ? (debt === 'late' ? 'Gecikmiş kirası olan kiracı yok' : 'Bütün kiracıların gecikmiş kirası var')
        : activeTab === 'archived'
            ? 'Arşivlenmiş eski kiracı bulunmuyor'
            : 'Henüz aktif kiracı bulunmuyor';

    return (
        <div className="space-y-8 pb-32">
            {/* Page Header + Inline Active/Archived Switcher */}
            <div className="px-2 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-medium text-app-surface-onLight dark:text-white tracking-tight">
                        {activeTab === 'archived' ? 'Eski Kiracılar (Arşiv)' : 'Kiracılar'}
                    </h2>
                    <p className="text-[13px] text-app-light-muted dark:text-white/30 mt-1 font-normal">
                        {activeTab === 'archived'
                            ? 'Sözleşmesi sona eren ve arşivlenen geçmiş kiracı kayıtlarınız'
                            : 'Mülklerinizdeki tüm kiracıları listeleyin ve yönetin'}
                    </p>
                </div>

                <div className="inline-flex p-1 gap-1 bg-black/[0.04] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.06] rounded-full self-start sm:self-auto">
                    <button
                        type="button"
                        onClick={() => setActiveTab('active')}
                        className={cn(
                            "cursor-pointer px-4 py-2 rounded-full text-[13px] font-medium transition-all flex items-center gap-2",
                            activeTab === 'active'
                                ? "bg-white dark:bg-white/10 text-app-surface-onLight dark:text-white shadow-sm"
                                : "text-app-light-muted dark:text-white/45 hover:text-app-surface-onLight dark:hover:text-white/80"
                        )}
                    >
                        <Users2 className="w-3.5 h-3.5" />
                        <span>Aktif</span>
                        {!loading && (
                            <span className={cn(
                                "text-[11px] px-1.5 py-0.5 rounded-full tabular-nums",
                                activeTab === 'active'
                                    ? "bg-app-primary/10 text-app-primary"
                                    : "bg-black/[0.05] dark:bg-white/[0.06]"
                            )}>
                                {activeCount}
                            </span>
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('archived')}
                        className={cn(
                            "cursor-pointer px-4 py-2 rounded-full text-[13px] font-medium transition-all flex items-center gap-2",
                            activeTab === 'archived'
                                ? "bg-white dark:bg-white/10 text-app-surface-onLight dark:text-white shadow-sm"
                                : "text-app-light-muted dark:text-white/45 hover:text-app-surface-onLight dark:hover:text-white/80"
                        )}
                    >
                        <Archive className="w-3.5 h-3.5" />
                        <span>Arşivlenenler</span>
                        {!loading && (
                            <span className={cn(
                                "text-[11px] px-1.5 py-0.5 rounded-full tabular-nums",
                                activeTab === 'archived'
                                    ? "bg-app-primary/10 text-app-primary"
                                    : "bg-black/[0.05] dark:bg-white/[0.06]"
                            )}>
                                {archivedCount}
                            </span>
                        )}
                    </button>
                </div>
            </div>

            <ActionSidebar label="Ekle veya ara">
                {(close) => (
                    <>
                        <SidebarLabel>Kiracı Yönetimi</SidebarLabel>
                        <div className="px-2">
                            <SidebarAction
                                icon={Plus}
                                label="Yeni Kiracı Ekle"
                                onClick={() => { setIsAddModalOpen(true); close(); }}
                            />
                        </div>

                        <SidebarDivider />

                        <SidebarLabel>Arama</SidebarLabel>
                        <div className="px-2 mb-6 space-y-4">
                            <div className="relative group">
                                <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-app-light-muted/40 dark:text-white/20 group-focus-within:text-app-primary transition-colors" />
                                <input
                                    type="search"
                                    placeholder="Kiracı, telefon, mülk veya adres ara..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.05] dark:border-white/[0.05] rounded-full py-2.5 pl-10 pr-4 text-[13px] outline-none focus:border-app-primary/40 transition-all placeholder:text-app-light-muted/40 dark:placeholder:text-white/15 font-normal"
                                />
                            </div>
                            {activeTab === 'active' && (
                                <select
                                    aria-label="Kira durumu" value={debt} onChange={(e) => setDebt(e.target.value as typeof debt)}
                                    className="w-full bg-black/[0.02] dark:bg-app-surface-dark border border-black/[0.05] dark:border-white/[0.05] rounded-full py-2.5 px-4 text-[13px] text-app-surface-onLight dark:text-white outline-none focus:border-app-primary/40"
                                >
                                    <option value="all">Bütün kiracılar</option>
                                    <option value="late">Kirası gecikenler</option>
                                    <option value="clear">Gecikmesi olmayanlar</option>
                                </select>
                            )}
                        </div>
                    </>
                )}
            </ActionSidebar>

            {error && (
                <div className="p-4 bg-red-400/10 border border-red-400/20 rounded-2xl flex items-center gap-3 text-red-400 text-sm mx-2">
                    <Users2 className="w-5 h-5" />
                    {error}
                </div>
            )}

            {/* Archived tenants, grouped by property */}
            {!loading && activeTab === 'archived' && archivedGroups.length > 0 ? (
                <div className="space-y-8 px-2">
                    {archivedGroups.map((group) => (
                        <section key={group.key} className="space-y-3">
                            <div className="flex items-center gap-2 px-1">
                                <Building2 className="w-4 h-4 text-app-light-muted dark:text-white/35" />
                                <h3 className="text-[14px] font-medium text-app-surface-onLight dark:text-white/85 truncate">
                                    {group.name}
                                </h3>
                                <span className="text-[11px] px-1.5 py-0.5 rounded-full tabular-nums bg-black/[0.05] dark:bg-white/[0.06] text-app-light-muted dark:text-white/45">
                                    {group.tenants.length}
                                </span>
                            </div>
                            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-4">
                                {group.tenants.map((tenant, i) => (
                                    <TenantCard key={tenant.tenant_id} tenant={tenant} index={i} />
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            ) : (
            /* Tenants Grid */
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-4 px-2 relative">
                {loading ? (
                    [...Array(6)].map((_, i) => <TenantCardSkeleton key={i} />)
                ) : (
                    <AnimatePresence mode="popLayout">
                        {filteredTenants.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="col-span-full py-20 text-center flex flex-col items-center gap-4 text-app-light-muted dark:text-white/25"
                            >
                                {activeTab === 'archived'
                                    ? <Archive className="w-12 h-12 opacity-40" />
                                    : <Users2 className="w-12 h-12 opacity-40" />}
                                <p className="text-sm">{emptyMessage}</p>
                            </motion.div>
                        ) : filteredTenants.map((tenant, i) => (
                            <TenantCard key={`${tenant.tenant_id}-${i}`} tenant={tenant} index={i} />
                        ))}
                    </AnimatePresence>
                )}
            </div>
            )}

            <TenantFormModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
            />
        </div>
    );
}
