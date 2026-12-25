import React, { useEffect, useState, useRef, ReactNode } from 'react';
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
    Check,
    CheckCircle2,
    Clock,
    X,
    Settings,
    UserPlus,
    MessageCircle,
    RefreshCw,
    ChevronRight
} from 'lucide-react';
import { LiaUserEditSolid } from "react-icons/lia";

import { dashboardService } from '@/features/dashboard/service';
import { openContractPreview } from '@/features/contract/service';
import { useToast } from '@/components/Toast';
import { useAppDispatch, useAppSelector, usePageTitle, usePortalTarget } from '@/hooks';
import { setHeaderTitle, setShowBackButton, resetHeader, setHeaderLoading } from '@/features/ui';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { Payment, TenantDetail } from './types';
import { cn, safeHttpsUrl } from '@/lib/utils';
import { apiError } from '@/components/shared/PanelKit';
import { DOCUMENT_TYPES, DocumentCode, FILE_ACCEPT, describeFile, fileProblem, formatFileSize, tagFileName } from '@/features/files/documents';
import { ConfirmModal } from '@/components/ConfirmModal';
import { PaymentUpdateModal } from './components/PaymentUpdateModal';
import { ReceiptModal } from './components/ReceiptModal';
import { InviteDrawer } from './components/InviteDrawer';
import { rentReminderText } from './messages';
import { MaintenanceSection } from '@/features/maintenance/MaintenanceSection';
import { ibanService } from '@/features/iban/service';
import { openWhatsApp } from '@/lib/whatsapp';
import { TenantFormModal } from '@/components/shared/TenantFormModal';
import { formatCurrency, formatDate, formatMoney } from '@/utils/format';
import { installmentDueDate, isOverdue, overdueInstallments } from '@/utils/payments';
import { formatPhoneNumber } from '@/lib/utils';
import { DetailStatCard, DetailStatCardSkeleton } from './components/DetailStatCard';
import { getPropertyType } from '@/utils/property';

// Local Components for Mobile Parity
const MobileInfoSection = ({ title, icon: Icon, children }: { title: string, icon: LucideIcon, children: ReactNode }) => (
    <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-2xl p-5 shadow-sm dark:shadow-none space-y-5 transition-all hover:border-app-primary/10">
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-app-primary/10 flex items-center justify-center text-app-primary">
                <Icon className="w-4 h-4" />
            </div>
            <h3 className="text-base text-app-surface-onLight dark:text-white font-medium">{title}</h3>
        </div>
        <div className="space-y-4">
            {children}
        </div>
    </div>
);

const MobileInfoRow = ({ label, value, mask }: { label: string, value: string | number, mask?: boolean }) => (
    <div className="flex items-center justify-between group py-1 pb-3 last:pb-0">
        <span className="text-sm text-app-light-muted dark:text-white/40 font-medium">{label}</span>
        <span data-sr-mask={mask ? '' : undefined} className="text-sm font-medium text-app-surface-onLight dark:text-white text-right">{value}</span>
    </div>
);

