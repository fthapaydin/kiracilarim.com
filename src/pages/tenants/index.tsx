import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users2,
    Plus,
    Archive,
    Search as SearchIcon,
    Filter,
    ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { dashboardService } from '@/features/dashboard/service';
import { Tenant } from './types';
import { TenantCard } from './components/TenantCard';
import { TenantFormModal } from '@/components/shared/TenantFormModal';
import { useQuery } from '@tanstack/react-query';
import { TenantCardSkeleton } from './components/TenantCardSkeleton';
import { createPortal } from 'react-dom';
import { usePageTitle, usePortalTarget } from '@/hooks';

export default function TenantsPage() {
    usePageTitle("Kiracılarım");
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
    const portalTarget = usePortalTarget();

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

    const SidebarContent = (
        <aside className={cn(
            "w-full lg:w-[300px] flex-shrink-0 h-full overflow-y-auto flex flex-col",
            "bg-white dark:bg-[#0F1117]",
            "lg:border-l lg:border-black/[0.08] lg:dark:border-white/[0.08]",
            "pt-6 px-3"
        )}>
            <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-4 tracking-wider">Kiracı Yönetimi</p>

            {/* ── Action Buttons ───────────────────────── */}
            <div className="px-2 mb-6">
                <button
                    onClick={() => { setIsAddModalOpen(true); setIsMobileDrawerOpen(false); }}
                    className="cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-app-primary hover:bg-app-primary/5 transition-all duration-200 text-left group"
                >
                    <div className="w-6 h-6 rounded-xl bg-app-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Plus className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-medium">Yeni Kiracı Ekle</span>
                </button>
            </div>

            <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 mb-4" />

            <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3 tracking-wider">Filtreleme</p>

            <div className="px-2 mb-6 space-y-4">
                {/* Search Input */}
                <div className="relative group">
                    <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-app-light-muted/40 dark:text-white/20 group-focus-within:text-app-primary transition-colors" />
                    <input
                        type="text"
                        placeholder="Kiracı veya adres ara..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-black/[0.02] dark:bg-white/[0.02] border border-black/[0.05] dark:border-white/[0.05] rounded-full py-2.5 pl-10 pr-4 text-[13px] outline-none focus:border-app-primary/40 transition-all placeholder:text-app-light-muted/40 dark:placeholder:text-white/10 font-normal"
                    />
                </div>

                {/* Tabs / Filter Buttons */}
                <div className="flex flex-col gap-1">
                    <button
                        onClick={() => { setActiveTab('active'); setIsMobileDrawerOpen(false); }}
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
                        onClick={() => { setActiveTab('archived'); setIsMobileDrawerOpen(false); }}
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
        </aside>
    );

    return (
        <div className="space-y-8 pb-32">
            {/* Page Header */}
            <div className="px-2">
                <h2 className="text-2xl font-medium text-app-surface-onLight dark:text-white tracking-tight">Kiracılar</h2>
                <p className="text-[13px] text-app-light-muted dark:text-white/30 mt-1 font-normal">Mülklerinizdeki tüm kiracıları listeleyin ve yönetin</p>
            </div>

            {/* Mobile Drawer Trigger (FAB) */}
            <div className="lg:hidden fixed bottom-10 right-6 z-[60]">
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsMobileDrawerOpen(true)}
                    className="w-14 h-14 rounded-full bg-app-primary text-white shadow-[0_12px_30px_-6px_rgba(var(--color-app-primary-rgb),0.5)] flex items-center justify-center border border-white/10"
                >
                    <Filter className="w-6 h-6" />
                </motion.button>
            </div>

            {/* Mobile Drawer (Side) */}
            <AnimatePresence>
                {isMobileDrawerOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileDrawerOpen(false)}
                            className="fixed m-0 inset-0 bg-[#0F1117]/60 backdrop-blur-sm z-[110] lg:hidden"
                        />
                        <motion.div
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ type: "spring", damping: 30, stiffness: 300 }}
                            className="fixed m-0 inset-y-0 right-0 w-[280px] bg-white dark:bg-[#0F1117] z-[200] lg:hidden flex flex-col shadow-2xl border-l border-black/[0.05] dark:border-white/[0.05]"
                        >
                            <div className="flex justify-end p-4">
                                <button
                                    onClick={() => setIsMobileDrawerOpen(false)}
                                    className="p-2 rounded-full bg-black/5 dark:bg-white/5 text-app-light-muted"
                                >
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="flex-1 overflow-y-auto">
                                {SidebarContent}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Desktop Sidebar via Portal */}
            {portalTarget && window.innerWidth >= 1024 && createPortal(
                SidebarContent,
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
