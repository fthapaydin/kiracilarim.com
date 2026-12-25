import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Users2,
    Check,
    ChevronRight,
    AlertCircle,
    Loader2,
    Zap
} from 'lucide-react';
import { useToast } from '@/components/Toast';
import { cn } from '@/lib/utils';
import { dashboardService } from '@/features/dashboard/service';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/features/auth/service';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { setConfig } from '@/features/auth';
import { formatCurrency } from '@/utils/format';
import { subscriptionService } from '@/features/subscription/service';

export const TenantLockOverlay: React.FC = () => {
    const dispatch = useAppDispatch();
    const queryClient = useQueryClient();
    const { showToast } = useToast();
    const { config } = useAppSelector((state) => state.auth);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);

    // The plan list only holds plans on sale, so the free plan's limit comes from here.
    const { data: subscription } = useQuery({
        queryKey: ['current-subscription'],
        queryFn: subscriptionService.getCurrentSubscription,
    });

    // 0 = unlimited (or not loaded yet).
    const maxTenants = Math.max(0, Number(subscription?.max_tenants) || 0);

    const { data: allTenants = [], isLoading } = useQuery({
        queryKey: ['tenants-all'],
        queryFn: async () => {
            return dashboardService.getTenants();
        }
    });

    const tenants = allTenants.filter(
        (t) => !(t.is_archived === true || t.is_archived === 1)
    );

    const mutation = useMutation({
        mutationFn: (ids: number[]) => dashboardService.manageTenantLock(ids),
        onSuccess: async () => {
            // Re-fetch config to remove overlay
            const configResponse = await authService.getConfig();
            if (configResponse.success) {
                dispatch(setConfig(configResponse.payload));
            }
            queryClient.invalidateQueries({ queryKey: ['stats'] });
            queryClient.invalidateQueries({ queryKey: ['tenants'] });
        },
        onError: (err: any) => {
            showToast(err?.response?.data?.message || err?.message || 'Seçim kaydedilemedi. Tekrar deneyin.', 'error');
        }
    });

    const toggleTenant = (id: number) => {
        setSelectedIds(prev => {
            if (prev.includes(id)) {
                return prev.filter(i => i !== id);
            }
            if (maxTenants > 0 && prev.length >= maxTenants) {
                return prev;
            }
            return [...prev, id];
        });
    };

    const handleConfirm = () => {
        if (selectedIds.length === 0) return;
        mutation.mutate(selectedIds);
    };

    return (
        <div className="fixed inset-0 z-[9999] bg-white dark:bg-[#0F1117] flex flex-col overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-app-primary/[0.05] blur-[120px] rounded-full pointer-events-none -z-10" />
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/[0.03] blur-[100px] rounded-full pointer-events-none -z-10" />

            {/* Header Section */}
            <header className="px-8 py-10 sm:px-12 sm:py-14 border-b border-black/[0.03] dark:border-white/[0.03] flex-shrink-0">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-8">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 shadow-xl shadow-amber-500/10">
                                <Zap className="w-6 h-6" />
                            </div>
                            <span className="text-[14px] text-amber-600 dark:text-amber-500">Hesabınız için Yeni Plan Seçin</span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-app-surface-onLight dark:text-white tracking-tight">
                            Deneme Süreniz <span className="text-app-primary">Sona Erdi</span>
                        </h2>
                        <p className="text-app-light-muted dark:text-white/40 max-w-2xl text-base sm:text-lg leading-relaxed">
                            <span className="font-bold text-app-surface-onLight dark:text-white">{config?.subscription?.active_subscription?.name || "Ücretsiz plan"}</span> limitleriniz dahilinde yönetmeye devam etmek istediğiniz {maxTenants > 0 && <span className="text-app-primary font-bold">en fazla {maxTenants}</span>} kiracıyı seçmeniz gerekiyor.
                            Daha fazla kiracı yönetmek isterseniz dilediğiniz zaman üst pakete geçiş yapabilirsiniz.
                        </p>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                        <div className="px-4 py-2 rounded-2xl bg-app-primary/5 border border-app-primary/10">
                            <span className="text-[13px] font-semibold text-app-primary">
                                {maxTenants > 0 ? `${selectedIds.length} / ${maxTenants}` : selectedIds.length} Kiracı Seçildi
                            </span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Content Area */}
            <main className="flex-1 overflow-y-auto custom-scrollbar px-8 py-8 sm:px-12">
                <div className="max-w-7xl mx-auto">
                    {isLoading ? (
                        <div className="h-64 flex flex-col items-center justify-center gap-4">
                            <Loader2 className="w-10 h-10 animate-spin text-app-primary" />
                            <p className="text-sm text-app-light-muted dark:text-white/20">Kiracı listeniz yükleniyor...</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {tenants.map((tenant: any, i: number) => {
                                const isSelected = selectedIds.includes(tenant.tenant_id);
                                return (
                                    <motion.div
                                        key={tenant.tenant_id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.03 }}
                                        onClick={() => toggleTenant(tenant.tenant_id)}
                                        className={cn(
                                            "group relative flex flex-col gap-6 p-7 rounded-[32px] cursor-pointer transition-all duration-500 border-2",
                                            isSelected
                                                ? "bg-app-primary/[0.03] border-app-primary dark:bg-app-primary/[0.05]"
                                                : "bg-white dark:bg-white/[0.02] border-transparent hover:border-black/[0.05] dark:hover:border-white/[0.08] shadow-sm hover:shadow-xl dark:shadow-none"
                                        )}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className={cn(
                                                "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500",
                                                isSelected ? "bg-app-primary text-white shadow-lg shadow-app-primary/30" : "bg-black/[0.04] dark:bg-white/[0.04] text-app-light-muted"
                                            )}>
                                                {isSelected ? <Check className="w-7 h-7" /> : <Users2 className="w-7 h-7" />}
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[18px] font-bold text-app-surface-onLight dark:text-white" data-sr-mask>{formatCurrency(tenant.rent_amount)}</p>
                                                <p className="text-[11px] text-app-light-muted dark:text-white/30  mt-1">Aylık Kira</p>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <h4 data-sr-mask className={cn(
                                                "text-xl font-bold truncate transition-colors",
                                                isSelected ? "text-app-primary" : "text-app-surface-onLight dark:text-white"
                                            )}>
                                                {tenant.tenant_name} {tenant.tenant_surname}
                                            </h4>
                                            <div className="flex items-center gap-2 text-app-light-muted dark:text-white/30 text-sm">
                                                <div className="w-1 h-1 rounded-full bg-current" />
                                                <span data-sr-mask={tenant.tenant_address ? '' : undefined} className="truncate">{tenant.tenant_address}</span>
                                            </div>
                                        </div>

                                        {isSelected && (
                                            <motion.div
                                                layoutId={`active-indicator-${tenant.tenant_id}`}
                                                className="absolute -top-3 -right-3 w-8 h-8 bg-app-primary text-white rounded-full flex items-center justify-center shadow-lg border-4 border-white dark:border-[#0F1117]"
                                            >
                                                <Check className="w-4 h-4" />
                                            </motion.div>
                                        )}
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>

            {/* Sticky Action Footer */}
            <footer className="p-8 sm:px-12 sm:py-10 border-t border-black/[0.03] dark:border-white/[0.03] bg-white/80 dark:bg-[#0F1117]/80 backdrop-blur-xl flex-shrink-0">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <div className="flex -space-x-3">
                            {tenants.slice(0, 3).map((t: any, i: number) => (
                                <div key={i} className="w-10 h-10 rounded-full border-2 border-white dark:border-[#0F1117] bg-app-primary/10 flex items-center justify-center text-[10px] font-bold text-app-primary uppercase">
                                    {t.tenant_name[0]}
                                </div>
                            ))}
                            {tenants.length > 3 && (
                                <div className="w-10 h-10 rounded-full border-2 border-white dark:border-[#0F1117] bg-black/5 dark:bg-white/5 flex items-center justify-center text-[10px] font-bold text-app-light-muted">
                                    +{tenants.length - 3}
                                </div>
                            )}
                        </div>
                        <p className="text-sm text-app-light-muted dark:text-white/40">
                            Toplam <span className="font-bold text-app-surface-onLight dark:text-white">{tenants.length}</span> kiracı arasından seçim yapıyorsunuz.
                        </p>
                    </div>

                    <div className="flex items-center gap-6 w-full sm:w-auto">
                        {selectedIds.length === 0 && (
                            <p className="text-[13px] text-red-500 font-medium flex items-center gap-2 animate-pulse">
                                <AlertCircle className="w-4 h-4" />
                                En az bir kiracı seçmelisiniz
                            </p>
                        )}
                        <button
                            onClick={handleConfirm}
                            disabled={selectedIds.length === 0 || mutation.isPending}
                            className={cn(
                                "cursor-pointer min-w-[240px] px-8 py-4 rounded-[20px] font-medium text-lg transition-all duration-500 flex items-center justify-center gap-3",
                                selectedIds.length > 0
                                    ? "bg-app-primary text-white shadow-2xl shadow-app-primary/30 hover:scale-[1.05] active:scale-[0.95]"
                                    : "bg-black/5 dark:bg-white/5 text-app-light-muted cursor-not-allowed"
                            )}
                        >
                            {mutation.isPending ? (
                                <Loader2 className="w-6 h-6 animate-spin" />
                            ) : (
                                <>
                                    <span>Seçimi Onayla</span>
                                    <ChevronRight className="w-6 h-6" />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </footer>
        </div>
    );
};