export default function TenantDetailPage() {
    usePageTitle("Kiracı Detayı");
    const { id } = useParams<{ id: string }>();
    const dispatch = useAppDispatch();
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const portalTarget = usePortalTarget();
    const { showToast } = useToast();
    const [isContractLoading, setIsContractLoading] = useState(false);

    const handleContractPreview = async () => {
        if (!id || isContractLoading) return;
        setIsContractLoading(true);
        try {
            await openContractPreview(id);
        } catch (err) {
            showToast(err instanceof Error ? err.message : 'Sözleşme yüklenemedi.', 'error');
        } finally {
            setIsContractLoading(false);
        }
    };

    const [activeTab, setActiveTab] = useState<'info' | 'payments' | 'files'>('info');
    const user = useAppSelector((state) => state.auth.user);
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
    const [receiptPayment, setReceiptPayment] = useState<Payment | null>(null);
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [isRenewOpen, setIsRenewOpen] = useState(false);
    // Without it the reminder simply leaves the IBAN out.
    const { data: iban = '' } = useQuery({ queryKey: ['iban'], queryFn: ibanService.get });
    const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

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
    const [documentType, setDocumentType] = useState<DocumentCode>('diger');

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
        mutationFn: ({ paymentId, isPaid, paidAmount, paymentDate }: { paymentId: number, isPaid: boolean, paidAmount: number, paymentDate?: string }) =>
            dashboardService.updatePaymentStatus(paymentId, isPaid, paidAmount, paymentDate),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tenant', id] });
            queryClient.invalidateQueries({ queryKey: ['tenants'] });
            queryClient.invalidateQueries({ queryKey: ['stats'] });
            setSelectedPayment(null);
            showToast('Ödeme güncellendi.', 'success');
        },
        onError: (err: any) => {
            showToast(err?.response?.data?.message || err?.message || 'Ödeme güncellenemedi.', 'error');
        }
    });

    // The tenant's "Ödedim" message; reason is null when it is approved.
    const answerClaimMutation = useMutation({
        mutationFn: ({ paymentId, reason }: { paymentId: number, reason: string | null }) =>
            reason === null
                ? dashboardService.approvePaymentClaim(paymentId)
                : dashboardService.rejectPaymentClaim(paymentId, reason),
        onSuccess: (_, { reason }) => {
            setSelectedPayment(null);
            showToast(reason === null ? 'Ödeme onaylandı.' : 'Ödeme bildirimi reddedildi.', 'success');
        },
        onError: (err: any) => {
            showToast(err?.response?.data?.message || err?.message || 'İşlem yapılamadı.', 'error');
        },
        // Also after an error: the tenant may have taken the message back meanwhile.
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['tenant', id] });
            queryClient.invalidateQueries({ queryKey: ['tenants'] });
            queryClient.invalidateQueries({ queryKey: ['stats'] });
        },
    });

    const bulkUpdateMutation = useMutation({
        // One request per amount: each installment is marked paid with its own amount.
        mutationFn: async (groups: { ids: number[], isPaid: boolean, paidAmount?: number }[]) => {
            for (const g of groups) {
                await dashboardService.bulkUpdatePayments(g.ids, g.isPaid, g.paidAmount);
            }
        },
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
        const byAmount = new Map<string, { ids: number[], isPaid: boolean, paidAmount?: number }>();
        for (const paymentId of selectedIds) {
            const payment = tenant?.payments.find(p => p.payment_id === paymentId);
            const amount = payment ? Number(payment.amount) : undefined;
            const key = amount === undefined || Number.isNaN(amount) ? 'none' : String(amount);
            const group = byAmount.get(key) ?? { ids: [], isPaid: true, paidAmount: key === 'none' ? undefined : amount };
            group.ids.push(paymentId);
            byAmount.set(key, group);
        }
        bulkUpdateMutation.mutate(Array.from(byAmount.values()));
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
            if (!id) throw new Error('Kiracı bulunamadı.');
            return dashboardService.uploadFile(id, file, tagFileName(file.name, documentType));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tenant', id] });
            showToast('Dosya yüklendi.', 'success');
        },
        onError: (err) => {
            setConfirmModal({
                isOpen: true,
                title: 'Hata',
                message: apiError(err, 'Dosya yüklenirken bir hata oluştu.'),
                onConfirm: () => setConfirmModal(prev => ({ ...prev, isOpen: false }))
            });
        }
    });

    const shareFileMutation = useMutation({
        mutationFn: ({ fileId, visible }: { fileId: number | string; visible: boolean }) => dashboardService.shareFile(fileId, visible),
        onSuccess: (_, { visible }) => {
            queryClient.invalidateQueries({ queryKey: ['tenant', id] });
            showToast(visible ? 'Kiracınız artık bu belgeyi görebilir.' : 'Belge kiracınıza kapatıldı.', 'success');
        },
        onError: (err) => showToast(apiError(err, 'İşlem yapılamadı. Lütfen tekrar deneyin.'), 'error'),
    });

    const deleteFileMutation = useMutation({
        mutationFn: (fileId: number | string) => dashboardService.deleteFile(fileId),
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

    const uploadFile = (file: File | undefined) => {
        if (!file || uploadFileMutation.isPending) return;
        const problem = fileProblem(file);
        if (problem) showToast(problem, 'error');
        else uploadFileMutation.mutate(file);
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        uploadFile(event.target.files?.[0]);
        event.target.value = '';
    };

    const handleDeleteFile = (fileId: number | string) => {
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

    useEffect(() => {
        dispatch(setShowBackButton(true));
        dispatch(setHeaderLoading(true));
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

    const handleUpdatePayment = (isPaid: boolean, paidAmount: number, paymentDate?: string) => {
        if (!selectedPayment || !id) return;
        updatePaymentMutation.mutate({ paymentId: selectedPayment.payment_id, isPaid, paidAmount, paymentDate });
    };

    const isUpdatingPayment = updatePaymentMutation.isPending;

    const overdueCount = overdueInstallments(tenant?.start_date, tenant?.payments);
    const reminder = tenant && !tenant.is_archived ? rentReminderText(tenant, iban) : null;
    const fileCount = tenant?.files?.length ?? 0;

    const tabs = [
        { id: 'info', label: 'Bilgiler', icon: Info, count: undefined },
        { id: 'payments', label: 'Ödemeler', icon: CreditCard, count: overdueCount > 0 ? overdueCount : undefined },
        { id: 'files', label: 'Dosyalar', icon: FileText, count: fileCount > 0 ? fileCount : undefined },
    ] as const;

    if (!loading && !tenant) return null;

    const paidPayments = tenant?.payments.filter(p => p.is_paid).length || 0;
    const totalPaymentsCount = tenant?.payments.length || 0;
    const paymentProgress = totalPaymentsCount > 0 ? paidPayments / totalPaymentsCount : 0;

    const SidebarContent = (
        <aside className={cn(
            "w-full lg:w-[300px] flex-shrink-0 h-full overflow-y-auto flex flex-col",
            "bg-white dark:bg-[#0F1117]",
            "lg:border-l lg:border-black/[0.08] lg:dark:border-white/[0.08]",
            "pt-6 px-3"
        )}>
            <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-4 tracking-wider">Menü</p>
            <div className="px-2 mb-6 space-y-1">
                {tabs.map(tab => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => { setActiveTab(tab.id); setIsMobileDrawerOpen(false); }}
                            className={cn(
                                "cursor-pointer w-full flex items-center justify-between px-4 py-3 rounded-full text-[15px] transition-all duration-200",
                                isActive
                                    ? "bg-app-primary/5 text-app-primary font-medium"
                                    : "text-app-light-muted dark:text-white/40 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]"
                            )}
                        >
                            <div className="flex items-center gap-3.5">
                                <tab.icon className="w-5 h-5" />
                                <span>{tab.label}</span>
                            </div>
                            {tab.count !== undefined && (
                                <span className="text-[11px] font-medium bg-red-500 text-white px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 mb-4" />
            <p className="text-[10px] font-medium text-app-light-muted dark:text-white/20 uppercase px-3 mb-3 tracking-wider">İşlemler</p>
            
            <div className="px-2 space-y-1">
                {/* Spec: docs/specs/panel-mulk-gider-aidat.md §4.4 — preview does not spend credit. */}
                <button
                    onClick={handleContractPreview}
                    disabled={isContractLoading}
                    className="cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-app-surface-onLight dark:text-white/70 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-all duration-200 disabled:opacity-60"
                >
                    {isContractLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
                    <span className="font-medium">Sözleşmeyi Görüntüle</span>
                </button>
                <button
                    onClick={() => { setIsEditOpen(true); setIsMobileDrawerOpen(false); }}
                    className="cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-app-surface-onLight dark:text-white/70 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-all duration-200"
                >
                    <LiaUserEditSolid className="w-5 h-5" />
                    <span className="font-medium">Düzenle</span>
                </button>
                {reminder && tenant && (
                    <button
                        onClick={() => { openWhatsApp(tenant.tenant_phone, reminder); setIsMobileDrawerOpen(false); }}
                        className="cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-app-surface-onLight dark:text-white/70 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-all duration-200"
                    >
                        <MessageCircle className="w-5 h-5" />
                        <span className="font-medium">WhatsApp'tan hatırlat</span>
                    </button>
                )}
                {tenant && !tenant.is_archived && (
                    <button
                        onClick={() => { setIsRenewOpen(true); setIsMobileDrawerOpen(false); }}
                        className="cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-app-surface-onLight dark:text-white/70 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-all duration-200"
                    >
                        <RefreshCw className="w-5 h-5" />
                        <span className="font-medium">Sözleşmeyi yenile</span>
                    </button>
                )}
                {tenant && !tenant.is_archived && (
                    <button
                        onClick={() => { setIsInviteOpen(true); setIsMobileDrawerOpen(false); }}
                        className="cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-app-surface-onLight dark:text-white/70 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-all duration-200"
                    >
                        <UserPlus className="w-5 h-5" />
                        <span className="font-medium">{tenant.account_linked ? 'Hesap bağlantısı' : 'Kiracıyı davet et'}</span>
                    </button>
                )}
                <button
                    onClick={() => { handleArchiveTenant(); setIsMobileDrawerOpen(false); }}
                    className={cn(
                        "cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] transition-all duration-200",
                        tenant?.is_archived
                            ? "text-emerald-500 hover:bg-emerald-500/5"
                            : "text-amber-500 hover:bg-amber-500/5"
                    )}
                >
                    <Archive className="w-5 h-5" />
                    <span className="font-medium">{tenant?.is_archived ? 'Arşivden Çıkar' : 'Arşivle'}</span>
                </button>
                <button
                    onClick={() => { handleDeleteTenant(); setIsMobileDrawerOpen(false); }}
                    className="cursor-pointer w-full flex items-center gap-3.5 px-4 py-3 rounded-full text-[15px] text-red-500 hover:bg-red-500/5 transition-all duration-200"
                >
                    <Trash2 className="w-5 h-5" />
                    <span className="font-medium">Sil</span>
                </button>
            </div>
        </aside>
    );

    return (
        <div className="w-full space-y-8 pb-32">
            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-2">
                <div>
                    <div className="flex items-center gap-2.5">
                        <h2 className="text-2xl font-medium text-app-surface-onLight dark:text-white tracking-tight">Kiracı Detayı</h2>
                        {!!tenant?.is_archived && (
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
                                <Archive className="w-3 h-3" />
                                Arşivlenmiş
                            </span>
                        )}
                    </div>
                    <p className="text-[13px] text-app-light-muted dark:text-white/30 mt-1 font-normal">Kiracı bilgileri, ödemeleri ve dosyaları yönetin</p>
                </div>
            </div>

            {/* Mobile Drawer Trigger (FAB) */}
            <div className="lg:hidden fixed bottom-10 right-6 z-30">
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsMobileDrawerOpen(true)}
                    className="w-14 h-14 rounded-full bg-app-primary text-white shadow-[0_12px_30px_-6px_rgba(var(--color-app-primary-rgb),0.5)] flex items-center justify-center border border-white/10"
                >
                    <Settings className="w-6 h-6" />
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
                            className="fixed m-0 inset-0 bg-[#0F1117]/60 backdrop-blur-sm z-[210] lg:hidden"
                        />
                        <motion.div
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ type: "spring", damping: 30, stiffness: 300 }}
                            className="fixed m-0 inset-y-0 right-0 w-[280px] bg-white dark:bg-[#0F1117] z-[220] lg:hidden flex flex-col shadow-2xl border-l border-black/[0.05] dark:border-white/[0.05]"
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

            {/* Phones/tablets: the tabs live in the drawer there, so show them here too. */}
            <div role="tablist" aria-label="Kiracı bölümleri" className="lg:hidden flex p-1 gap-1 bg-black/[0.04] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.06] rounded-full">
                {tabs.map(tab => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "cursor-pointer flex-1 min-w-0 px-2 py-2 rounded-full text-[13px] font-medium transition-all flex items-center justify-center gap-1.5",
                                isActive
                                    ? "bg-white dark:bg-white/10 text-app-surface-onLight dark:text-white shadow-sm"
                                    : "text-app-light-muted dark:text-white/45"
                            )}
                        >
                            <tab.icon className="hidden min-[400px]:block w-3.5 h-3.5 flex-shrink-0" />
                            <span className="truncate">{tab.label}</span>
                            {tab.count !== undefined && (
                                <span className="text-[10px] font-medium bg-red-500 text-white px-1.5 rounded-full">{tab.count}</span>
                            )}
                        </button>
                    );
                })}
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
                                <MobileInfoRow label="Ad Soyad" value={`${tenant.tenant_name} ${tenant.tenant_surname}`} mask />
                                <MobileInfoRow label="Telefon" value={tenant.tenant_phone ? formatPhoneNumber(tenant.tenant_phone) : 'Belirtilmemiş'} />
                                <MobileInfoRow label="Adres" value={tenant.tenant_address || 'Belirtilmemiş'} mask={!!tenant.tenant_address} />
                            </MobileInfoSection>

                            <MobileInfoSection title="Sözleşme Bilgileri" icon={FileText}>
                                <MobileInfoRow label="Başlangıç Tarihi" value={formatDate(tenant.start_date)} />
                                <MobileInfoRow label="Sözleşme Süresi" value={`${tenant.contract_duration} Ay`} />
                                <MobileInfoRow mask label="Depozito" value={formatCurrency(tenant.deposit_amount)} />
                            </MobileInfoSection>

                            <div className="md:col-span-2">
                                <MaintenanceSection tenantId={tenant.tenant_id} side="landlord" hideEmpty={!tenant.account_linked} />
                            </div>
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
                                        const waitingA = a.claim?.status === 'PENDING';
                                        const waitingB = b.claim?.status === 'PENDING';
                                        if (waitingA !== waitingB) return waitingA ? -1 : 1;
                                        if (!!a.is_paid === !!b.is_paid) return a.month - b.month;
                                        return a.is_paid ? 1 : -1;
                                    })
                                    .map((payment, i) => {
                                        const isPaid = !!payment.is_paid;
                                        const paidSoFar = Number(payment.paid_amount) || 0;
                                        const isPartial = !isPaid && paidSoFar > 0;
                                        const isLate = isOverdue(tenant.start_date, payment);
                                        const due = installmentDueDate(tenant.start_date, payment.month);
                                        const isWaiting = payment.claim?.status === 'PENDING';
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
                                                    isPaid ? "bg-emerald-500" : isLate ? "bg-red-500" : isPartial ? "bg-amber-500" : "bg-slate-300 dark:bg-white/15"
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
                                                                isPaid ? "bg-emerald-500/10" : isLate ? "bg-red-500/10" : isPartial ? "bg-amber-500/10" : "bg-black/5 dark:bg-white/5"
                                                            )}>
                                                                {isPaid
                                                                    ? <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                                                    : <Clock className={cn("w-5 h-5", isLate ? "text-red-400" : isPartial ? "text-amber-500" : "text-app-light-muted dark:text-white/40")} />
                                                                }
                                                            </div>
                                                        )}

                                                        <div>
                                                            <p className="text-sm font-medium text-app-surface-onLight dark:text-white">
                                                                {payment.month}. Taksit
                                                            </p>
                                                            <p data-sr-mask className="text-xs text-app-light-muted dark:text-white/40 mt-0.5">
                                                                {isPartial
                                                                    ? `${formatMoney(paidSoFar)} alındı, ${formatMoney(Number(payment.amount) - paidSoFar)} kaldı${isLate ? ' · Gecikti' : ''}`
                                                                    : isPaid
                                                                    ? (payment.payment_date ? `Tahsilat: ${formatDate(payment.payment_date)}` : 'Ödendi')
                                                                    : due ? `Vade: ${formatDate(due.toString())}${isLate ? ' · Gecikti' : ''}` : 'Bekleniyor'}
                                                            </p>
                                                            {isWaiting && payment.claim && (
                                                                <p data-sr-mask className="text-xs font-medium text-amber-600 dark:text-amber-400 mt-1">
                                                                    Kiracı {formatMoney(payment.claim.amount)} ödediğini bildirdi, onayınızı bekliyor
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <p data-sr-mask className="text-base font-medium text-app-surface-onLight dark:text-white">
                                                        {formatMoney(Number(payment.amount) || 0)}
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
                                    accept={FILE_ACCEPT}
                                />

                                <div className="max-w-lg mx-auto mb-5">
                                    <p id="document-type" className="mb-2 text-sm font-medium text-app-surface-onLight dark:text-white">Belge türü</p>
                                    <div role="group" aria-labelledby="document-type" className="flex flex-wrap gap-2">
                                        {DOCUMENT_TYPES.map(t => (
                                            <button
                                                key={t.code}
                                                type="button"
                                                aria-pressed={documentType === t.code}
                                                onClick={() => setDocumentType(t.code)}
                                                className={cn(
                                                    'cursor-pointer px-3 py-1.5 rounded-full text-[13px] border transition-colors',
                                                    documentType === t.code
                                                        ? 'bg-app-primary border-app-primary text-white'
                                                        : 'border-app-light-border dark:border-white/10 text-app-light-muted dark:text-white/60 hover:border-app-primary/50'
                                                )}
                                            >
                                                {t.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    disabled={uploadFileMutation.isPending}
                                    onClick={() => fileInputRef.current?.click()}
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={(e) => { e.preventDefault(); uploadFile(e.dataTransfer.files[0]); }}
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
                                                <p className="text-xs text-app-light-muted dark:text-white/30">Seçin veya sürükleyip bırakın. PDF, fotoğraf, Word, Excel; en fazla 10 MB</p>
                                            </div>
                                        </>
                                    )}
                                </button>

                                {tenant.files && tenant.files.length > 0 ? (
                                    <div className="mt-12 space-y-3 max-w-3xl mx-auto">
                                        {tenant.files.map((file) => {
                                            const doc = describeFile(file.file_name);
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
                                                        <p className="text-sm font-medium text-app-surface-onLight dark:text-white truncate">{doc.name}</p>
                                                        <p className="text-xs text-app-light-muted dark:text-white/40 mt-1">
                                                            {[doc.type, formatFileSize(file.file_size), file.created_at && formatDate(file.created_at)].filter(Boolean).join(' · ')}
                                                        </p>
                                                        {(tenant.account_linked || file.tenant_visible) && (
                                                            <label className="mt-2 inline-flex items-center gap-2 text-xs text-app-surface-onLight dark:text-white/70 cursor-pointer">
                                                                <input
                                                                    type="checkbox" className="w-4 h-4" checked={file.tenant_visible} disabled={shareFileMutation.isPending}
                                                                    onChange={e => shareFileMutation.mutate({ fileId: file.file_id, visible: e.target.checked })}
                                                                />
                                                                Kiracım görebilsin
                                                            </label>
                                                        )}
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <a
                                                            href={safeHttpsUrl(file.accessible_url)}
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

            <ConfirmModal
                isOpen={confirmModal.isOpen}
                title={confirmModal.title}
                message={confirmModal.message}
                confirmText={confirmModal.confirmText}
                cancelText={confirmModal.cancelText}
                isDanger={confirmModal.isDanger}
                onConfirm={confirmModal.onConfirm}
                onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
            />

            <AnimatePresence>
                {selectedPayment && (
                    <PaymentUpdateModal
                        onClose={() => setSelectedPayment(null)}
                        payment={selectedPayment}
                        onUpdate={handleUpdatePayment}
                        onReceipt={() => { setReceiptPayment(selectedPayment); setSelectedPayment(null); }}
                        onApproveClaim={() => answerClaimMutation.mutate({ paymentId: selectedPayment.payment_id, reason: null })}
                        onRejectClaim={(reason) => answerClaimMutation.mutate({ paymentId: selectedPayment.payment_id, reason })}
                        isLoading={isUpdatingPayment || answerClaimMutation.isPending}
                    />
                )}
            </AnimatePresence>

            {receiptPayment && tenant && (
                <ReceiptModal
                    tenant={tenant}
                    payment={receiptPayment}
                    landlordName={user ? `${user.name} ${user.surname}`.trim() : ''}
                    onClose={() => setReceiptPayment(null)}
                />
            )}

            {tenant && (
                <TenantFormModal
                    renew
                    isOpen={isRenewOpen}
                    onClose={() => setIsRenewOpen(false)}
                    initialData={tenant}
                    onRenewed={(newId) => navigate(`/tenant/${newId}`, { replace: true })}
                />
            )}
            {isInviteOpen && tenant && <InviteDrawer tenant={tenant} onClose={() => setIsInviteOpen(false)} />}

            <TenantFormModal
                isOpen={isEditOpen}
                onClose={() => setIsEditOpen(false)}
                initialData={tenant || undefined}
            />
        </div>
    );
}
