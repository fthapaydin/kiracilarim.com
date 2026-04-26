import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Wallet,
    User,
    FileText,
    Loader2,
    Info,
    CreditCard,
    Plus,
    Layout,
    LucideIcon
} from 'lucide-react';
import { dashboardService } from '@/features/dashboard/service';
import { useAppDispatch } from '@/hooks';
import { setHeaderTitle, setShowBackButton, resetHeader } from '@/features/ui';

import { Payment, TenantDetail } from './types';
import { formatCurrency, formatDate } from '@/utils/format';
import { DetailStatCard } from './components/DetailStatCard';
import { PaymentUpdateModal } from './components/PaymentUpdateModal';
import { cn } from '@/lib/utils';

// Local Components for Mobile Parity
const MobileInfoSection = ({ title, icon: Icon, children }: { title: string, icon: LucideIcon, children: React.ReactNode }) => (
    <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-[32px] p-8 shadow-sm dark:shadow-none space-y-8 transition-all hover:border-app-primary/10">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-app-primary/10 flex items-center justify-center text-app-primary">
                <Icon className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-medium text-app-surface-onLight dark:text-white tracking-normal">{title}</h3>
        </div>
        <div className="space-y-5">
            {children}
        </div>
    </div>
);

const MobileInfoRow = ({ label, value }: { label: string, value: string | number }) => (
    <div className="flex items-center justify-between group py-1">
        <span className="text-sm text-app-light-muted dark:text-white/40 font-medium tracking-normal">{label}</span>
        <span className="text-sm font-medium text-app-surface-onLight dark:text-white tracking-normal">{value}</span>
    </div>
);

