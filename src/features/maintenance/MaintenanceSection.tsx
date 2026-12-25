// Arıza bildirimleri: the tenant reports, the landlord answers. Same list on both sides.
import { useState } from 'react';
import { ExternalLink, Plus } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ErrorBox, Field, FormDrawer, SecondaryButton, apiError, cardBase, inputBase, mutedText } from '@/components/shared/PanelKit';
import { useToast } from '@/components/Toast/useToast';
import { fileProblem } from '@/features/files/documents';
import { cn, safeHttpsUrl } from '@/lib/utils';
import { formatDate } from '@/utils/format';
import { MaintenanceRequest, MaintenanceStatus, maintenanceService } from './service';

const STATUS: Record<MaintenanceStatus, { label: string; tone: string }> = {
    OPEN: { label: 'Yeni', tone: 'text-red-500 bg-red-500/10' },
    IN_PROGRESS: { label: 'İlgileniliyor', tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/10' },
    RESOLVED: { label: 'Çözüldü', tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10' },
};
const PHOTO_ACCEPT = '.jpg,.jpeg,.png,.webp,.heic,.heif';

export function MaintenanceSection({ tenantId, side, hideEmpty = false }: {
    tenantId: number; side: 'tenant' | 'landlord'; hideEmpty?: boolean;
}) {
    const [open, setOpen] = useState<MaintenanceRequest | 'new' | null>(null);
    const query = useQuery({ queryKey: ['maintenance', tenantId], queryFn: () => maintenanceService.list(tenantId) });
    const list = query.data ?? [];
    if (hideEmpty && list.length === 0) return null;

    return (
        <section className="space-y-3">
            <div className="flex items-center justify-between gap-3 px-2 min-h-10">
                <h3 className="text-base font-medium text-app-surface-onLight dark:text-white">Arıza bildirimleri</h3>
                {side === 'tenant' && <SecondaryButton onClick={() => setOpen('new')}><Plus className="w-4 h-4" /> Arıza bildir</SecondaryButton>}
            </div>
            {query.isError && <ErrorBox text={apiError(query.error, 'Arıza bildirimleri yüklenemedi.')} onRetry={() => query.refetch()} />}
            {query.isSuccess && (
                <div className={cn(cardBase, 'divide-y divide-app-light-border dark:divide-white/5')}>
                    {list.length === 0 && (
                        <p className={cn('p-5 text-sm', mutedText)}>
                            {side === 'tenant' ? 'Evde bir arıza olursa buradan ev sahibinize bildirin.' : 'Kiracınızdan gelen bildirim yok.'}
                        </p>
                    )}
                    {list.map(r => (
                        <button key={r.id} type="button" onClick={() => setOpen(r)} className="cursor-pointer w-full flex items-center gap-4 px-5 py-3.5 text-left">
                            <span className="flex-1 min-w-0">
                                <span data-sr-mask className="block text-sm font-medium text-app-surface-onLight dark:text-white truncate">{r.title}</span>
                                <span className={cn('block text-xs mt-0.5', mutedText)}>{formatDate(r.createdAt)}</span>
                            </span>
                            <span className={cn('px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap', STATUS[r.status].tone)}>{STATUS[r.status].label}</span>
                        </button>
                    ))}
                </div>
            )}
            {open === 'new' && <ReportDrawer tenantId={tenantId} onClose={() => setOpen(null)} />}
            {open && open !== 'new' && <RequestDrawer request={open} tenantId={tenantId} side={side} onClose={() => setOpen(null)} />}
        </section>
    );
}

function useAction(tenantId: number, message: string, onClose: () => void) {
    const { showToast } = useToast();
    const client = useQueryClient();
    return useMutation({
        mutationFn: (action: () => Promise<void>) => action(),
        onSuccess: () => { showToast(message, 'success'); onClose(); },
        onError: (err) => showToast(apiError(err, 'İşlem yapılamadı. Lütfen tekrar deneyin.'), 'error'),
        // Also after an error: the other side may have changed it meanwhile.
        onSettled: () => client.invalidateQueries({ queryKey: ['maintenance', tenantId] }),
    });
}

function ReportDrawer({ tenantId, onClose }: { tenantId: number; onClose: () => void }) {
    const { showToast } = useToast();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const send = useAction(tenantId, 'Arıza ev sahibinize bildirildi.', onClose);
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const problem = file && fileProblem(file);
        if (problem) return showToast(problem, 'error');
        send.mutate(() => maintenanceService.create(tenantId, { title: title.trim(), description: description.trim(), file }));
    };
    return (
        <FormDrawer open title="Arıza bildir" formId="maintenance-form" submitLabel="Ev sahibime bildir" pending={send.isPending} onClose={onClose}>
            <form id="maintenance-form" onSubmit={submit} className="space-y-4">
                <Field label="Arıza">
                    <input className={inputBase} value={title} onChange={e => setTitle(e.target.value)} maxLength={120} required placeholder="Örn: Kombi çalışmıyor" aria-label="Arıza" />
                </Field>
                <Field label="Açıklama (isteğe bağlı)">
                    <textarea className={cn(inputBase, 'resize-none h-28')} value={description} onChange={e => setDescription(e.target.value)} maxLength={1000} aria-label="Açıklama" />
                </Field>
                <Field label="Fotoğraf (isteğe bağlı)">
                    <input className={cn(inputBase, 'file:mr-3 file:border-0 file:bg-transparent file:text-app-primary')} type="file" accept={PHOTO_ACCEPT} onChange={e => setFile(e.target.files?.[0] ?? null)} aria-label="Fotoğraf" />
                </Field>
            </form>
        </FormDrawer>
    );
}

function RequestDrawer({ request: r, tenantId, side, onClose }: { request: MaintenanceRequest; tenantId: number; side: 'tenant' | 'landlord'; onClose: () => void }) {
    const [status, setStatus] = useState<MaintenanceStatus>(r.status === 'OPEN' ? 'IN_PROGRESS' : r.status);
    const [note, setNote] = useState(r.landlordNote ?? '');
    const answer = useAction(tenantId, 'Kiracınıza bildirildi.', onClose);
    const cancel = useAction(tenantId, 'Bildirim geri alındı.', onClose);
    const photo = safeHttpsUrl(r.photoUrl);
    const landlord = side === 'landlord';
    return (
        <FormDrawer open title={r.title} subtitle={`${formatDate(r.createdAt)}, ${STATUS[r.status].label}`} formId="maintenance-answer" footer={landlord ? undefined : false} pending={answer.isPending || cancel.isPending} onClose={onClose}>
            <div className="space-y-5 text-sm text-app-surface-onLight dark:text-white">
                {r.description && <p data-sr-mask className="whitespace-pre-wrap break-words">{r.description}</p>}
                {photo && <a href={photo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-app-primary font-medium"><ExternalLink className="w-4 h-4" /> Fotoğrafı aç</a>}
                {landlord ? (
                    <form id="maintenance-answer" className="space-y-4" onSubmit={e => { e.preventDefault(); answer.mutate(() => maintenanceService.answer(r.id, status, note.trim())); }}>
                        <Field label="Durum">
                            <select className={inputBase} value={status} onChange={e => setStatus(e.target.value as MaintenanceStatus)} aria-label="Durum">
                                {(Object.keys(STATUS) as MaintenanceStatus[]).map(s => <option key={s} value={s}>{STATUS[s].label}</option>)}
                            </select>
                        </Field>
                        <Field label="Kiracınıza not (isteğe bağlı)">
                            <textarea className={cn(inputBase, 'resize-none h-24')} value={note} onChange={e => setNote(e.target.value)} maxLength={500} placeholder="Örn: Usta yarın 14:00'te gelecek" aria-label="Kiracınıza not" />
                        </Field>
                    </form>
                ) : (
                    <>
                        {r.landlordNote && <p data-sr-mask>Ev sahibinizin notu: {r.landlordNote}</p>}
                        {r.status === 'OPEN' && (
                            <button type="button" disabled={cancel.isPending} onClick={() => cancel.mutate(() => maintenanceService.cancel(r.id))} className="cursor-pointer w-full py-3 rounded-xl text-sm font-medium text-red-500 bg-red-500/10 hover:bg-red-500/15 disabled:opacity-60">
                                Bildirimi geri al
                            </button>
                        )}
                    </>
                )}
            </div>
        </FormDrawer>
    );
}
