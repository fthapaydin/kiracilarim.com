// Kiracı modu: what the user rents. A landlord's record is read-only here; the
// tenant can only say "Ödedim". Homes the tenant added are theirs to edit.
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Check, Clock, Copy, FileText, KeyRound, Loader2, Phone, Plus, Receipt } from 'lucide-react';
import { useAppSelector, usePageTitle } from '@/hooks';
import {
    EmptyState, ErrorBox, PageHeader, PrimaryButton, SecondaryButton, apiError, cardBase, mutedText,
} from '@/components/shared/PanelKit';
import { ConfirmModal } from '@/components/ConfirmModal';
import { useToast } from '@/components/Toast/useToast';
import { dashboardService } from '@/features/dashboard/service';
import { monthLabel } from '@/features/dues/messages';
import { MaintenanceSection } from '@/features/maintenance/MaintenanceSection';
import { useOpenModule } from '@/features/modules/useOpenModule';
import { Home, PortalData, PortalDues, tenantPortalService } from '@/features/tenant-portal/service';
import type { Payment } from '@/types/tenant';
import { describeFile } from '@/features/files/documents';
import { cn, safeHttpsUrl } from '@/lib/utils';
import { formatDate, formatMoney } from '@/utils/format';
import { installmentDueDate } from '@/utils/payments';
import { PaymentUpdateModal } from '../tenant-detail/components/PaymentUpdateModal';
import { ReceiptModal } from '../tenant-detail/components/ReceiptModal';
import { AddHomeDrawer, ClaimDrawer, DuesDrawer, LinkDrawer } from './drawers';

const DAY = 86_400_000;
const startOfToday = () => new Date(new Date().setHours(0, 0, 0, 0));
const daysUntil = (d: Date) => Math.round((d.getTime() - startOfToday().getTime()) / DAY);

type Open = { kind: 'link' | 'add' | 'remove' }
    | { kind: 'claim' | 'edit' | 'receipt'; payment: Payment }
    | { kind: 'dues'; dues: PortalDues | null }
    | null;

export default function TenantModePage() {
    usePageTitle('Kiracı modu');
    const user = useAppSelector(s => s.auth.user);
    const openModule = useOpenModule();
    const enabled = user?.user_type === 'TENANT' || !!user?.modules?.includes('TENANT');
    const [params, setParams] = useSearchParams();
    const homeId = Number(params.get('home')) || undefined;
    const [open, setOpen] = useState<Open>(null);
    const client = useQueryClient();
    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['tenant-portal', homeId ?? null],
        queryFn: () => tenantPortalService.get(homeId),
        enabled,
    });

    const close = () => setOpen(null);
    const done = (id?: number) => {
        close();
        client.invalidateQueries({ queryKey: ['tenant-portal'] });
        if (id) setParams({ home: String(id) });
    };

    if (!enabled) {
        return (
            <div className="space-y-6">
                <PageHeader title="Kiracı modu" subtitle="Kirada oturduğunuz evi takip edin" />
                <div className={cardBase}>
                    <EmptyState icon={KeyRound} title="Kiracı modu hesabınızda kapalı" text="Açtığınızda kendi kira ve aidat ödemelerinizi buradan izlersiniz. Diğer modülleriniz açık kalır.">
                        <PrimaryButton onClick={() => openModule.mutate('TENANT')} disabled={openModule.isPending}>Kiracı modunu aç</PrimaryButton>
                    </EmptyState>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {homeId && data?.current && !error ? (
                <HomeDetail current={data.current} onBack={() => setParams({})} open={setOpen} />
            ) : (
                <>
                    <PageHeader title="Kiraladığım evler" subtitle="Kira ve aidat ödemelerinizi izleyin">
                        {!!data?.homes.length && (
                            <div className="flex flex-wrap gap-2">
                                <SecondaryButton onClick={() => setOpen({ kind: 'link' })}><KeyRound className="w-4 h-4" /> Davet kodum var</SecondaryButton>
                                <PrimaryButton onClick={() => setOpen({ kind: 'add' })}><Plus className="w-4 h-4" /> Ev ekle</PrimaryButton>
                            </div>
                        )}
                    </PageHeader>
                    {error && <ErrorBox text={apiError(error, 'Bilgiler yüklenemedi.')} onRetry={() => { if (homeId) setParams({}); refetch(); }} />}
                    {isLoading && <div className="py-20 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-app-primary" /></div>}
                    {data && !homeId && data.homes.length === 0 && (
                        <div className={cardBase}>
                            <EmptyState icon={KeyRound} title="Kiraladığınız ev yok" text="Ev sahibiniz Kiranet kullanıyorsa gönderdiği davet koduyla kaydınızı görün. Kullanmıyorsa evi kendiniz ekleyin.">
                                <PrimaryButton onClick={() => setOpen({ kind: 'link' })}>Davet kodum var</PrimaryButton>
                                <SecondaryButton onClick={() => setOpen({ kind: 'add' })}>Evi kendim ekleyeyim</SecondaryButton>
                            </EmptyState>
                        </div>
                    )}
                    {data && !homeId && (
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                            {data.homes.map(h => <HomeCard key={h.tenant_id} home={h} onClick={() => setParams({ home: String(h.tenant_id) })} />)}
                        </div>
                    )}
                </>
            )}

            {open?.kind === 'link' && <LinkDrawer onClose={close} onDone={done} />}
            {open?.kind === 'add' && <AddHomeDrawer onClose={close} onDone={done} />}
            {data?.current && open && (
                <HomeDialogs current={data.current} open={open} onClose={close} onDone={done} onReceipt={payment => setOpen({ kind: 'receipt', payment })} onRemoved={() => { setParams({}); done(); }} />
            )}
        </div>
    );
}

