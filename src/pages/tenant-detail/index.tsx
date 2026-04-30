import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Wallet,
    User,
    FileText,
    Loader2,
    Info,
    CreditCard,
    LucideIcon,
    Trash2,
    Eye,
    UploadCloud,
    Archive,
    RefreshCcw,
    Check,
    CheckCircle2,
    Clock,
    X
} from 'lucide-react';
import { LiaUserEditSolid } from "react-icons/lia";

import { dashboardService } from '@/features/dashboard/service';
import { useAppDispatch, usePageTitle } from '@/hooks';
import { setHeaderTitle, setShowBackButton, resetHeader, setHeaderLoading } from '@/features/ui';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { Payment, TenantDetail } from './types';
import { cn } from '@/lib/utils';
import { ConfirmModal } from '@/components/ConfirmModal';
import { PaymentUpdateModal } from './components/PaymentUpdateModal';
import { TenantFormModal } from '@/components/shared/TenantFormModal';
import { formatCurrency, formatDate } from '@/utils/format';
import { formatPhoneNumber } from '@/lib/utils';
import { DetailStatCard, DetailStatCardSkeleton } from './components/DetailStatCard';
import { getPropertyType } from '@/utils/property';

// Local Components for Mobile Parity
const MobileInfoSection = ({ title, icon: Icon, children }: { title: string, icon: LucideIcon, children: React.ReactNode }) => (
    <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-5 shadow-sm dark:shadow-none space-y-5 transition-all hover:border-app-primary/10">
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-app-primary/10 flex items-center justify-center text-app-primary">
                <Icon className="w-4 h-4" />
            </div>
            <h3 className="text-base text-app-surface-onLight dark:text-white">{title}</h3>
        </div>
        <div className="space-y-4">
            {children}
        </div>
    </div>
);

const MobileInfoRow = ({ label, value }: { label: string, value: string | number }) => (
    <div className="flex items-center justify-between group py-1 pb-3 last:pb-0">
        <span className="text-sm text-app-light-muted dark:text-white/40 font-medium">{label}</span>
        <span className="text-sm font-medium text-app-surface-onLight dark:text-white text-right">{value}</span>
    </div>
);

