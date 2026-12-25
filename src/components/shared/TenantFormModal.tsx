import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Loader2, X, Home, Briefcase, Calendar,
    User, FileText, MessageSquare
} from 'lucide-react';
import { cn, formatPhoneNumber, cleanPhoneNumber } from '@/lib/utils';
import { dashboardService, TenantFormPayload } from '@/features/dashboard/service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apartmentLabel } from '@/lib/java-api';
import { Tenant } from '@/types/tenant';
import { useToast } from '../Toast';
import { formatNumericInput, parseNumericInput } from '@/utils/format';
import { installmentDueDate } from '@/utils/payments';

// YYYY-MM-DD in the user's local time zone (toISOString is UTC and shows
// yesterday in Turkey between 00:00 and 03:00).
const localDateString = (d: Date = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

interface TenantFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialData?: Tenant;
    /** Opens the next contract of `initialData` instead of editing it; its record is archived. */
    renew?: boolean;
    onRenewed?: (newTenantId: number) => void;
}

type TenantType = 1 | 2;

/** Value of the apartment select that means "type a new address". */
const NEW_ADDRESS = 'new';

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

// ─── Drawer Header ─────────────────────────────────────────────────────────────

function DrawerHeader({ title, isPending, onClose }: { title: string; isPending: boolean; onClose: () => void }) {
    return (
        <div className="flex items-center justify-between px-6 py-4 border-b border-app-light-border dark:border-white/[0.06] bg-app-light-elevated/60 dark:bg-white/[0.02] flex-shrink-0">
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-app-primary/10 flex items-center justify-center text-app-primary">
                    <User className="w-4 h-4" />
                </div>
                <div>
                    <h2 className="text-base font-medium text-app-surface-onLight dark:text-white leading-none">
                        {title}
                    </h2>
                    <p className="text-xs text-app-light-muted dark:text-white/30 mt-0.5">
                        Kiracı ve sözleşme detaylarını girin
                    </p>
                </div>
            </div>
            <button
                onClick={onClose}
                disabled={isPending}
                className="cursor-pointer w-8 h-8 rounded-xl flex items-center justify-center text-app-light-muted dark:text-white/30 hover:bg-app-light-variant dark:hover:bg-white/[0.06] hover:text-app-surface-onLight dark:hover:text-white transition-colors disabled:opacity-40"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    );
}

// ─── Drawer Footer ─────────────────────────────────────────────────────────────

