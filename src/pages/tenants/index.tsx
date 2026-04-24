import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users2,
    Plus,
    Search,
    Filter,
    MoreHorizontal,
    Loader2,
    AlertCircle,
    Building2,
    Home as HomeIcon,
    MapPin,
    Calendar,
    ChevronRight,
    PlayCircle,
    TrendingUp,
    CheckCircle2,
    ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { dashboardService } from '@/features/dashboard/service';

interface Tenant {
    id: number;
    name?: string;
    tenant_name?: string;
    surname?: string;
    tenant_surname?: string;
    address?: string;
    tenant_address?: string;
    rent_amount: string | number;
    deposit_amount: string | number;
    start_date: string;
    contract_duration: number;
    type: number;
    is_archived?: boolean | number;
    locked?: boolean | number;
    is_locked?: boolean | number;
    payments?: any[];
}

const getPropertyType = (type: number) => {
    switch (type) {
        case 1: return { label: 'Konut', icon: HomeIcon, color: 'text-sky-400', bg: 'bg-sky-400/10' };
        case 2: return { label: 'İşyeri', icon: Building2, color: 'text-fuchsia-400', bg: 'bg-fuchsia-400/10' };
        default: return { label: 'Diğer', icon: Building2, color: 'text-slate-400', bg: 'bg-slate-400/10' };
    }
};

