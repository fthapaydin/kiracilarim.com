import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users2,
    Plus,
    Search,
    Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { dashboardService } from '@/features/dashboard/service';
import { Tenant } from './types';
import { TenantCard } from './components/TenantCard';
import { TenantFormModal } from '@/components/shared/TenantFormModal';
import { useQuery } from '@tanstack/react-query';

export default function TenantsPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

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

    if (loading) {
        return (
            <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-10 h-10 text-app-primary animate-spin" />
                <p className="text-app-light-muted dark:text-white/40 text-sm animate-pulse ">Kiracılar Yükleniyor...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-20">

            {/* Tab Navigation & Page Actions */}
            <div className="sticky top-0 z-20 -mx-8 sm:-mx-10 px-8 sm:px-10 bg-white/90 dark:bg-[#0F1117]/90 backdrop-blur-2xl border-b border-app-light-border dark:border-app-dark-border py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors duration-500">
                {/* Tabs */}
                <div className="flex p-1 bg-app-light-variant dark:bg-app-dark-variant/40 rounded-2xl border border-app-light-border dark:border-app-dark-border relative w-full sm:w-auto">
                    {(['active', 'archived'] as const).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={cn(
                                "flex-1 sm:px-10 py-2.5 text-sm font-medium rounded-xl transition-all duration-300 relative cursor-pointer",
                                activeTab === tab ? "text-white" : "text-app-light-subtle dark:text-app-dark-muted hover:text-app-primary"
                            )}
                        >
                            {activeTab === tab && (
                                <motion.div
                                    layoutId="tenants-tab-indicator"
                                    className="absolute inset-0 rounded-xl shadow-lg shadow-app-primary/20"
                                    style={{ backgroundColor: '#1DA1F2' }}
                                    transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                                />
                            )}
                            <span className="relative z-10 tracking-normal">{tab === 'active' ? 'Aktif' : 'Arşiv'}</span>
                        </button>
                    ))}
                </div>

                {/* Search & Actions */}
                <div className='flex items-center gap-3 w-full sm:w-auto'>
                    <div className="relative group flex-1 sm:w-[300px]">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-app-light-subtle dark:text-app-dark-subtle group-focus-within:text-app-primary transition-colors" />
                        <input
                            type="text"
                            placeholder="Kiracı veya adres ara..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-app-light-variant dark:bg-app-dark-variant/50 border border-app-light-border dark:border-app-dark-border rounded-2xl py-3 pl-11 pr-4 text-[14px] outline-none focus:border-app-primary dark:focus:border-app-primary focus:ring-4 focus:ring-app-primary/5 transition-all placeholder:text-app-light-muted dark:placeholder:text-app-dark-muted text-app-surface-onLight dark:text-app-surface-onDark font-normal"
                        />
                    </div>

                    <button 
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center justify-center gap-2 px-5 py-3 cursor-pointer bg-app-primary text-white rounded-2xl text-[14px] font-medium hover:opacity-90 transition-all active:scale-95 shadow-xl shadow-app-primary/20 flex-shrink-0 group"
                    >
                        <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                        <span className="hidden sm:inline-block">Yeni Ekle</span>
                    </button>
                </div>
            </div>



            {error && (
                <div className="p-4 bg-red-400/10 border border-red-400/20 rounded-2xl flex items-center gap-3 text-red-400 text-sm mx-2">
                    <Users2 className="w-5 h-5" />
                    {error}
                </div>
            )}

            {/* Tenants Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 px-2 relative">
                <AnimatePresence mode="popLayout">
                    {filteredTenants.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="col-span-full py-20 text-center flex flex-col items-center gap-4 text-app-light-muted dark:text-white/20"
                        >
                            <Users2 className="w-12 h-12 opacity-50" />
                            <p className="text-sm font-medium tracking-normal">Kiracı bulunamadı</p>
                        </motion.div>
                    ) : filteredTenants.map((tenant, i) => (
                        <TenantCard key={`${tenant.tenant_id}-${i}`} tenant={tenant} index={i} />
                    ))}
                </AnimatePresence>
            </div>

            <TenantFormModal 
                isOpen={isAddModalOpen} 
                onClose={() => setIsAddModalOpen(false)} 
            />
        </div>
    );
}
