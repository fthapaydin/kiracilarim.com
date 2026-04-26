import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Loader2, X, Home, Briefcase, Calendar,
    User, FileText, MessageSquare
} from 'lucide-react';
import { cn, formatPhoneNumber, cleanPhoneNumber } from '@/lib/utils';
import { Tenant } from '@/types/tenant';
import { dashboardService } from '@/features/dashboard/service';
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface EditTenantModalProps {
    isOpen: boolean;
    onClose: () => void;
    tenant: Tenant;
}

type TenantType = 1 | 2;

// ─── Sub-components ────────────────────────────────────────────────────────────

function SectionTitle({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
    return (
        <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-app-primary/10 flex items-center justify-center text-app-primary flex-shrink-0">
                <Icon className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-medium text-app-light-muted dark:text-white/40">
                {label}
            </span>
            <div className="flex-1 h-px bg-app-light-border dark:bg-white/5" />
        </div>
    );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="space-y-1.5">
            <label className="text-xs font-medium text-app-light-muted dark:text-white/30 ml-1">
                {label}
            </label>
            {children}
        </div>
    );
}

const inputBase =
    'w-full bg-app-light-variant dark:bg-white/[0.04] border border-app-light-border dark:border-white/[0.07] rounded-xl py-2.5 px-4 text-sm text-app-surface-onLight dark:text-white outline-none focus:border-app-primary/60 dark:focus:border-app-primary/50 focus:bg-white dark:focus:bg-white/[0.06] transition-all placeholder:text-app-light-muted/40 dark:placeholder:text-white/15';

// ─── Main Modal ─────────────────────────────────────────────────────────────

