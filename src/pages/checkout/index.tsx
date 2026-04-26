import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Banknote, Copy, UploadCloud, FileText, Check, X, Loader2, ArrowLeft } from 'lucide-react';
import { useAppDispatch } from '@/hooks';
import { setHeaderTitle, setHeaderLoading, resetHeader, setShowBackButton } from '@/features/ui';
import { useToast } from '@/components/Toast';
import { orderService } from '@/features/order/service';
import { SubscriptionPlan } from '@/features/subscription/types';
import { cn } from '@/lib/utils';
import { PATHS } from '@/routes/paths';

export default function CheckoutPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { showToast } = useToast();
    const plan = location.state?.plan as SubscriptionPlan | undefined;

    const [file, setFile] = useState<File | null>(null);
    const [notes, setNotes] = useState('');
    const [copiedIban, setCopiedIban] = useState(false);
    const [copiedName, setCopiedName] = useState(false);
    const [portalTarget, setPortalTarget] = useState<Element | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { data: paymentInfo, isLoading: isPaymentInfoLoading, error: paymentInfoError } = useQuery({
        queryKey: ['payment-info'],
        queryFn: () => orderService.getPaymentInfo(),
        enabled: !!plan,
    });

    const createOrderMutation = useMutation({
        mutationFn: () => {
            if (!plan || !file) throw new Error('Plan and receipt are required');
            return orderService.createOrder(plan.id, file, notes);
        },
        onSuccess: (data) => {
            showToast(data.message || 'Siparişiniz alındı! Onay bekleniyor.', 'success');
            navigate(PATHS.ORDERS);
        },
        onError: (error: any) => {
            showToast(error.message, 'error');
        }
    });

    useEffect(() => {
        dispatch(setHeaderTitle('Havale / EFT ile Ödeme'));
        dispatch(setShowBackButton(true));
        return () => {
            dispatch(resetHeader());
        };
    }, [dispatch]);

    useEffect(() => {
        dispatch(setHeaderLoading(isPaymentInfoLoading || createOrderMutation.isPending));
    }, [isPaymentInfoLoading, createOrderMutation.isPending, dispatch]);

    useEffect(() => {
        setPortalTarget(document.getElementById('right-sidebar-portal'));
    }, []);

    // Redirect back if accessed directly without a plan
    if (!plan) {
        return <Navigate to={PATHS.SUBSCRIPTION} replace />;
    }

    const handleCopyIban = () => {
        if (!paymentInfo?.iban) return;
        navigator.clipboard.writeText(paymentInfo.iban);
        setCopiedIban(true);
        setTimeout(() => setCopiedIban(false), 2000);
    };

    const handleCopyName = () => {
        if (!paymentInfo?.recipient_name) return;
        navigator.clipboard.writeText(`${paymentInfo.recipient_name} ${paymentInfo.recipient_surname}`);
        setCopiedName(true);
        setTimeout(() => setCopiedName(false), 2000);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) {
            showToast('Lütfen ödeme dekontunu yükleyiniz.', 'error');
            return;
        }
        createOrderMutation.mutate();
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
            <form id="checkout-form" onSubmit={handleSubmit} className="space-y-8 mt-2">
                {/* Bank Details */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 px-2">
                        <Banknote className="w-5 h-5 text-app-primary" />
                        <h3 className="text-[15px] font-medium text-app-surface-onLight dark:text-white">Banka Bilgileri</h3>
                    </div>

                    <div className="bg-app-light-elevated dark:bg-[#0F1117] border border-app-light-border dark:border-white/[0.04] rounded-2xl p-5 sm:p-6 space-y-5">
                        {isPaymentInfoLoading ? (
                            <div className="animate-pulse space-y-4">
                                <div className="h-4 bg-black/5 dark:bg-white/5 rounded w-1/3"></div>
                                <div className="h-4 bg-black/5 dark:bg-white/5 rounded w-1/2"></div>
                                <div className="h-4 bg-black/[0.05] dark:bg-white/[0.05] rounded w-1/3"></div>
                                <div className="h-4 bg-black/[0.05] dark:bg-white/[0.05] rounded w-1/2"></div>
                                <div className="h-4 bg-black/[0.05] dark:bg-white/[0.05] rounded w-2/3"></div>
                            </div>
                        ) : paymentInfoError ? (
                            <p className="text-sm text-red-500">Banka bilgileri alınamadı.</p>
                        ) : paymentInfo ? (
                            <>
                                <div>
                                    <p className="text-xs font-medium text-app-light-muted dark:text-white/40 uppercase mb-1">Banka</p>
                                    <p className="text-[15px] text-app-surface-onLight dark:text-white font-medium">{paymentInfo.bank_name}</p>
                                </div>
                                <div className="h-px bg-black/[0.04] dark:bg-white/[0.04]" />
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex-1 overflow-hidden">
                                        <p className="text-xs font-medium text-app-light-muted dark:text-white/40 uppercase mb-1">Alıcı Adı</p>
                                        <p className="text-[15px] text-app-surface-onLight dark:text-white font-medium truncate">
                                            {paymentInfo.recipient_name} {paymentInfo.recipient_surname}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleCopyName}
                                        className={cn(
                                            "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors",
                                            copiedName
                                                ? "bg-emerald-500/10 text-emerald-500 dark:text-emerald-400"
                                                : "bg-app-primary/10 text-app-primary hover:bg-app-primary/20"
                                        )}
                                    >
                                        {copiedName ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                    </button>
                                </div>
                                <div className="h-px bg-black/[0.04] dark:bg-white/[0.04]" />
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex-1 overflow-hidden">
                                        <p className="text-xs font-medium text-app-light-muted dark:text-white/40 uppercase mb-1">IBAN</p>
                                        <p className="text-[15px] text-app-surface-onLight dark:text-white font-medium truncate">
                                            {paymentInfo.iban_formatted || paymentInfo.iban}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleCopyIban}
                                        className={cn(
                                            "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors",
                                            copiedIban
                                                ? "bg-emerald-500/10 text-emerald-500 dark:text-emerald-400"
                                                : "bg-app-primary/10 text-app-primary hover:bg-app-primary/20"
                                        )}
                                    >
                                        {copiedIban ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                    </button>
                                </div>
                            </>
                        ) : null}
                    </div>
                </div>

                {/* File Upload */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 px-2">
                        <UploadCloud className="w-5 h-5 text-app-primary" />
                        <h3 className="text-[15px] font-medium text-app-surface-onLight dark:text-white">Dekont Yükle</h3>
                    </div>
                    <p className="text-sm text-app-light-muted dark:text-white/40 px-2 -mt-2">
                        Lütfen ödemeyi yaptıktan sonra dekontu buradan yükleyiniz.
                    </p>

                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept=".pdf,image/jpeg,image/png,image/jpg"
                        className="hidden"
                    />

                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className={cn(
                            "cursor-pointer w-full flex flex-col items-center justify-center gap-3 p-8 rounded-2xl border transition-all duration-200",
                            file
                                ? "border-app-primary bg-app-primary/5"
                                : "border-app-light-border dark:border-white/[0.08] border-dashed hover:border-app-primary/50 hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                        )}
                    >
                        {file ? (
                            <>
                                <FileText className="w-10 h-10 text-app-primary" />
                                <div className="text-center">
                                    <p className="text-[15px] font-medium text-app-primary">{file.name}</p>
                                    <p className="text-xs text-app-light-muted dark:text-white/40 mt-1">Değiştirmek için tıklayın</p>
                                </div>
                            </>
                        ) : (
                            <>
                                <UploadCloud className="w-10 h-10 text-app-light-muted dark:text-white/20" />
                                <div className="text-center">
                                    <p className="text-[15px] font-medium text-app-surface-onLight dark:text-white/80">
                                        Dosya Seçmek İçin Tıklayın
                                    </p>
                                    <p className="text-xs text-app-light-muted dark:text-white/40 mt-1">
                                        PDF, JPG, PNG
                                    </p>
                                </div>
                            </>
                        )}
                    </button>
                </div>

                {/* Notes */}
                <div className="space-y-4">
                    <label className="block text-[15px] font-medium text-app-surface-onLight dark:text-white px-2">
                        Not (Opsiyonel)
                    </label>
                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Siparişinizle ilgili not ekleyebilirsiniz"
                        rows={3}
                        className="w-full bg-transparent border border-app-light-border dark:border-white/[0.08] rounded-2xl p-4 text-[15px] text-app-surface-onLight dark:text-white placeholder:text-app-light-muted dark:placeholder:text-white/20 focus:outline-none focus:border-app-primary focus:ring-1 focus:ring-app-primary resize-none transition-all"
                    />
                </div>

            </form>

            {/* Right Sidebar via Portal */}
            {portalTarget && createPortal(
                <CheckoutSidebar
                    plan={plan}
                    isPending={createOrderMutation.isPending}
                    hasFile={!!file}
                />,
                portalTarget
            )}
        </div>
    );
}

// ─── Right Sidebar Content ────────────────────────────────────────────────────
function CheckoutSidebar({
    plan,
    isPending,
    hasFile
}: {
    plan: SubscriptionPlan;
    isPending: boolean;
    hasFile: boolean;
}) {
    const features = [
        { label: Number(plan.max_tenants) === 0 ? 'Sınırsız Kiracı' : `${plan.max_tenants} Kiracı`, included: true },
        { label: Number(plan.max_files) === 0 ? 'Sınırsız Dosya' : `${plan.max_files} Dosya`, included: true },
        { label: 'Gelişmiş Raporlar', included: plan.can_generate_reports },
        { label: 'Öncelikli Destek', included: plan.can_receive_notifications },
        { label: 'Reklamsız Deneyim', included: !plan.show_ads },
    ];

    return (
        <aside className={cn(
            "w-[300px] shrink-0 h-full overflow-y-auto flex flex-col justify-between",
            "bg-white dark:bg-[#0F1117]",
            "border-l border-black/[0.08] dark:border-white/[0.08]",
            "pt-6 px-3 pb-8"
        )}>
            <div className="flex flex-col flex-1">
                <p className="text-[10px] font-medium text-app-light-muted dark:text-white/40 uppercase px-3 mb-3 tracking-wide">Seçili Plan</p>

                <div className="px-4 py-4 mb-2 bg-gradient-to-br from-app-primary/5 to-app-primary/10 rounded-2xl border border-app-primary/20">
                    <h2 className="text-base font-semibold text-app-surface-onLight dark:text-white leading-snug">
                        {plan.name}
                    </h2>
                    <div className="flex items-baseline gap-1 mt-2">
                        <span className="text-2xl font-bold text-app-primary tracking-tight">₺{plan.price}</span>
                        <span className="text-xs text-app-light-muted dark:text-white/60 font-medium">/{plan.duration_formatted}</span>
                    </div>
                </div>

                <div className="h-px bg-black/[0.06] dark:bg-white/[0.06] mx-3 my-5" />

                <p className="text-[10px] font-medium text-app-light-muted dark:text-white/40 uppercase px-3 mb-4 tracking-wide">
                    Plan Özellikleri
                </p>

                <div className="px-1 space-y-2">
                    {features.map((f, i) => (
                        <div key={i} className={cn(
                            "group flex items-center gap-3.5 px-3.5 py-3 rounded-[14px] border transition-all duration-200",
                            f.included
                                ? "bg-gradient-to-br from-white to-black/[0.01] dark:from-white/[0.02] dark:to-white/[0.01] border-black/[0.04] dark:border-white/[0.04] hover:border-app-primary/20 hover:shadow-sm"
                                : "bg-transparent border-transparent opacity-50 hover:opacity-70"
                        )}>
                            <div className={cn(
                                "w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-110",
                                f.included
                                    ? "bg-app-primary/10 text-app-primary"
                                    : "bg-black/5 dark:bg-white/5 text-app-light-muted dark:text-white/40 grayscale"
                            )}>
                                {f.included ? <Check className="w-4 h-4 stroke-[2.5]" /> : <X className="w-4 h-4" />}
                            </div>
                            <span className={cn(
                                "text-[13px] tracking-wide",
                                f.included
                                    ? "text-app-surface-onLight dark:text-white/90"
                                    : "text-app-light-muted dark:text-white/40 line-through grayscale"
                            )}>
                                {f.label}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="pt-8 px-2 mt-auto">
                <button
                    type="submit"
                    form="checkout-form"
                    disabled={!hasFile || isPending}
                    className="w-full py-3 rounded-xl bg-app-primary hover:bg-app-primary/90 text-white text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-app-primary/20 active:scale-[0.98]"
                >
                    {isPending ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        'Siparişi Tamamla'
                    )}
                </button>
            </div>
        </aside>
    );
}