const nextDue = (h: Home) => (h.payments ?? [])
    .filter(p => !p.is_paid)
    .map(p => ({ payment: p, due: installmentDueDate(h.start_date, p.month) }))
    .filter((x): x is { payment: Payment; due: Date } => x.due !== null)
    .sort((a, b) => a.due.getTime() - b.due.getTime())[0];

const leftOf = (p: Payment) => Math.max(0, Number(p.amount) - Number(p.paid_amount));

function dueText(due: Date) {
    const days = daysUntil(due);
    if (days < 0) return `${-days} gün gecikti`;
    return days === 0 ? 'bugün' : `${days} gün kaldı`;
}

function HomeCard({ home, onClick }: { home: Home; onClick: () => void }) {
    const next = nextDue(home);
    const waiting = next?.payment.claim?.status === 'PENDING';
    const late = !!next && !waiting && daysUntil(next.due) < 0;
    return (
        <button type="button" onClick={onClick} className={cn(cardBase, 'cursor-pointer p-5 text-left space-y-4 hover:border-app-primary/40 transition-colors')}>
            <div>
                <p className="text-base font-medium text-app-surface-onLight dark:text-white">{home.title}{home.doorNumber && `, No ${home.doorNumber}`}</p>
                <p data-sr-mask className={cn('text-sm mt-0.5', mutedText)}>{home.tenant_address}</p>
            </div>
            <Facts home={home} />
            <p className={cn('text-sm font-medium', late ? 'text-red-500' : 'text-app-primary')}>
                {next ? `Sıradaki kira: ${formatMoney(leftOf(next.payment))}, ${waiting ? 'onay bekleniyor' : dueText(next.due)}` : 'Bütün kiralar ödendi'}
            </p>
        </button>
    );
}