export default function TenantDetailPage() {
    const { id } = useParams<{ id: string }>();
    const dispatch = useAppDispatch();
    const [tenant, setTenant] = useState<TenantDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'info' | 'payments' | 'files'>('info');
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
    const [isUpdatingPayment, setIsUpdatingPayment] = useState(false);

    const fetchDetails = async () => {
        if (!id) return;
        try {
            setLoading(true);
            const data = await dashboardService.getTenantDetails(id);
            setTenant(data);
        } catch (err) {
            console.error('Fetch tenant details error:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDetails();
    }, [id]);

    useEffect(() => {
        if (tenant) {
            dispatch(setHeaderTitle(`${tenant.tenant_name} ${tenant.tenant_surname}`));
            dispatch(setShowBackButton(true));
        }
        return () => {
            dispatch(resetHeader());
        };
    }, [tenant, dispatch]);

    const handleUpdatePayment = async (isPaid: boolean, paidAmount: number) => {
        if (!selectedPayment || !id) return;
        try {
            setIsUpdatingPayment(true);
            await dashboardService.updatePaymentStatus(selectedPayment.id, isPaid, paidAmount);
            setSelectedPayment(null);
            await fetchDetails();
        } catch (err) {
            console.error('Update payment error:', err);
        } finally {
            setIsUpdatingPayment(false);
        }
    };

    if (loading) {
        return (
            <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-10 h-10 text-app-primary animate-spin" />
                <p className="text-app-light-muted dark:text-white/40 text-sm font-medium animate-pulse tracking-normal uppercase">Veriler Yükleniyor...</p>
            </div>
        );
    }

    if (!tenant) return null;

    const paidPayments = tenant.payments.filter(p => p.is_paid).length;
    const totalPaymentsCount = tenant.payments.length;
    const paymentProgress = totalPaymentsCount > 0 ? paidPayments / totalPaymentsCount : 0;

    return (
        <div className="max-w-5xl mx-auto space-y-8 pb-20 px-4 sm:px-0">
            {/* Top Stat Cards (Mobile Style) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                    value="Daire"
                    icon={Layout}
                    iconColor="text-sky-400"
                    iconBg="bg-sky-400/10"
                    index={2}
                />
            </div>

            {/* Segmented Control Tabs */}
            <div className="flex p-1.5 bg-app-light-variant dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-[24px] shadow-sm max-w-2xl mx-auto overflow-hidden">
                {(['info', 'payments', 'files'] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={cn(
                            "flex-1 flex items-center justify-center gap-2.5 py-3.5 text-sm font-medium rounded-2xl transition-all duration-300 relative cursor-pointer",
                            activeTab === tab ? "text-white" : "text-app-light-muted dark:text-white/40 hover:text-app-primary"
                        )}
                    >
                        {activeTab === tab && (
                            <motion.div
                                layoutId="active-tab-detail"
                                className="absolute inset-0 rounded-2xl bg-app-primary shadow-xl shadow-app-primary/20"
                                transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                            />
                        )}
                        <span className="relative z-10 flex items-center gap-2">
                            {tab === 'info' && <Info className="w-4 h-4" />}
                            {tab === 'payments' && <CreditCard className="w-4 h-4" />}
                            {tab === 'files' && <FileText className="w-4 h-4" />}
                            {tab === 'info' ? 'Bilgiler' : tab === 'payments' ? 'Ödemeler' : 'Dosyalar'}
                        </span>
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
                <AnimatePresence mode="wait">
                    {activeTab === 'info' && (
                        <motion.div
                            key="info"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.02 }}
                            transition={{ duration: 0.3 }}
                            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
                        >
                            <MobileInfoSection title="Kişisel Bilgiler" icon={User}>
                                <MobileInfoRow label="Ad Soyad" value={`${tenant.tenant_name} ${tenant.tenant_surname}`} />
                                <MobileInfoRow label="Telefon" value={tenant.tenant_phone || 'Girilmedi'} />
                                <MobileInfoRow label="Adres" value={tenant.tenant_address || 'Adres girilmedi'} />
                                <MobileInfoRow label="E-posta" value={tenant.tenant_email || '-'} />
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
                            className="space-y-4"
                        >
                            <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-[32px] overflow-hidden shadow-sm dark:shadow-none">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-app-light-border dark:border-white/5 bg-app-light-variant dark:bg-white/[0.01]">
                                            <th className="px-8 py-6 text-[10px] font-bold text-app-light-muted dark:text-white/20 uppercase tracking-widest">Dönem</th>
                                            <th className="px-8 py-6 text-[10px] font-bold text-app-light-muted dark:text-white/20 uppercase tracking-widest">Tutar</th>
                                            <th className="px-8 py-6 text-[10px] font-bold text-app-light-muted dark:text-white/20 uppercase tracking-widest">Durum</th>
                                            <th className="px-8 py-6"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-app-light-border dark:divide-white/5">
                                        {tenant.payments.map((payment) => (
                                            <tr key={payment.id} className="hover:bg-app-light-variant dark:hover:bg-white/[0.01] transition-colors group">
                                                <td className="px-8 py-6">
                                                    <span className="text-sm font-medium text-app-surface-onLight dark:text-white tracking-normal">{payment.month_name}</span>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <span className="text-sm font-medium text-app-surface-onLight dark:text-white tracking-normal">{formatCurrency(payment.amount)}</span>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className={cn(
                                                        "inline-flex items-center px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest",
                                                        payment.is_paid ? "bg-emerald-400/10 text-emerald-400" : "bg-app-light-variant dark:bg-white/5 text-app-light-muted dark:text-white/40"
                                                    )}>
                                                        {payment.is_paid ? 'Ödendi' : 'Bekliyor'}
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6 text-right">
                                                    <button
                                                        onClick={() => setSelectedPayment(payment)}
                                                        className="w-10 h-10 rounded-xl bg-app-light-variant dark:bg-white/5 flex items-center justify-center text-app-light-muted dark:text-white/30 hover:bg-app-primary hover:text-white transition-all cursor-pointer shadow-sm active:scale-95"
                                                    >
                                                        <CreditCard className="w-4.5 h-4.5" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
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
                            <div className="bg-app-light-elevated dark:bg-[#161922] border border-app-light-border dark:border-white/5 rounded-[32px] p-12 shadow-sm dark:shadow-none flex flex-col items-center text-center">
                                <div className="w-full max-w-lg p-8 border-2 border-dashed border-app-light-border dark:border-white/10 rounded-[24px] flex flex-col items-center gap-6 group hover:border-app-primary/30 transition-all cursor-pointer">
                                    <div className="w-16 h-16 rounded-2xl bg-app-primary/10 flex items-center justify-center text-app-primary shadow-lg shadow-app-primary/10 group-hover:scale-110 transition-transform duration-500">
                                        <Plus className="w-8 h-8" />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-base font-medium text-app-primary">Yeni Dosya Yükle</h4>
                                        <p className="text-xs text-app-light-muted dark:text-white/30">PDF, resim veya belge seçin</p>
                                    </div>
                                </div>
                                <div className="mt-16 text-app-light-muted dark:text-white/20 flex flex-col items-center gap-4">
                                    <FileText className="w-10 h-10 opacity-20" />
                                    <p className="text-sm font-medium italic opacity-50 tracking-normal">Henüz dosya yüklenmemiş</p>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Payment Update Modal */}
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
        </div>
    );
}