export function EditTenantModal({ isOpen, onClose, tenant }: EditTenantModalProps) {
    const queryClient = useQueryClient();

    const [type, setType] = useState<TenantType>((tenant.type as TenantType) ?? 1);
    const [name, setName] = useState(tenant.tenant_name);
    const [surname, setSurname] = useState(tenant.tenant_surname);
    const [phone, setPhone] = useState(formatPhoneNumber(tenant.tenant_phone ?? ''));
    const [address, setAddress] = useState(tenant.tenant_address ?? '');
    const [rentAmount, setRentAmount] = useState(String(tenant.rent_amount));
    const [depositAmount, setDepositAmount] = useState(String(tenant.deposit_amount));
    const [contractDuration, setContractDuration] = useState(String(tenant.contract_duration));
    const [startDate, setStartDate] = useState(tenant.start_date.split('T')[0]);
    const [description, setDescription] = useState(tenant.description ?? '');
    const [error, setError] = useState<string | null>(null);

    const mutation = useMutation({
        mutationFn: (data: object) => dashboardService.updateTenant(tenant.tenant_id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tenant', String(tenant.tenant_id)] });
            queryClient.invalidateQueries({ queryKey: ['tenants'] });
            onClose();
        },
        onError: () => setError('Güncelleme sırasında bir hata oluştu.'),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!name.trim() || !surname.trim()) {
            setError('Ad ve soyad zorunludur.');
            return;
        }
        mutation.mutate({
            type,
            tenant_name: name.trim(),
            tenant_surname: surname.trim(),
            tenant_phone: cleanPhoneNumber(phone) || null,
            tenant_address: address.trim() || null,
            rent_amount: Number(rentAmount),
            deposit_amount: Number(depositAmount),
            contract_duration: Number(contractDuration),
            start_date: startDate,
            description: description.trim() || null,
        });
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop — z-[200] to clear app header */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={!mutation.isPending ? onClose : undefined}
                        className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-md m-0"
                    />

                    {/* Centering wrapper */}
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 pointer-events-none">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96, y: 16 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 16 }}
                            transition={{ type: 'spring', duration: 0.45, bounce: 0.2 }}
                            className="w-full max-w-lg pointer-events-auto flex flex-col max-h-[80vh] bg-white dark:bg-[#13151e] border border-app-light-border dark:border-white/[0.08] rounded-2xl shadow-2xl shadow-black/20 overflow-hidden"
                        >
                            {/* ── Header ─────────────────────────────── */}
                            <div className="flex items-center justify-between px-6 py-4 border-b border-app-light-border dark:border-white/[0.06] bg-app-light-elevated/60 dark:bg-white/[0.02] flex-shrink-0">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-app-primary/10 flex items-center justify-center text-app-primary">
                                        <User className="w-4.5 h-4.5" />
                                    </div>
                                    <div>
                                        <h2 className="text-base text-app-surface-onLight dark:text-white leading-none">
                                            Kiracı Düzenle
                                        </h2>
                                        <p className="text-xs text-app-light-muted dark:text-white/30 mt-0.5">
                                            {tenant.tenant_name} {tenant.tenant_surname}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={onClose}
                                    disabled={mutation.isPending}
                                    className="w-8 h-8 rounded-xl flex items-center justify-center text-app-light-muted dark:text-white/30 hover:bg-app-light-variant dark:hover:bg-white/[0.06] hover:text-app-surface-onLight dark:hover:text-white transition-colors"
                                >
                                    <X className="w-4.5 h-4.5" />
                                </button>
                            </div>

                            {/* ── Scrollable body ─────────────────────── */}
                            <div className="overflow-y-auto flex-1 min-h-0">
                                <form id="edit-tenant-form" onSubmit={handleSubmit} className="p-6 space-y-6">

                                    {/* Property Type */}
                                    <div className="flex p-1 bg-app-light-variant dark:bg-white/[0.04] rounded-xl border border-app-light-border dark:border-white/[0.06]">
                                        {([
                                            { label: 'Konut', value: 1 as TenantType, icon: Home },
                                            { label: 'İş Yeri', value: 2 as TenantType, icon: Briefcase },
                                        ] as { label: string; value: TenantType; icon: React.ElementType }[]).map(opt => (
                                            <button
                                                key={opt.value}
                                                type="button"
                                                onClick={() => setType(opt.value)}
                                                className={cn(
                                                    'cursor-pointer flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all',
                                                    type === opt.value
                                                        ? 'bg-white dark:bg-white/[0.08] text-app-primary shadow-sm'
                                                        : 'text-app-light-muted dark:text-white/30 hover:text-app-surface-onLight dark:hover:text-white/60'
                                                )}
                                            >
                                                <opt.icon className="w-3.5 h-3.5" />
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Personal Info */}
                                    <div>
                                        <SectionTitle icon={User} label="Kişisel Bilgiler" />
                                        <div className="space-y-3">
                                            <div className="grid grid-cols-2 gap-3">
                                                <Field label="Ad">
                                                    <input className={inputBase} value={name} onChange={e => setName(e.target.value)} placeholder="N/A" />
                                                </Field>
                                                <Field label="Soyad">
                                                    <input className={inputBase} value={surname} onChange={e => setSurname(e.target.value)} placeholder="N/A" />
                                                </Field>
                                            </div>
                                            <Field label="Telefon">
                                                <input className={inputBase} value={phone} onChange={e => setPhone(formatPhoneNumber(e.target.value))} placeholder="0(5XX) XXX XX XX" type="tel" maxLength={16} />
                                            </Field>
                                            <Field label="Adres">
                                                <input className={inputBase} value={address} onChange={e => setAddress(e.target.value)} placeholder="İstanbul, Türkiye" />
                                            </Field>
                                        </div>
                                    </div>

                                    {/* Contract Info */}
                                    <div>
                                        <SectionTitle icon={FileText} label="Sözleşme Bilgileri" />
                                        <div className="space-y-3">
                                            <div className="grid grid-cols-2 gap-3">
                                                <Field label="Aylık Kira (₺)">
                                                    <div className="relative">
                                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-app-light-muted dark:text-white/30">₺</span>
                                                        <input className={cn(inputBase, 'pl-7')} value={rentAmount} onChange={e => setRentAmount(e.target.value)} placeholder="9000" type="number" min="0" />
                                                    </div>
                                                </Field>
                                                <Field label="Depozito (₺)">
                                                    <div className="relative">
                                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-app-light-muted dark:text-white/30">₺</span>
                                                        <input className={cn(inputBase, 'pl-7')} value={depositAmount} onChange={e => setDepositAmount(e.target.value)} placeholder="9000" type="number" min="0" />
                                                    </div>
                                                </Field>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <Field label="Süre (Ay)">
                                                    <input className={inputBase} value={contractDuration} onChange={e => setContractDuration(e.target.value)} placeholder="12" type="number" min="1" max="120" />
                                                </Field>
                                                <Field label="Başlangıç Tarihi">
                                                    <div className="relative">
                                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-app-light-muted dark:text-white/30 pointer-events-none" />
                                                        <input className={cn(inputBase, 'pl-8')} value={startDate} onChange={e => setStartDate(e.target.value)} type="date" />
                                                    </div>
                                                </Field>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <div>
                                        <SectionTitle icon={MessageSquare} label="Notlar" />
                                        <textarea
                                            className={cn(inputBase, 'resize-none h-20')}
                                            value={description}
                                            onChange={e => setDescription(e.target.value)}
                                            placeholder="İsteğe bağlı not ekle..."
                                        />
                                    </div>

                                    {/* Error */}
                                    {error && (
                                        <div className="text-sm text-red-500 bg-red-500/10 border border-red-500/20 px-4 py-3 rounded-xl">
                                            {error}
                                        </div>
                                    )}
                                </form>
                            </div>

                            {/* ── Footer ─────────────────────────────── */}
                            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-app-light-border dark:border-white/[0.06] bg-app-light-elevated/40 dark:bg-white/[0.01] flex-shrink-0">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    disabled={mutation.isPending}
                                    className="px-5 py-2.5 rounded-xl text-sm font-medium text-app-surface-onLight dark:text-white/60 bg-app-light-variant dark:bg-white/[0.04] border border-app-light-border dark:border-white/[0.07] hover:dark:text-white hover:dark:bg-white/[0.07] transition-colors disabled:opacity-50"
                                >
                                    İptal
                                </button>
                                <button
                                    type="submit"
                                    form="edit-tenant-form"
                                    disabled={mutation.isPending}
                                    className="px-6 py-2.5 rounded-xl text-sm font-medium text-white bg-app-primary hover:bg-app-primary/90 transition-colors flex items-center gap-2 shadow-lg shadow-app-primary/20 disabled:opacity-70"
                                >
                                    {mutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                                    {mutation.isPending ? 'Kaydediliyor...' : 'Güncelle'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}