function Facts({ home }: { home: Home }) {
    const end = installmentDueDate(home.start_date, home.contract_duration + 1);
    const days = end ? daysUntil(end) : 0;
    const items = [
        ['Aylık kira', formatMoney(Number(home.rent_amount))],
        ['Aylık aidat', home.monthlyDues ? formatMoney(home.monthlyDues) : '-'],
        ['Sözleşme', days > 0 ? `${days} gün kaldı` : 'Süresi doldu'],
    ];
    return (
        <dl className="grid grid-cols-3 gap-3">
            {items.map(([label, value]) => (
                <div key={label}>
                    <dt className={cn('text-xs', mutedText)}>{label}</dt>
                    <dd data-sr-mask className="text-sm font-medium text-app-surface-onLight dark:text-white mt-0.5">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

type Current = NonNullable<PortalData['current']>;

function HomeDetail({ current, onBack, open }: { current: Current; onBack: () => void; open: (o: Open) => void }) {
    const { home, landlord, payments, dues } = current;
    const { showToast } = useToast();
    const copyIban = async () => {
        await navigator.clipboard.writeText(landlord.iban);
        showToast('IBAN kopyalandı.', 'success');
    };
    return (
        <>
            <button type="button" onClick={onBack} className="cursor-pointer inline-flex items-center gap-2 text-sm font-medium text-app-primary px-2">
                <ArrowLeft className="w-4 h-4" /> Kiraladığım evler
            </button>
            <PageHeader title={`${home.title}${home.doorNumber ? `, No ${home.doorNumber}` : ''}`} subtitle={home.tenant_address ?? ''}>
                <SecondaryButton onClick={() => open({ kind: 'remove' })}>{home.own ? 'Listemden kaldır' : 'Bağlantıyı kaldır'}</SecondaryButton>
            </PageHeader>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className={cn(cardBase, 'p-5')}><Facts home={home} /></div>
                <div className={cn(cardBase, 'p-5 space-y-2 text-sm text-app-surface-onLight dark:text-white')}>
                    <p className={cn('text-xs', mutedText)}>Ev sahibi</p>
                    <p data-sr-mask className="font-medium">{landlord.name || 'Belirtilmemiş'}</p>
                    {landlord.phone && (
                        <a data-sr-mask href={`tel:${landlord.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-2 text-app-primary"><Phone className="w-4 h-4" /> {landlord.phone}</a>
                    )}
                    {landlord.iban && (
                        <div>
                            <button type="button" onClick={copyIban} className="cursor-pointer inline-flex items-center gap-2 text-app-primary text-left break-all">
                                <Copy className="w-4 h-4 flex-shrink-0" /> <span data-sr-mask>{landlord.iban.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim()}</span>
                            </button>
                            {!home.own && <p className={cn('text-xs mt-1', mutedText)}>IBAN değiştiyse para göndermeden önce ev sahibinizi arayıp doğrulayın.</p>}
                        </div>
                    )}
                </div>
            </div>
            {!home.own && <p className={cn('text-sm px-2', mutedText)}>Bu kaydı ev sahibiniz yönetiyor. Ödediğiniz kirayı “Ödedim” ile bildirebilirsiniz.</p>}

            {!home.own && <MaintenanceSection tenantId={home.tenant_id} side="tenant" />}

            <Section title="Kira ödemeleri">
                {payments.map(p => <PaymentRow key={p.payment_id} home={home} payment={p} open={open} />)}
                {payments.length === 0 && <p className={cn('p-5 text-sm', mutedText)}>Ödeme kaydı yok.</p>}
            </Section>

            {!home.own && !!home.files?.length && (
                <Section title="Belgeler">
                    {home.files.map(f => (
                        <a key={f.file_id} href={safeHttpsUrl(f.accessible_url)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 px-5 py-3.5 text-sm font-medium text-app-primary">
                            <FileText className="w-5 h-5 flex-shrink-0" /> <span data-sr-mask className="truncate">{describeFile(f.file_name).name}</span>
                        </a>
                    ))}
                </Section>
            )}

            {(home.own || dues.length > 0) && (
                <Section title="Aidat" action={home.own && <SecondaryButton onClick={() => open({ kind: 'dues', dues: null })}><Plus className="w-4 h-4" /> Aidat ekle</SecondaryButton>}>
                    {dues.map(d => {
                        const part = !d.isPaid && (d.paidAmount ?? 0) > 0;
                        return (
                            <Row
                                key={`${d.year}-${d.month}-${d.id}`} title={`${monthLabel(d.year, d.month)} aidatı`} amount={d.amount} paid={d.isPaid}
                                text={d.isPaid ? `Ödendi${d.paymentDate ? `, ${formatDate(d.paymentDate)}` : ''}` : part ? `${formatMoney(d.paidAmount ?? 0)} ödendi, kalan ${formatMoney(d.amount - (d.paidAmount ?? 0))}` : 'Ödenmedi'}
                                action={home.own && d.id ? { label: 'Düzenle', onClick: () => open({ kind: 'dues', dues: d }) } : undefined}
                            />
                        );
                    })}
                    {dues.length === 0 && <p className={cn('p-5 text-sm', mutedText)}>Aidat kaydı yok.</p>}
                </Section>
            )}
        </>
    );
}

function PaymentRow({ home, payment: p, open }: { home: Home; payment: Payment; open: (o: Open) => void }) {
    const due = installmentDueDate(home.start_date, p.month);
    const paid = !!p.is_paid;
    const late = !paid && !!due && daysUntil(due) < 0;
    const waiting = p.claim?.status === 'PENDING';
    const rejected = !paid && p.claim?.status === 'REJECTED';
    const part = !paid && Number(p.paid_amount) > 0;
    let text = paid ? `Ödendi${p.payment_date ? `, ${formatDate(p.payment_date)}` : ''}`
        : `Vade ${due ? due.toLocaleDateString('tr-TR') : '-'}${late && due ? `, ${dueText(due)}` : ''}`;
    if (part) text = `Kalan ${formatMoney(leftOf(p))}. ${text}`;
    if (waiting && p.claim) text = `${formatMoney(p.claim.amount)} bildirildi, onay bekleniyor`;
    if (rejected) text = `Bildiriminiz onaylanmadı. ${text}`;
    const action = home.own
        ? { label: 'Düzenle', onClick: () => open({ kind: 'edit', payment: p }) }
        : paid ? { label: 'Makbuz', onClick: () => open({ kind: 'receipt', payment: p }) }
            : { label: waiting ? 'Bildirimi gör' : 'Ödedim', onClick: () => open({ kind: 'claim', payment: p }) };
    return <Row title={due ? due.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }) : `${p.month}. taksit`} amount={Number(p.amount)} paid={paid} late={late || rejected} waiting={waiting} text={text} action={action} />;
}

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
    return (
        <section className="space-y-3">
            <div className="flex items-center justify-between gap-3 px-2 min-h-10">
                <h3 className="text-base font-medium text-app-surface-onLight dark:text-white">{title}</h3>
                {action}
            </div>
            <div className={cn(cardBase, 'divide-y divide-app-light-border dark:divide-white/5')}>{children}</div>
        </section>
    );
}

function Row({ title, text, amount, paid, late, waiting, action }: {
    title: string; text: string; amount: number; paid: boolean; late?: boolean; waiting?: boolean;
    action?: { label: string; onClick: () => void };
}) {
    const Icon = paid ? Check : Clock;
    const tone = paid ? 'text-emerald-600 dark:text-emerald-400' : waiting ? 'text-amber-600 dark:text-amber-400' : late ? 'text-red-500' : mutedText;
    return (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
            <Icon className={cn('w-5 h-5 flex-shrink-0', tone)} aria-hidden />
            <div className="flex-1 min-w-[140px]">
                <p className="text-sm font-medium text-app-surface-onLight dark:text-white">{title}</p>
                <p data-sr-mask className={cn('text-xs mt-0.5', tone)}>{text}</p>
            </div>
            <p data-sr-mask className="text-sm font-medium text-app-surface-onLight dark:text-white">{formatMoney(amount)}</p>
            {action && (
                <button type="button" onClick={action.onClick} aria-label={`${title}: ${action.label}`} className="cursor-pointer min-w-[92px] px-3 py-2 rounded-lg text-xs font-medium text-app-primary bg-app-primary/10 hover:bg-app-primary/15 inline-flex items-center justify-center gap-1.5">
                    {action.label === 'Makbuz' && <Receipt className="w-3.5 h-3.5" />}{action.label}
                </button>
            )}
        </div>
    );
}

function HomeDialogs({ current, open, onClose, onDone, onReceipt, onRemoved }: {
    current: Current; open: NonNullable<Open>; onClose: () => void; onDone: () => void;
    onReceipt: (p: Payment) => void; onRemoved: () => void;
}) {
    const { home, landlord } = current;
    const { showToast } = useToast();
    const onError = (err: unknown) => showToast(apiError(err, 'İşlem yapılamadı. Lütfen tekrar deneyin.'), 'error');
    const edit = useMutation({
        mutationFn: (v: { id: number; isPaid: boolean; amount: number; date?: string }) => dashboardService.updatePaymentStatus(v.id, v.isPaid, v.amount, v.date),
        onSuccess: () => { showToast('Ödeme güncellendi.', 'success'); onDone(); },
        onError,
    });
    const remove = useMutation({
        mutationFn: () => tenantPortalService.remove(home.tenant_id),
        onSuccess: () => { showToast(home.own ? 'Ev listenizden kaldırıldı.' : 'Bağlantı kaldırıldı.', 'success'); onRemoved(); },
        onError,
    });

    if (open.kind === 'claim') {
        const due = installmentDueDate(home.start_date, open.payment.month);
        return <ClaimDrawer payment={open.payment} period={due ? monthLabel(due.getFullYear(), due.getMonth() + 1) : `${open.payment.month}. taksit`} onClose={onClose} onDone={() => onDone()} />;
    }
    if (open.kind === 'dues') return <DuesDrawer home={home} dues={open.dues} onClose={onClose} onDone={() => onDone()} />;
    if (open.kind === 'receipt') return <ReceiptModal tenant={home} payment={open.payment} landlordName={landlord.name} onClose={onClose} />;
    if (open.kind === 'edit') {
        const p = open.payment;
        return (
            <PaymentUpdateModal
                payment={p} onClose={onClose} isLoading={edit.isPending} onReceipt={() => onReceipt(p)}
                onUpdate={(isPaid, amount, date) => edit.mutate({ id: p.payment_id, isPaid, amount, date })}
                onApproveClaim={onClose} onRejectClaim={onClose}
            />
        );
    }
    if (open.kind === 'remove') {
        return (
            <ConfirmModal
                isOpen isDanger title={home.own ? 'Listemden kaldır' : 'Bağlantıyı kaldır'} confirmText="Kaldır"
                message={home.own
                    ? 'Bu ev listenizden kalkar, geçmişi arşivlenir.'
                    : 'Kayıt listenizden çıkar; ev sahibiniz görmeye devam eder. Yeniden görmek için yeni bir davet kodu gerekir.'}
                onConfirm={() => { if (!remove.isPending) remove.mutate(); }} onClose={onClose}
            />
        );
    }
    return null;
}