export default function TenantsPage() {
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');

    useEffect(() => {
        const fetchTenants = async () => {
            try {
                setLoading(true);
                const data = await dashboardService.getTenants();
                const tenantList = Array.isArray(data) ? data : (data.payload || data.data || []);
                setTenants(tenantList);
                setError(null);
            } catch (err) {
                console.error('Fetch tenants error:', err);
                setError('Kiracılar yüklenirken bir hata oluştu.');
            } finally {
                setLoading(false);
            }
        };

        fetchTenants();
    }, []);

    const filteredTenants = tenants.filter(tenant => {
        const isArchived = tenant.is_archived === true || tenant.is_archived === 1;
        const matchesTab = activeTab === 'active' ? !isArchived : isArchived;

        const name = (tenant.name || tenant.tenant_name || '').toLowerCase();
        const surname = (tenant.surname || tenant.tenant_surname || '').toLowerCase();
        const address = (tenant.address || tenant.tenant_address || '').toLowerCase();
        const matchesSearch = name.includes(searchQuery.toLowerCase()) ||
            surname.includes(searchQuery.toLowerCase()) ||
            address.includes(searchQuery.toLowerCase());

        return matchesTab && matchesSearch;
    });

    if (loading) {
        return (
            <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-10 h-10 text-[#1DA1F2] animate-spin" />
                <p className="text-app-light-muted dark:text-white/40 text-sm font-medium animate-pulse">Kiracı listesi hazırlanıyor...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-20">
            {/* Mobile-Style Header */}
            <div className="flex items-center justify-between px-2">
                <h1 className="text-xl font-medium text-app-surface-onLight dark:text-white tracking-tight">Kiracılarım</h1>
                <div className="flex items-center gap-2">
                    <button className="p-2.5 rounded-xl bg-app-light-variant dark:bg-white/5 border border-app-light-border dark:border-white/5 text-app-primary hover:bg-app-light-border dark:hover:bg-white/10 transition-all">
                        <Search className="w-5 h-5" />
                    </button>
                    <button className="p-2.5 rounded-xl bg-app-primary text-white shadow-lg shadow-app-primary/20 hover:scale-105 transition-all">
                        <Plus className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Tab Navigation (Matches Mobile StickyTabBar) */}
            <div className="sticky top-0 z-20 -mx-4 px-4 bg-app-surface-light/80 dark:bg-[#0F1117]/80 backdrop-blur-xl border-b border-app-light-border dark:border-white/5">
                <div className="flex gap-8">
                    <button
                        onClick={() => setActiveTab('active')}
                        className={cn(
                            "py-4 text-sm font-medium transition-all relative",
                            activeTab === 'active' ? "text-[#1DA1F2]" : "text-app-light-muted dark:text-white/40 hover:text-app-surface-onLight dark:hover:text-white"
                        )}
                    >
                        Aktif
                        {activeTab === 'active' && (
                            <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1DA1F2]" />
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('archived')}
                        className={cn(
                            "py-4 text-sm font-medium transition-all relative",
                            activeTab === 'archived' ? "text-[#1DA1F2]" : "text-app-light-muted dark:text-white/40 hover:text-app-surface-onLight dark:hover:text-white"
                        )}
                    >
                        Arşiv
                        {activeTab === 'archived' && (
                            <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1DA1F2]" />
                        )}
                    </button>
                </div>
            </div>

            {/* Search Input (Always visible for better UX) */}
            <div className="relative group px-2">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-app-light-muted dark:text-white/20 group-focus-within:text-app-primary transition-colors" />
                <input
                    type="text"
                    placeholder="Kiracı veya adres ara..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-app-light-variant dark:bg-white/5 border border-app-light-border dark:border-white/5 rounded-2xl py-3 pl-12 pr-4 text-sm outline-none focus:border-app-primary/30 transition-all placeholder:text-app-light-muted dark:placeholder:text-white/10 text-app-surface-onLight dark:text-white font-normal"
                />
            </div>

            {/* Tenant Cards Grid (Matches TenantDashboardCard) */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 px-2">
                <AnimatePresence mode="popLayout">
                    {filteredTenants.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="col-span-full py-20 text-center flex flex-col items-center gap-4 text-app-light-muted dark:text-white/20"
                        >
                            <Users2 className="w-12 h-12 opacity-50" />
                            <p className="text-sm font-medium tracking-tight">Kiracı bulunamadı</p>
                        </motion.div>
                    ) : filteredTenants.map((tenant, i) => (
                        <TenantCard key={tenant.id} tenant={tenant} index={i} />
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}

function TenantCard({ tenant, index }: { tenant: Tenant, index: number }) {
    const isBusiness = tenant.type === 2;
    const propType = getPropertyType(tenant.type);
    const accentColor = isBusiness ? 'text-fuchsia-400' : 'text-sky-400';
    const accentBg = isBusiness ? 'bg-fuchsia-400/10' : 'bg-sky-400/10';
    const isLocked = tenant.locked || tenant.is_locked;

    const name = tenant.name || tenant.tenant_name || '';
    const surname = tenant.surname || tenant.tenant_surname || '';
    const address = tenant.address || tenant.tenant_address || 'Adres girilmedi';
    const rentAmount = typeof tenant.rent_amount === 'string' ? parseFloat(tenant.rent_amount) : tenant.rent_amount;

    // Payment Progress Calculation
    const totalMonths = tenant.contract_duration > 0 ? tenant.contract_duration : 12;
    const paidMonths = (tenant.payments || []).filter(p =>
        p.is_paid === true ||
        p.is_paid === 1 ||
        p.isPaid === true ||
        (p.paid_amount || p.paidAmount || 0) >= (p.amount || 0)
    ).length;
    const progress = Math.min(paidMonths / totalMonths, 1);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: (index % 10) * 0.05 }}
            className="group relative"
        >
            <div className={cn(
                "bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl overflow-hidden hover:border-app-light-border dark:hover:border-white/10 transition-all active:scale-[0.98] cursor-pointer shadow-sm dark:shadow-none",
                isLocked && "relative"
            )}>
                {/* Lock Overlay */}
                {isLocked && (
                    <div className="absolute inset-0 z-10 backdrop-blur-[4px] bg-[#0F1117]/20 flex items-center justify-center">
                        <div className="bg-app-light-elevated/90 dark:bg-[#161922]/90 border border-app-light-border dark:border-white/10 rounded-xl px-4 py-2 flex items-center gap-3 shadow-2xl">
                            <PlayCircle className="w-5 h-5 text-[#1DA1F2]" />
                            <span className="text-xs font-medium text-app-surface-onLight dark:text-white">Reklam İzle & Aç</span>
                        </div>
                    </div>
                )}

                <div className={cn("transition-all", isLocked && "opacity-20")}>
                    {/* Top Identity */}
                    <div className="p-4 flex items-center gap-3">
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center font-medium text-sm", accentBg, accentColor)}>
                            {name?.[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-medium text-app-surface-onLight dark:text-white truncate">{name} {surname}</h3>
                            <p className="text-[11px] text-app-light-muted dark:text-white/40 truncate mt-0.5">{address}</p>
                        </div>
                        <div className={cn("px-2 py-1 rounded-md flex items-center gap-1.5", accentBg)}>
                            <propType.icon className={cn("w-3 h-3 opacity-70", accentColor)} />
                            <span className={cn("text-[10px] font-medium uppercase tracking-[0.05em]", accentColor)}>{propType.label}</span>
                        </div>
                    </div>

                    <div className="h-[1px] bg-app-light-border dark:bg-white/5" />

                    {/* Bottom Metrics */}
                    <div className="p-4 flex items-center justify-between">
                        {/* Rent */}
                        <div className="flex-1">
                            <p className="text-[10px] text-app-light-muted dark:text-white/20 tracking-[0.15em] font-medium uppercase leading-none">Aylık Kira</p>
                            <p className="text-sm font-medium text-app-surface-onLight dark:text-white mt-1.5 tracking-tight">₺{rentAmount.toLocaleString('tr-TR')}</p>
                        </div>

                        <div className="w-[1px] h-8 bg-app-light-border dark:bg-white/5 mx-3" />

                        {/* Payment */}
                        <div className="flex-[1.2] flex items-center gap-2">
                            <div className="flex-1 min-w-0">
                                <p className="text-[10px] text-app-light-muted dark:text-white/20 tracking-[0.15em] font-medium uppercase leading-none">Ödeme Dönemi</p>
                                <p className="text-sm font-medium text-app-surface-onLight dark:text-white mt-1.5 truncate tracking-tight">
                                    {paidMonths}/{totalMonths} Ay
                                </p>
                            </div>
                            {/* Progress Circle */}
                            <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
                                <svg className="w-full h-full -rotate-90">
                                    <circle cx="16" cy="16" r="14" className="stroke-app-light-border dark:stroke-white/5 fill-none" strokeWidth="2.5" />
                                    <circle
                                        cx="16" cy="16" r="14"
                                        className={cn("fill-none transition-all duration-1000", accentColor)}
                                        stroke="currentColor"
                                        strokeWidth="2.5"
                                        strokeDasharray={2 * Math.PI * 14}
                                        strokeDashoffset={2 * Math.PI * 14 * (1 - progress)}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <span className={cn("absolute text-[8px] font-medium", accentColor)}>%{Math.round(progress * 100)}</span>
                            </div>
                        </div>

                        <div className="w-[1px] h-8 bg-app-light-border dark:bg-white/5 mx-3" />

                        {/* Property Type */}
                        <div className="flex-1">
                            <p className="text-[10px] text-app-light-muted dark:text-white/20 tracking-[0.15em] font-medium uppercase leading-none">Mülk Tipi</p>
                            <p className="text-sm font-medium text-app-surface-onLight dark:text-white mt-1.5 truncate tracking-tight">{isBusiness ? 'İşyeri' : 'Konut'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