function DrawerFooter({ isEdit, isPending, onClose }: { isEdit: boolean; isPending: boolean; onClose: () => void }) {
    return (
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-app-light-border dark:border-white/[0.06] bg-app-light-elevated/40 dark:bg-white/[0.01] flex-shrink-0">
            <button
                type="button"
                onClick={onClose}
                disabled={isPending}
                className="cursor-pointer px-5 py-2.5 rounded-xl text-sm font-medium text-app-surface-onLight dark:text-white/60 bg-app-light-variant dark:bg-white/[0.04] border border-app-light-border dark:border-white/[0.07] hover:dark:text-white hover:dark:bg-white/[0.07] transition-colors disabled:opacity-50"
            >
                İptal
            </button>
            <button
                type="submit"
                form="tenant-form"
                data-sr-name="tenant_save"
                disabled={isPending}
                className="cursor-pointer px-6 py-2.5 rounded-xl text-sm font-medium text-white bg-app-primary hover:bg-app-primary/90 transition-colors flex items-center gap-2 shadow-lg shadow-app-primary/20 disabled:opacity-70"
            >
                {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                {isPending ? 'Kaydediliyor...' : (isEdit ? 'Güncelle' : 'Kaydet')}
            </button>
        </div>
    );
}

// ─── Main Modal ─────────────────────────────────────────────────────────────

export function TenantFormModal({ isOpen, onClose, initialData, renew = false, onRenewed }: TenantFormModalProps) {
    const queryClient = useQueryClient();
    const { showToast } = useToast();
    const isEdit = !!initialData && !renew;

    const [type, setType] = useState<TenantType>(1);
    const [name, setName] = useState('');
    const [surname, setSurname] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    // Java API: a tenant lives in an apartment. '' = not chosen yet, NEW_ADDRESS = create one from `address`.
    const [apartmentChoice, setApartmentChoice] = useState<string>('');
    const [rentAmount, setRentAmount] = useState('');
    const [depositAmount, setDepositAmount] = useState('');
    const [contractDuration, setContractDuration] = useState('');
    const [startDate, setStartDate] = useState(localDateString());
    const [description, setDescription] = useState('');
    const [rentFrom, setRentFrom] = useState('');

    // Months a new rent can start from: installments with no money entered yet.
    const rentMonths = (initialData?.payments ?? [])
        .filter(p => !p.is_paid && !(Number(p.paid_amount) > 0))
        .map(p => installmentDueDate(initialData?.start_date, p.month))
        .filter((d): d is Date => d !== null)
        .sort((a, b) => a.getTime() - b.getTime());
    const rentChanged = isEdit && Number(parseNumericInput(rentAmount || '0')) !== Number(initialData?.rent_amount ?? 0);
    const monthValue = (d: Date) => localDateString(new Date(d.getFullYear(), d.getMonth(), 1));
    // Default: the next installment, so months already due keep their amount.
    const nextMonth = rentMonths.find(d => d >= new Date(new Date().setHours(0, 0, 0, 0)));
    const chosenMonth = rentFrom || (nextMonth ? monthValue(nextMonth) : '');

    useEffect(() => {
        if (isOpen) {
            setRentFrom('');
            if (initialData) {
                setType((initialData.type as TenantType) ?? 1);
                setName(initialData.tenant_name || '');
                setSurname(initialData.tenant_surname || '');
                setPhone(initialData.tenant_phone ? formatPhoneNumber(initialData.tenant_phone) : '');
                setAddress(initialData.tenant_address || '');
                setRentAmount(formatNumericInput(initialData.rent_amount || ''));
                setDepositAmount(formatNumericInput(initialData.deposit_amount || ''));
                const end = renew ? installmentDueDate(initialData.start_date, Number(initialData.contract_duration) + 1) : null;
                setContractDuration(renew ? '12' : String(initialData.contract_duration || ''));
                setStartDate(end ? localDateString(end) : initialData.start_date ? localDateString(new Date(initialData.start_date)) : localDateString());
                setDescription(initialData.description && initialData.description !== '-' ? initialData.description : '');
            } else {
                setType(1);
                setName('');
                setSurname('');
                setPhone('');
                setAddress('');
                setRentAmount('');
                setDepositAmount('');
                setContractDuration('');
                setStartDate(localDateString());
                setDescription('');
            }
        }
    }, [isOpen, initialData, renew]);

    const { data: apartments = [], isLoading: isLoadingApartments } = useQuery({
        queryKey: ['apartments', 'available', initialData?.tenant_id ?? 'new'],
        queryFn: () => dashboardService.getAvailableApartments(initialData?.tenant_id),
        enabled: isOpen,
    });

    // Pick the tenant's own apartment when editing; with no apartment to pick, go to "new address".
    useEffect(() => {
        if (!isOpen || isLoadingApartments) return;
        if (initialData?.apartment_id) {
            setApartmentChoice(String(initialData.apartment_id));
        } else if (apartments.length === 0) {
            setApartmentChoice(NEW_ADDRESS);
        } else {
            setApartmentChoice('');
        }
    }, [isOpen, isLoadingApartments, apartments.length, initialData]);

    const mutation = useMutation({
        mutationFn: (data: TenantFormPayload) =>
            isEdit
                ? dashboardService.updateTenant(initialData.tenant_id, data)
                : renew && initialData
                    ? dashboardService.renewTenant(initialData.tenant_id, data)
                    : dashboardService.createTenant(data),
        onSuccess: (result) => {
            queryClient.invalidateQueries({ queryKey: ['tenants'] });
            queryClient.invalidateQueries({ queryKey: ['apartments'] });
            queryClient.invalidateQueries({ queryKey: ['stats'] });
            if (initialData) {
                queryClient.invalidateQueries({ queryKey: ['tenant', String(initialData.tenant_id)] });
            }
            showToast(isEdit ? 'Kiracı başarıyla güncellendi.' : renew ? 'Sözleşme yenilendi. Eski dönem arşivde.' : 'Yeni kiracı eklendi.', 'success');
            onClose();
            if (renew && result && 'tenant_id' in result) onRenewed?.(result.tenant_id);
        },
        onError: (err: any) => {
            console.error('Tenant form error:', err);
            const msg = err?.response?.data?.message || err?.message || 'Bir hata oluştu.';
            showToast(msg, 'error');
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!name.trim() || !surname.trim()) {
            showToast('Ad ve soyad zorunludur.', 'error');
            return;
        }
        const isNewAddress = apartmentChoice === NEW_ADDRESS;
        if (!isEdit && !apartmentChoice) {
            showToast('Lütfen kiracının oturduğu daireyi seçin.', 'error');
            return;
        }
        if (isNewAddress && !address.trim()) {
            showToast('Yeni daire için adres giriniz.', 'error');
            return;
        }
        if (!rentAmount || !(Number(parseNumericInput(rentAmount)) > 0)) {
            showToast('Geçerli bir kira bedeli giriniz.', 'error');
            return;
        }

        const payload: any = {
            type,
            name: name.trim(),
            surname: surname.trim(),
            phone: cleanPhoneNumber(phone) || null,
            // Either an existing apartment or a new address (the service creates the apartment).
            apartment_id: !isNewAddress && apartmentChoice ? Number(apartmentChoice) : null,
            address: isNewAddress ? address.trim() : null,
            rent_amount: Number(parseNumericInput(rentAmount)),
            deposit_amount: Number(parseNumericInput(depositAmount || '0')),
            contract_duration: Number(contractDuration || 12),
            start_date: startDate,
            description: description.trim() || '-',
        };

        if (isEdit) {
            payload.is_archived = initialData!.is_archived;
            // The server keeps both as they are; a new period is a renewal.
            delete payload.contract_duration;
            delete payload.start_date;
            if (rentChanged && chosenMonth) payload.rent_effective_from = chosenMonth;
        }

        mutation.mutate(payload);
    };

    // ── Shared form body ───────────────────────────────────────────────────────
    const formBody = (
        <form id="tenant-form" onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Type Toggle */}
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
                            <input className={inputBase} value={name} onChange={e => setName(e.target.value)} placeholder="Örn: Ali" />
                        </Field>
                        <Field label="Soyad">
                            <input className={inputBase} value={surname} onChange={e => setSurname(e.target.value)} placeholder="Örn: Yılmaz" />
                        </Field>
                    </div>
                    <Field label="Telefon">
                        <input className={inputBase} value={phone} onChange={e => setPhone(formatPhoneNumber(e.target.value))} placeholder="0(5XX) XXX XX XX" type="tel" maxLength={16} />
                    </Field>
                    <Field label="Daire">
                        <select
                            className={inputBase}
                            value={apartmentChoice}
                            onChange={e => setApartmentChoice(e.target.value)}
                            disabled={isLoadingApartments}
                        >
                            {isLoadingApartments && <option value="">Daireler yükleniyor...</option>}
                            {!isLoadingApartments && apartmentChoice === '' && <option value="">Daire seçin</option>}
                            {apartments.map(a => (
                                <option key={a.id} value={String(a.id)}>{apartmentLabel(a)}</option>
                            ))}
                            <option value={NEW_ADDRESS}>+ Yeni adres ekle</option>
                        </select>
                    </Field>
                    {apartmentChoice === NEW_ADDRESS && (
                        <Field label="Adres">
                            <input className={inputBase} value={address} onChange={e => setAddress(e.target.value)} placeholder="Mülkün açık adresi" />
                        </Field>
                    )}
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
                                <input
                                    className={cn(inputBase, 'pl-7')}
                                    value={rentAmount}
                                    onChange={e => setRentAmount(formatNumericInput(e.target.value))}
                                    placeholder="10.000"
                                    type="text"
                                    required
                                />
                            </div>
                        </Field>
                        <Field label="Depozito (₺)">
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-app-light-muted dark:text-white/30">₺</span>
                                <input
                                    className={cn(inputBase, 'pl-7')}
                                    value={depositAmount}
                                    onChange={e => setDepositAmount(formatNumericInput(e.target.value))}
                                    placeholder="10.000"
                                    type="text"
                                />
                            </div>
                        </Field>
                    </div>
                    {rentChanged && rentMonths.length > 0 && (
                        <Field label="Yeni kira hangi aydan başlasın?">
                            <select className={inputBase} value={chosenMonth} onChange={e => setRentFrom(e.target.value)}>
                                {!chosenMonth && <option value="">Vadesi gelmemiş taksitler</option>}
                                {rentMonths.map(d => (
                                    <option key={monthValue(d)} value={monthValue(d)}>
                                        {d.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}
                                    </option>
                                ))}
                            </select>
                            <p className="text-xs text-app-light-muted dark:text-white/40 ml-1">Önceki aylar eski tutarda kalır. Ödeme girilmiş taksitler değişmez.</p>
                        </Field>
                    )}
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Süre (Ay)">
                            <input disabled={isEdit} className={cn(inputBase, isEdit && 'opacity-60 cursor-not-allowed')} value={contractDuration} onChange={e => setContractDuration(e.target.value)} placeholder="12" type="number" min="1" max="120" />
                        </Field>
                        <Field label="Başlangıç Tarihi">
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-app-light-muted dark:text-white/30 pointer-events-none" />
                                <input disabled={isEdit} className={cn(inputBase, 'pl-8', isEdit && 'opacity-60 cursor-not-allowed')} value={startDate} onChange={e => setStartDate(e.target.value)} type="date" required />
                            </div>
                        </Field>
                    </div>
                    {isEdit && <p className="text-xs text-app-light-muted dark:text-white/40 ml-1">Süre ve başlangıç tarihi sonradan değişmez; yeni dönem için sözleşmeyi yenileyin.</p>}
                </div>
            </div>

            {/* Notes */}
            <div>
                <SectionTitle icon={MessageSquare} label="Notlar" />
                <textarea
                    className={cn(inputBase, 'resize-none h-20')}
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="İsteğe bağlı not ekle..."
                />
            </div>
        </form>
    );

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* ── Backdrop: below header on desktop ── */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={!mutation.isPending ? onClose : undefined}
                        className="fixed inset-0 md:top-[64px] z-[200] bg-black/50 backdrop-blur-md m-0"
                    />

                    {/* ── Desktop: Right Drawer ── */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        className={cn(
                            'hidden md:flex flex-col m-0',
                            'fixed top-[64px] right-0 bottom-0 z-[210]',
                            'w-[420px]',
                            'bg-white dark:bg-[#13151e]',
                            'border-l border-app-light-border dark:border-white/[0.08]',
                            'shadow-2xl shadow-black/20',
                            'overflow-hidden'
                        )}
                    >
                        {/* Top accent */}
                        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-app-primary/0 via-app-primary/60 to-app-primary/0" />

                        <DrawerHeader title={isEdit ? 'Kiracıyı Düzenle' : renew ? 'Sözleşmeyi Yenile' : 'Yeni Kiracı Ekle'} isPending={mutation.isPending} onClose={onClose} />
                        <div className="overflow-y-auto flex-1 min-h-0">
                            {formBody}
                        </div>
                        <DrawerFooter isEdit={isEdit} isPending={mutation.isPending} onClose={onClose} />
                    </motion.div>

                    {/* ── Mobile: Bottom Tray ── */}
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', stiffness: 300, damping: 32 }}
                        className={cn(
                            'flex md:hidden flex-col',
                            'fixed bottom-0 left-0 right-0 z-[210]',
                            'max-h-[92vh]',
                            'bg-white dark:bg-[#13151e]',
                            'border-t border-app-light-border dark:border-white/[0.08]',
                            'rounded-t-3xl shadow-2xl shadow-black/20',
                            'overflow-hidden'
                        )}
                    >
                        {/* Drag handle */}
                        <div className="w-10 h-1 bg-app-light-border dark:bg-white/10 rounded-full mx-auto mt-3 mb-1 flex-shrink-0" />

                        <DrawerHeader title={isEdit ? 'Kiracıyı Düzenle' : renew ? 'Sözleşmeyi Yenile' : 'Yeni Kiracı Ekle'} isPending={mutation.isPending} onClose={onClose} />
                        <div className="overflow-y-auto flex-1 min-h-0">
                            {formBody}
                        </div>
                        <DrawerFooter isEdit={isEdit} isPending={mutation.isPending} onClose={onClose} />
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
