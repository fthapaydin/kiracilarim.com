import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users2,
    Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { dashboardService } from '@/features/dashboard/service';
import { Tenant } from './types';
import { TenantCard } from './components/TenantCard';
import { TenantFormModal } from '@/components/shared/TenantFormModal';
import { useQuery } from '@tanstack/react-query';
import { TenantCardSkeleton } from './components/TenantCardSkeleton';
import { createPortal } from 'react-dom';
import { Archive, Search as SearchIcon } from 'lucide-react';
import { usePageTitle } from '@/hooks';

export default function TenantsPage() {
    usePageTitle("Kiracılarım");
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [portalTarget, setPortalTarget] = useState<Element | null>(null);

    useEffect(() => {
        setPortalTarget(document.getElementById('right-sidebar-portal'));
    }, []);

    const {
        data: tenants = [],
        isLoading: loading,
        error: fetchError
    } = useQuery({
        queryKey: ['tenants'],
        queryFn: async () => {
            const data = await dashboardService.getTenants();
            return Array.isArray(data) ? data : (data.payload || data.data || []);
        }
    });

    const error = fetchError ? 'Kiracılar yüklenirken bir hata oluştu.' : null;

    const filteredTenants = (tenants as Tenant[]).filter(tenant => {
        const isArchived = tenant.is_archived === true || tenant.is_archived === 1;
        const matchesTab = activeTab === 'active' ? !isArchived : isArchived;

        const name = (tenant.tenant_name || '').toLowerCase();
        const surname = (tenant.tenant_surname || '').toLowerCase();
        const address = (tenant.tenant_address || '').toLowerCase();
        const matchesSearch = name.includes(searchQuery.toLowerCase()) ||
            surname.includes(searchQuery.toLowerCase()) ||
            address.includes(searchQuery.toLowerCase());

        return matchesTab && matchesSearch;
    });


    return (
        <div className="space-y-8 pb-20">
            {/* Page Header */}
            <div>
                <h2 className="text-2xl font-bold text-app-surface-onLight dark:text-white">Kiracılar</h2>
                <p className="text-sm text-app-light-muted dark:text-white/40 mt-1">Mülklerinizdeki tüm kiracıları listeleyin ve yönetin</p>
            </div>

            {/* Right Sidebar via Portal */}
            {portalTarget && createPortal(
                <aside className={cn(
                    "w-[300px] flex-shrink-0 h-full overflow-y-auto flex flex-col",
                    "bg-white dark:bg-[#0F1117]",
                    "border-l border-black/[0.08] dark:border-white/[0.08]",
                    "pt-6 px-3"
                )}>
                    <p className="text-[10px] font-bold text-app-light-muted dark:text-white/20 uppercase px-3 mb-4">Kiracı Yönetimi</p>

                    {/* ── Action Buttons ───────────────────────── */}
                    <div className="px-2 mb-6">
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-app-primary hover:bg-app-primary/5 transition-all duration-200 text-left group"
                        >
                            <div className="w-6 h-6 rounded-xl bg-app-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Plus className="w-3.5 h-3.5" />
                            </div>
                            <span className="font-medium">Yeni Kiracı Ekle</span>
                        </button>
                    </div>

                    <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 mb-4" />

                    <p className="text-[10px] font-bold text-app-light-muted dark:text-white/20 uppercase px-3 mb-3">Filtreleme</p>

                    <div className="px-2 mb-6 space-y-4">
                        {/* Search Input */}
                        <div className="relative group">
                            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-app-light-muted/40 dark:text-white/20 group-focus-within:text-app-primary transition-colors" />
                            <input
                                type="text"
                                placeholder="Kiracı veya adres ara..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.05] dark:border-white/[0.05] rounded-full py-2.5 pl-10 pr-4 text-[13px] outline-none focus:border-app-primary/40 transition-all placeholder:text-app-light-muted/40 dark:placeholder:text-white/10"
                            />
                        </div>

                        {/* Tabs / Filter Buttons */}
                        <div className="flex flex-col gap-1">
                            <button
                                onClick={() => setActiveTab('active')}
                                className={cn(
                                    "cursor-pointer flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] transition-all duration-200",
                                    activeTab === 'active'
                                        ? "bg-app-primary/5 text-app-primary font-medium"
                                        : "text-app-light-muted dark:text-white/40 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]"
                                )}
                            >
                                <Users2 className="w-5 h-5" />
                                <span>Aktif Kiracılar</span>
                            </button>
                            <button
                                onClick={() => setActiveTab('archived')}
                                className={cn(
                                    "cursor-pointer flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] transition-all duration-200",
                                    activeTab === 'archived'
                                        ? "bg-app-primary/5 text-app-primary font-medium"
                                        : "text-app-light-muted dark:text-white/40 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]"
                                )}
                            >
                                <Archive className="w-5 h-5" />
                                <span>Arşivlenenler</span>
                            </button>
                        </div>
                    </div>
                </aside>,
                portalTarget
            )}



            {error && (
                <div className="p-4 bg-red-400/10 border border-red-400/20 rounded-2xl flex items-center gap-3 text-red-400 text-sm mx-2">
                    <Users2 className="w-5 h-5" />
                    {error}
                </div>
            )}

            {/* Tenants Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 px-2 relative">
                {loading ? (
                    [...Array(6)].map((_, i) => <TenantCardSkeleton key={i} />)
                ) : (
                    <AnimatePresence mode="popLayout">
                        {filteredTenants.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="col-span-full py-20 text-center flex flex-col items-center gap-4 text-app-light-muted dark:text-white/20"
                            >
                                <Users2 className="w-12 h-12 opacity-50" />
                                <p className="text-sm">Kiracı bulunamadı</p>
                            </motion.div>
                        ) : filteredTenants.map((tenant, i) => (
                            <TenantCard key={`${tenant.tenant_id}-${i}`} tenant={tenant} index={i} />
                        ))}
                    </AnimatePresence>
                )}
            </div>

            <TenantFormModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
            />
        </div>
    );
}