export default function TenantDetailPage() {
    usePageTitle("Kiracı Detayı");
    const { id } = useParams<{ id: string }>();
    const dispatch = useAppDispatch();
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState<'info' | 'payments' | 'files'>('info');
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [portalTarget, setPortalTarget] = useState<Element | null>(null);

    // Modal State
    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        confirmText?: string;
        cancelText?: string;
        isDanger?: boolean;
        onConfirm: () => void;
    }>({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => { }
    });

    const fileInputRef = useRef<HTMLInputElement>(null);

    const {
        data: tenant = null,
        isLoading: loading,
    } = useQuery<TenantDetail | null>({
        queryKey: ['tenant', id],
        queryFn: async () => {
            if (!id) return null;
            return dashboardService.getTenantDetails(id);
        },
        enabled: !!id,
    });

    const updatePaymentMutation = useMutation({
        mutationFn: ({ paymentId, isPaid, paidAmount }: { paymentId: number, isPaid: boolean, paidAmount: number }) =>
            dashboardService.updatePaymentStatus(paymentId, isPaid, paidAmount),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tenant', id] });
            queryClient.invalidateQueries({ queryKey: ['tenants'] });
            queryClient.invalidateQueries({ queryKey: ['stats'] });
            setSelectedPayment(null);
        }
    });

    const bulkUpdateMutation = useMutation({
        mutationFn: ({ ids, isPaid, paidAmount }: { ids: number[], isPaid: boolean, paidAmount?: number }) =>
            dashboardService.bulkUpdatePayments(ids, isPaid, paidAmount),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tenant', id] });
            queryClient.invalidateQueries({ queryKey: ['stats'] });
            setIsSelectionMode(false);
            setSelectedIds(new Set());
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
        },
        onError: () => {
            setConfirmModal({
                isOpen: true,
                title: 'Hata',
                message: 'Toplu güncelleme sırasında bir hata oluştu.',
                onConfirm: () => setConfirmModal(prev => ({ ...prev, isOpen: false }))
            });
        }
    });

    const handleToggleSelection = (paymentId: number) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (next.has(paymentId)) next.delete(paymentId);
            else next.add(paymentId);
            return next;
        });
    };

    const handleBulkConfirm = () => {
        if (selectedIds.size === 0) return;
        const firstId = Array.from(selectedIds)[0];
        const firstPayment = tenant?.payments.find(p => p.payment_id === firstId);
        const paidAmount = firstPayment ? Number(firstPayment.amount) : undefined;
        bulkUpdateMutation.mutate({ ids: Array.from(selectedIds), isPaid: true, paidAmount });
    };

    const handleBulkUpdateClick = () => {
        setConfirmModal({
            isOpen: true,
            title: 'Ödemeleri Tahsil Et',
            message: `Seçtiğiniz ${selectedIds.size} adet ödemeyi "Tahsil Edildi" olarak işaretlemek istediğinize emin misiniz?`,
            confirmText: 'Onayla',
            isDanger: false,
            onConfirm: handleBulkConfirm
        });
    };

    const uploadFileMutation = useMutation({
        mutationFn: (file: File) => {
            if (!id) throw new Error("Tenant ID is required");
            return dashboardService.uploadFile(id, file);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tenant', id] });
        },
        onError: (err) => {
            console.error('File upload failed:', err);
            // Replace simple alert with our modal (or toast, but modal for now)
            setConfirmModal({
                isOpen: true,
                title: 'Hata',
                message: 'Dosya yüklenirken bir hata oluştu.',
                onConfirm: () => setConfirmModal(prev => ({ ...prev, isOpen: false }))
            });
        }
    });

    const deleteFileMutation = useMutation({
        mutationFn: (fileId: number) => dashboardService.deleteFile(fileId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tenant', id] });
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
        },
        onError: (err) => {
            console.error('File delete failed:', err);
            setConfirmModal({
                isOpen: true,
                title: 'Hata',
                message: 'Dosya silinirken bir hata oluştu.',
                onConfirm: () => setConfirmModal(prev => ({ ...prev, isOpen: false }))
            });
        }
    });

    const archiveTenantMutation = useMutation({
        mutationFn: ({ tenantId, isArchived }: { tenantId: number, isArchived: boolean }) =>
            dashboardService.updateTenant(tenantId, { is_archived: isArchived }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tenant', id] });
            queryClient.invalidateQueries({ queryKey: ['tenants'] });
            queryClient.invalidateQueries({ queryKey: ['stats'] });
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
        },
        onError: (err) => {
            console.error('Archive failed:', err);
            setConfirmModal({
                isOpen: true,
                title: 'Hata',
                message: 'İşlem sırasında bir hata oluştu.',
                onConfirm: () => setConfirmModal(prev => ({ ...prev, isOpen: false }))
            });
        }
    });

    const deleteTenantMutation = useMutation({
        mutationFn: (tenantId: number) => dashboardService.deleteTenant(tenantId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tenants'] });
            queryClient.invalidateQueries({ queryKey: ['stats'] });
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
            navigate('/tenants');
        },
        onError: (err) => {
            console.error('Delete failed:', err);
            setConfirmModal({
                isOpen: true,
                title: 'Hata',
                message: 'Silme sırasında bir hata oluştu.',
                onConfirm: () => setConfirmModal(prev => ({ ...prev, isOpen: false }))
            });
        }
    });

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        uploadFileMutation.mutate(file);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleDeleteFile = (fileId: number) => {
        setConfirmModal({
            isOpen: true,
            title: 'Dosyayı Sil',
            message: 'Bu dosyayı silmek istediğinize emin misiniz?',
            confirmText: 'Sil',
            isDanger: true,
            onConfirm: () => deleteFileMutation.mutate(fileId)
        });
    };

    const handleArchiveTenant = () => {
        if (!tenant) return;
        const newStatus = !tenant.is_archived;
        const actionName = newStatus ? 'Arşivle' : 'Arşivden Çıkar';
        setConfirmModal({
            isOpen: true,
            title: actionName,
            message: `Bu kiracıyı ${actionName.toLowerCase()} istediğinize emin misiniz?`,
            confirmText: actionName,
            isDanger: false,
            onConfirm: () => archiveTenantMutation.mutate({ tenantId: tenant.tenant_id, isArchived: newStatus })
        });
    };

    const handleDeleteTenant = () => {
        if (!tenant) return;
        setConfirmModal({
            isOpen: true,
            title: 'Kiracıyı Sil',
            message: 'Bu kiracıyı ve tüm verilerini silmek istediğinize emin misiniz? Bu işlem geri alınamaz.',
            confirmText: 'Sil',
            isDanger: true,
            onConfirm: () => deleteTenantMutation.mutate(tenant.tenant_id)
        });
    };

    const handleEditClick = () => {
        setIsEditOpen(true);
    };

    useEffect(() => {
        // Show back button and spinner immediately on mount
        dispatch(setShowBackButton(true));
        dispatch(setHeaderLoading(true));
        setPortalTarget(document.getElementById('right-sidebar-portal'));
        return () => {
            dispatch(resetHeader());
        };
    }, [dispatch]);

    useEffect(() => {
        if (tenant) {
            dispatch(setHeaderTitle(`${tenant.tenant_name} ${tenant.tenant_surname}`));
            dispatch(setHeaderLoading(false));
        }
    }, [tenant, dispatch]);

    const handleUpdatePayment = async (isPaid: boolean, paidAmount: number) => {
        if (!selectedPayment || !id) return;
        updatePaymentMutation.mutate({ paymentId: selectedPayment.payment_id, isPaid, paidAmount });
    };

    const isUpdatingPayment = updatePaymentMutation.isPending;


    if (!loading && !tenant) return null;

    const paidPayments = tenant?.payments.filter(p => p.is_paid).length || 0;
    const totalPaymentsCount = tenant?.payments.length || 0;
    const paymentProgress = totalPaymentsCount > 0 ? paidPayments / totalPaymentsCount : 0;

    return (
        <div className="w-full space-y-8 pb-20">
            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-app-surface-onLight dark:text-white">Kiracı Detayı</h2>
                    <p className="text-sm text-app-light-muted dark:text-white/40 mt-1">Kiracı bilgileri, ödemeleri ve dosyaları yönetin</p>
                </div>

            </div>
            {/* Top Stat Cards - Compact */}
            <div className="grid grid-cols-3 gap-4">
                {loading || !tenant ? (
                    <>
                        <DetailStatCardSkeleton />
                        <DetailStatCardSkeleton />
                        <DetailStatCardSkeleton />
                    </>
                ) : (
                    <>
                        <DetailStatCard
                            label="Aylık Kira"
                            value={formatCurrency(tenant.rent_amount)}
                            icon="₺"
                            iconColor="text-[#2ECC71]"
                            iconBg="bg-[#2ECC71]/10"
                            index={0}
                        />
                        <DetailStatCard
                            label="Ödeme"
                            value={`${paidPayments}/${totalPaymentsCount}`}
                            icon={Wallet}
                            iconColor="text-amber-400"
                            iconBg="bg-amber-400/10"
                            progress={paymentProgress}
                            index={1}
                        />
                        <DetailStatCard
                            label="Mülk Tipi"
                            value={getPropertyType(tenant.type).label}
                            icon={getPropertyType(tenant.type).icon}
                            iconColor={getPropertyType(tenant.type).color}
                            iconBg={getPropertyType(tenant.type).bg}
                            index={2}
                        />
                    </>
                )}
            </div>

            {/* Tab Content */}
            {loading || !tenant ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-5 shadow-sm dark:shadow-none space-y-5 animate-pulse">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-black/5 dark:bg-white/[0.06]" />
                            <div className="h-4 w-28 rounded bg-black/5 dark:bg-white/[0.06]" />
                        </div>
                        <div className="space-y-4 pt-1">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="flex items-center justify-between py-1 pb-3 last:pb-0">
                                    <div className="h-3 w-20 rounded bg-black/5 dark:bg-white/[0.04]" />
                                    <div className="h-3.5 w-32 rounded bg-black/5 dark:bg-white/[0.06]" />
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-5 shadow-sm dark:shadow-none space-y-5 animate-pulse">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-black/5 dark:bg-white/[0.06]" />
                            <div className="h-4 w-32 rounded bg-black/5 dark:bg-white/[0.06]" />
                        </div>
                        <div className="space-y-4 pt-1">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="flex items-center justify-between py-1 pb-3 last:pb-0">
                                    <div className="h-3 w-24 rounded bg-black/5 dark:bg-white/[0.04]" />
                                    <div className="h-3.5 w-24 rounded bg-black/5 dark:bg-white/[0.06]" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
                <AnimatePresence mode="wait">
                    {activeTab === 'info' && (
                        <motion.div
                            key="info"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.02 }}
                            transition={{ duration: 0.3 }}
                            className="grid grid-cols-1 md:grid-cols-2 gap-4"
                        >
                            <MobileInfoSection title="Kişisel Bilgiler" icon={User}>
                                <MobileInfoRow label="Ad Soyad" value={`${tenant.tenant_name} ${tenant.tenant_surname}`} />
                                <MobileInfoRow label="Telefon" value={tenant.tenant_phone ? formatPhoneNumber(tenant.tenant_phone) : 'N/A'} />
                                <MobileInfoRow label="Adres" value={tenant.tenant_address || 'N/A'} />
                            </MobileInfoSection>

                            <MobileInfoSection title="Sözleşme Bilgileri" icon={FileText}>
                                <MobileInfoRow label="Başlangıç Tarihi" value={formatDate(tenant.start_date)} />
                                <MobileInfoRow label="Sözleşme Süresi" value={`${tenant.contract_duration} Ay`} />
                                <MobileInfoRow label="Depozito" value={formatCurrency(tenant.deposit_amount)} />
                            </MobileInfoSection>
                        </motion.div>
                    )}

                    {activeTab === 'payments' && (
                        <motion.div
                            key="payments"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.02 }}
                            transition={{ duration: 0.3 }}
                            className="space-y-4 relative"
                        >
                            {/* Bulk Action Header */}
                            {(() => {
                                const hasUnpaid = tenant.payments.some(p => !p.is_paid);
                                if (!hasUnpaid && !isSelectionMode) return null;
                                return (
                                    <div className="flex items-center justify-between px-2">
                                        <p className="text-sm font-medium text-app-light-muted dark:text-white/40">
                                            {isSelectionMode ? `${selectedIds.size} Ödeme Seçildi` : 'Toplu İşlem'}
                                        </p>
                                        <button
                                            onClick={() => {
                                                setIsSelectionMode(prev => !prev);
                                                setSelectedIds(new Set());
                                            }}
                                            className={cn(
                                                "cursor-pointer flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-colors",
                                                isSelectionMode
                                                    ? "text-red-500 hover:bg-red-500/10"
                                                    : "text-app-primary hover:bg-app-primary/10"
                                            )}
                                        >
                                            {isSelectionMode ? <X className="w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
                                            {isSelectionMode ? 'İptal' : 'Seç'}
                                        </button>
                                    </div>
                                );
                            })()}

                            {/* Payment Cards */}
                            <div className="space-y-3">
                                {[...tenant.payments]
                                    .sort((a, b) => {
                                        if (!!a.is_paid === !!b.is_paid) return a.month - b.month;
                                        return a.is_paid ? 1 : -1;
                                    })
                                    .map((payment, i) => {
                                        const isPaid = !!payment.is_paid;
                                        const canSelect = !isPaid;
                                        const isSelected = selectedIds.has(payment.payment_id);

                                        return (
                                            <motion.div
                                                key={`${payment.payment_id}-${i}`}
                                                layout
                                                initial={{ opacity: 0, y: 8 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                onClick={() => {
                                                    if (isSelectionMode) {
                                                        if (canSelect) handleToggleSelection(payment.payment_id);
                                                    } else {
                                                        setSelectedPayment(payment);
                                                    }
                                                }}
                                                onContextMenu={(e) => {
                                                    e.preventDefault();
                                                    if (!isSelectionMode && canSelect) {
                                                        setIsSelectionMode(true);
                                                        handleToggleSelection(payment.payment_id);
                                                    }
                                                }}
                                                className={cn(
                                                    "flex overflow-hidden rounded-2xl border transition-all cursor-pointer select-none",
                                                    isSelected
                                                        ? "border-app-primary bg-app-primary/5"
                                                        : "border-app-light-border dark:border-white/5 bg-app-light-elevated dark:bg-[#161922]",
                                                    isSelectionMode && !canSelect && "opacity-50 cursor-not-allowed"
                                                )}
                                            >
                                                {/* Left Status Bar */}
                                                <div className={cn(
                                                    "w-1.5 flex-shrink-0",
                                                    isPaid ? "bg-emerald-500" : "bg-red-500"
                                                )} />

                                                <div className="flex-1 flex items-center justify-between p-4 gap-3">
                                                    <div className="flex items-center gap-3">
                                                        {/* Selection Checkbox (only in selection mode for unpaid) */}
                                                        {isSelectionMode && canSelect ? (
                                                            <div className={cn(
                                                                "w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all flex-shrink-0",
                                                                isSelected
                                                                    ? "bg-app-primary border-app-primary"
                                                                    : "border-app-light-border dark:border-white/20"
                                                            )}>
                                                                {isSelected && <Check className="w-3 h-3 text-white" />}
                                                            </div>
                                                        ) : (
                                                            <div className={cn(
                                                                "w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0",
                                                                isPaid ? "bg-emerald-500/10" : "bg-red-500/10"
                                                            )}>
                                                                {isPaid
                                                                    ? <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                                                    : <Clock className="w-5 h-5 text-red-400" />
                                                                }
                                                            </div>
                                                        )}

                                                        <div>
                                                            <p className="text-sm font-medium text-app-surface-onLight dark:text-white">
                                                                {payment.month}. Taksit
                                                            </p>
                                                            <p className="text-xs text-app-light-muted dark:text-white/40 mt-0.5">
                                                                {payment.payment_date
                                                                    ? formatDate(payment.payment_date)
                                                                    : (isPaid ? 'Ödendi' : 'Bekleniyor')}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <p className="text-base font-bold text-app-surface-onLight dark:text-white">
                                                        {formatCurrency(payment.amount)}
                                                    </p>
                                                </div>
                                            </motion.div>
                                        );
                                    })
                                }
                            </div>

                            {/* Sticky Bulk Action Button */}
                            <AnimatePresence>
                                {isSelectionMode && selectedIds.size > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 24 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 24 }}
                                        transition={{ type: 'spring', bounce: 0.3, duration: 0.4 }}
                                        className="sticky bottom-4 z-10 px-2"
                                    >
                                        <button
                                            onClick={handleBulkUpdateClick}
                                            disabled={bulkUpdateMutation.isPending}
                                            className="cursor-pointer w-full py-4 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-70 text-white text-sm font-medium rounded-2xl shadow-lg shadow-emerald-500/30 transition-all flex items-center justify-center gap-2"
                                        >
                                            {bulkUpdateMutation.isPending
                                                ? <Loader2 className="w-5 h-5 animate-spin" />
                                                : <CheckCircle2 className="w-5 h-5" />
                                            }
                                            Seçili {selectedIds.size} Ödemeyi Tahsil Et
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    )}

                    {activeTab === 'files' && (
                        <motion.div
                            key="files"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.02 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-3xl p-6 sm:p-8 md:p-12 shadow-sm dark:shadow-none">
                                {/* Hidden File Input */}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    onChange={handleFileUpload}
                                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                                />

                                <div
                                    onClick={() => !uploadFileMutation.isPending && fileInputRef.current?.click()}
                                    className={cn(
                                        "w-full max-w-lg mx-auto p-6 sm:p-8 border-2 border-dashed rounded-3xl flex flex-col items-center text-center gap-6 transition-all",
                                        uploadFileMutation.isPending
                                            ? "border-app-primary/50 bg-app-primary/5 cursor-not-allowed"
                                            : "border-app-light-border dark:border-white/10 group hover:border-app-primary/30 cursor-pointer"
                                    )}
                                >
                                    {uploadFileMutation.isPending ? (
                                        <>
                                            <div className="w-16 h-16 rounded-2xl bg-app-primary/10 flex items-center justify-center text-app-primary shadow-lg shadow-app-primary/10">
                                                <Loader2 className="w-8 h-8 animate-spin" />
                                            </div>
                                            <div className="space-y-1">
                                                <h4 className="text-base font-medium text-app-primary">Dosya Yükleniyor...</h4>
                                                <p className="text-xs text-app-light-muted dark:text-white/30 animate-pulse">Lütfen bekleyin</p>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="w-16 h-16 rounded-2xl bg-app-primary/10 flex items-center justify-center text-app-primary shadow-lg shadow-app-primary/10 group-hover:scale-110 transition-transform duration-500">
                                                <UploadCloud className="w-8 h-8" />
                                            </div>
                                            <div className="space-y-1">
                                                <h4 className="text-base font-medium text-app-primary">Yeni Dosya Yükle</h4>
                                                <p className="text-xs text-app-light-muted dark:text-white/30">PDF, resim veya belge seçin</p>
                                            </div>
                                        </>
                                    )}
                                </div>

                                {tenant.files && tenant.files.length > 0 ? (
                                    <div className="mt-12 space-y-3 max-w-3xl mx-auto">
                                        {tenant.files.map((file) => {
                                            const isDeleting = deleteFileMutation.isPending && deleteFileMutation.variables === file.file_id;
                                            return (
                                                <div
                                                    key={file.file_id}
                                                    className="p-4 rounded-2xl border border-app-light-border dark:border-white/5 bg-app-light-variant dark:bg-white/[0.02] flex items-center gap-4 transition-all hover:bg-app-light-elevated dark:hover:bg-white/[0.04]"
                                                >
                                                    <div className="w-12 h-12 flex-shrink-0 rounded-xl bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6]">
                                                        <FileText className="w-6 h-6" />
                                                    </div>

                                                    <div className="flex-1 min-w-0 overflow-hidden">
                                                        <p className="text-sm font-medium text-app-surface-onLight dark:text-white truncate">{file.file_name}</p>
                                                        <p className="text-xs text-app-light-muted dark:text-white/40 mt-1">
                                                            {(() => {
                                                                const bytes = file.file_size;
                                                                if (bytes === 0) return '0 B';
                                                                const k = 1024;
                                                                const sizes = ['B', 'KB', 'MB', 'GB'];
                                                                const i = Math.floor(Math.log(bytes) / Math.log(k));
                                                                return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
                                                            })()} • {formatDate(file.created_at)}
                                                        </p>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <a
                                                            href={file.accessible_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="w-10 h-10 rounded-xl bg-app-light-elevated dark:bg-white/5 flex items-center justify-center text-app-light-muted dark:text-white/40 hover:bg-app-primary hover:text-white transition-all cursor-pointer shadow-sm active:scale-95"
                                                            title="Görüntüle"
                                                        >
                                                            <Eye className="w-4.5 h-4.5" />
                                                        </a>

                                                        {isDeleting ? (
                                                            <div className="w-10 h-10 rounded-xl flex items-center justify-center">
                                                                <Loader2 className="w-5 h-5 text-red-500 animate-spin" />
                                                            </div>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleDeleteFile(file.file_id)}
                                                                className="w-10 h-10 rounded-xl bg-app-light-elevated dark:bg-white/5 flex items-center justify-center text-app-light-muted dark:text-white/40 hover:bg-red-500 hover:text-white transition-all cursor-pointer shadow-sm active:scale-95"
                                                                title="Sil"
                                                            >
                                                                <Trash2 className="w-4.5 h-4.5" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="mt-16 text-app-light-muted dark:text-white/20 flex flex-col items-center text-center gap-4">
                                        <FileText className="w-10 h-10 opacity-20" />
                                        <p className="text-sm opacity-50">Henüz dosya yüklenmemiş</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            )}

            {/* Right Sidebar via Portal */}
            {(() => {
                if (!portalTarget) return null;
                if (loading || !tenant) {
                    return createPortal(
                        <aside className={cn(
                            "w-[300px] flex-shrink-0 h-full overflow-y-auto flex flex-col",
                            "bg-white dark:bg-[#0F1117]",
                            "border-l border-black/[0.08] dark:border-white/[0.08]",
                            "pt-6 px-3"
                        )}>
                            <div className="animate-pulse space-y-4">
                                <div className="h-3 w-20 rounded bg-black/5 dark:bg-white/5 mx-3" />
                                <div className="px-2 space-y-1 mb-4">
                                    <div className="h-11 w-full rounded-full bg-black/5 dark:bg-white/5" />
                                    <div className="h-11 w-full rounded-full bg-black/5 dark:bg-white/5" />
                                    <div className="h-11 w-full rounded-full bg-black/5 dark:bg-white/5" />
                                </div>
                                <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 mb-3" />
                                <div className="h-3 w-16 rounded bg-black/5 dark:bg-white/5 mx-3 mb-3" />
                                <div className="space-y-1">
                                    <div className="h-11 w-full rounded-full bg-black/5 dark:bg-white/5" />
                                    <div className="h-11 w-full rounded-full bg-black/5 dark:bg-white/5" />
                                    <div className="h-11 w-full rounded-full bg-black/5 dark:bg-white/5" />
                                </div>
                            </div>
                        </aside>,
                        portalTarget
                    );
                }
                const unpaidCount = tenant.payments.filter(p => !p.is_paid).length;
                const fileCount = tenant.files?.length ?? 0;
                return createPortal(
                    <aside className={cn(
                        "w-[300px] flex-shrink-0 h-full overflow-y-auto flex flex-col",
                        "bg-white dark:bg-[#0F1117]",
                        "border-l border-black/[0.08] dark:border-white/[0.08]",
                        "pt-6 px-3"
                    )}>
                        <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3">Kiracı Detayı</p>

                        {/* ── Action Buttons ───────────────────────── */}
                        <div className="px-2 mb-4 space-y-1">
                            <button
                                onClick={handleEditClick}
                                className="cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-app-surface-onLight dark:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.06] transition-all duration-200 text-left"
                            >
                                <LiaUserEditSolid className="w-[22px] h-[22px] flex-shrink-0" />
                                <span className="font-normal">Düzenle</span>
                            </button>
                            <button
                                onClick={handleArchiveTenant}
                                disabled={archiveTenantMutation.isPending}
                                className={cn(
                                    "cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] transition-all duration-200 text-left",
                                    tenant.is_archived
                                        ? "text-emerald-500 hover:bg-emerald-400/[0.06]"
                                        : "text-amber-500 hover:bg-amber-400/[0.06]",
                                    archiveTenantMutation.isPending && "opacity-50 cursor-not-allowed"
                                )}
                            >
                                {archiveTenantMutation.isPending
                                    ? <Loader2 className="w-[22px] h-[22px] animate-spin flex-shrink-0" />
                                    : tenant.is_archived
                                        ? <RefreshCcw className="w-[22px] h-[22px] flex-shrink-0" />
                                        : <Archive className="w-[22px] h-[22px] flex-shrink-0" />
                                }
                                <span className="font-normal">{tenant.is_archived ? 'Arşivden Çıkar' : 'Arşivle'}</span>
                            </button>
                            <button
                                onClick={handleDeleteTenant}
                                disabled={deleteTenantMutation.isPending}
                                className={cn(
                                    "cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-red-500 hover:bg-red-500/[0.06] transition-all duration-200 text-left",
                                    deleteTenantMutation.isPending && "opacity-50 cursor-not-allowed"
                                )}
                            >
                                {deleteTenantMutation.isPending
                                    ? <Loader2 className="w-[22px] h-[22px] animate-spin flex-shrink-0" />
                                    : <Trash2 className="w-[22px] h-[22px] flex-shrink-0" />
                                }
                                <span className="font-normal">Sil</span>
                            </button>
                        </div>

                        <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 mb-3" />
                        <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3">Görünüm</p>
                        <nav className="space-y-0.5">
                            {([
                                { id: 'info', label: 'Bilgiler', icon: Info, count: undefined },
                                { id: 'payments', label: 'Ödemeler', icon: CreditCard, count: unpaidCount > 0 ? unpaidCount : undefined },
                                { id: 'files', label: 'Dosyalar', icon: FileText, count: fileCount > 0 ? fileCount : undefined },
                            ] as { id: 'info' | 'payments' | 'files', label: string, icon: typeof Info, count?: number }[]).map(tab => {
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={cn(
                                            'cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] transition-all duration-200 text-left relative',
                                            isActive
                                                ? 'bg-app-primary/[0.05] text-app-primary'
                                                : 'text-app-surface-onLight dark:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.06]'
                                        )}
                                    >
                                        <div className="relative flex-shrink-0">
                                            <tab.icon className="w-[22px] h-[22px]" />
                                            {isActive && (
                                                <motion.div
                                                    layoutId="detail-sidebar-dot"
                                                    className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-app-primary rounded-full border-2 border-white dark:border-[#0F1117]"
                                                />
                                            )}
                                        </div>
                                        <span className={cn("flex-1", isActive ? "font-medium" : "font-normal")}>
                                            {tab.label}
                                        </span>
                                        {tab.count !== undefined && (
                                            <span className={cn(
                                                "text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center",
                                                isActive ? "bg-app-primary/10 text-app-primary" : "bg-black/[0.06] dark:bg-white/[0.08] text-app-light-muted dark:text-white/40"
                                            )}>
                                                {tab.count}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </nav>
                    </aside>,
                    portalTarget
                );
            })()}

            {/* Payment Update Drawer + Mobile Sheet */}
            <AnimatePresence>
                {selectedPayment && (
                    <PaymentUpdateModal
                        payment={selectedPayment}
                        onClose={() => setSelectedPayment(null)}
                        onUpdate={handleUpdatePayment}
                        isLoading={isUpdatingPayment}
                    />
                )}
            </AnimatePresence>

            {/* Confirm Modal */}
            <ConfirmModal
                {...confirmModal}
                isLoading={deleteFileMutation.isPending || archiveTenantMutation.isPending || deleteTenantMutation.isPending || bulkUpdateMutation.isPending}
                onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
            />

            {/* Edit Tenant Modal */}
            <TenantFormModal
                isOpen={isEditOpen}
                onClose={() => setIsEditOpen(false)}
                initialData={tenant || undefined}
            />
        </div>
    );
}
